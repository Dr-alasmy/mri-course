{
/* ============ Utilities ============ */
const C = window.COURSE, P = window.PROTOCOLS || [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'mri-course-progress-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AB = ['A', 'B', 'C', 'D'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Model tissues at 1.5 T (approximate teaching values) */
const TIS = {
  fat: { name: 'Fat', T1: 260, T2: 80, PD: 0.9, col: '#f5b731' },
  wm: { name: 'White matter', T1: 600, T2: 80, PD: 0.65, col: '#8fb3ff' },
  gm: { name: 'Grey matter', T1: 950, T2: 100, PD: 0.8, col: '#c58cff' },
  csf: { name: 'CSF', T1: 3600, T2: 1800, PD: 1.0, col: '#38d6e8' }
};
const seSignal = (t, TR, TE) => t.PD * (1 - Math.exp(-TR / t.T1)) * Math.exp(-TE / t.T2);
const irSignal = (t, TI) => t.PD * Math.abs(1 - 2 * Math.exp(-TI / t.T1));
const weighting = (TR, TE) => {
  if (TR <= 800 && TE <= 30) return ['T1', 'Short TR and short TE: T1-weighted'];
  if (TR >= 1700 && TE >= 70) return ['T2', 'Long TR and long TE: T2-weighted'];
  if (TR >= 1700 && TE <= 40) return ['PD', 'Long TR and short TE: proton-density weighted'];
  return ['?', 'Inappropriate parameters: mixed contrast with no clear weighting'];
};

/* ============ Brain phantom ============ */
function sizeCanvas(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(10, Math.round(r.width * d)), h = Math.max(10, Math.round(r.height * d));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  return { w, h, d };
}
const g = v => { const x = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${x},${x},${x})`; };
function cortex(ctx, rx, ry, amp, k) {
  ctx.beginPath();
  for (let i = 0; i <= 240; i++) {
    const a = i / 240 * Math.PI * 2, f = 1 + amp * Math.sin(k * a) + amp * .5 * Math.sin(k * 1.7 * a + 1);
    const x = Math.cos(a) * rx * f, y = Math.sin(a) * ry * f;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
/* S: intensity of each tissue, 0..1 */
function drawPhantom(ctx, w, h, S, o = {}) {
  const lab = o.labels, cx = lab ? w * .4 : w / 2, cy = h / 2, R = Math.min(h * .46, (lab ? w * .4 : w * .5) / .86);
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
  ctx.translate(cx, cy); ctx.scale(R * (o.zoom || 1), R * (o.zoom || 1));
  ctx.fillStyle = g(S.fat); ell(ctx, 0, 0, .82, 1); ctx.fill();
  ctx.fillStyle = g(S.bone ?? .04); ell(ctx, 0, 0, .76, .94); ctx.fill();
  ctx.fillStyle = g(S.csf); ell(ctx, 0, 0, .72, .9); ctx.fill();
  ctx.fillStyle = g(S.gm); cortex(ctx, .69, .87, .018, 22); ctx.fill();
  ctx.fillStyle = g(S.wm); cortex(ctx, .54, .72, .05, 16); ctx.fill();
  ctx.fillStyle = g(S.gm); ell(ctx, -.2, .12, .1, .15, .2); ctx.fill(); ell(ctx, .2, .12, .1, .15, -.2); ctx.fill();
  ctx.fillStyle = g(S.csf);
  ell(ctx, -.11, -.08, .065, .3, .22); ctx.fill(); ell(ctx, .11, -.08, .065, .3, -.22); ctx.fill();
  ell(ctx, 0, .15, .02, .1); ctx.fill();
  ctx.fillRect(-.012, -.9, .024, .5); ctx.fillRect(-.012, .42, .024, .48);
  ctx.restore();
  if (lab) {
    const L = [[.78, -.35, 'Fat'], [.74, .15, 'Bone'], [.64, .55, 'Grey matter'], [.35, -.4, 'White matter'], [.12, -.15, 'CSF']];
    ctx.save(); ctx.font = `${Math.round(13 * Math.min(devicePixelRatio || 1, 2))}px "Inter",sans-serif`;
    ctx.strokeStyle = '#9fd6dc'; ctx.fillStyle = '#9fd6dc'; ctx.lineWidth = 1; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    L.forEach(([x, y, t], i) => {
      const px = cx + x * R, py = cy + y * R, ty = h * (.18 + i * .16), tx = w * .8;
      ctx.beginPath(); ctx.arc(px, py, 2.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx - 6, ty); ctx.stroke();
      ctx.fillText(t, tx, ty);
    });
    ctx.restore();
  }
  return { cx, cy, R };
}

/* Artefact simulator on top of the phantom */
const T1S = (() => { const s = {}; for (const k in TIS) s[k] = seSignal(TIS[k], 500, 15); const m = Math.max(...Object.values(s)); for (const k in s) s[k] /= m; return s; })();
function downUp(ctx, src, w, h, f) {
  const s = document.createElement('canvas'); s.width = Math.max(8, w / f | 0); s.height = Math.max(8, h / f | 0);
  s.getContext('2d').drawImage(src, 0, 0, s.width, s.height);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(s, 0, 0, w, h);
}
function drawArtefact(cv, kind) {
  const { w, h } = sizeCanvas(cv), ctx = cv.getContext('2d');
  const off = document.createElement('canvas'); off.width = w; off.height = h;
  const oc = off.getContext('2d');
  const geo = drawPhantom(oc, w, h, T1S, kind === 'alias' ? { zoom: 1.28 } : {});
  const { cx, cy, R } = geo;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (kind === 'alias') {
    ctx.drawImage(off, 0, 0);
    const band = h * .13;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .9;
    ctx.drawImage(off, 0, 0, w, band, 0, h - band, w, band);
    ctx.drawImage(off, 0, h - band, w, band, 0, 0, w, band);
  } else if (kind === 'ghost') {
    ctx.drawImage(off, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    [[.17, .22], [-.17, .22], [.34, .1], [-.34, .1]].forEach(([dy, a]) => { ctx.globalAlpha = a; ctx.drawImage(off, 0, dy * h); });
  } else if (kind === 'pv') downUp(ctx, off, w, h, 9);
  else if (kind === 'blur') downUp(ctx, off, w, h, 4);
  else if (kind === 'epi') {
    const strips = 60, sh = h / strips;
    for (let i = 0; i < strips; i++) {
      const y = i * sh, t = (y - (cy - R)) / (2 * R), warp = t < .35 ? (.35 - t) * .5 : 0;
      ctx.drawImage(off, 0, y, w, sh, -warp * w * .15, y - warp * R * .5, w * (1 + warp * .3), sh * (1 + warp * 1.6));
    }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .16;
    ctx.drawImage(off, 0, h / 2); ctx.drawImage(off, 0, -h / 2);
  } else ctx.drawImage(off, 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.save();
  if (kind === 'gibbs') {
    for (let i = 1; i <= 4; i++) {
      ctx.lineWidth = R * .012; ctx.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${.5 - i * .1})`;
      ell(ctx, cx, cy, R * (.72 - i * .022), R * (.9 - i * .022)); ctx.stroke();
      ell(ctx, cx, cy, R * (.82 + i * .022), R * (1 + i * .022)); ctx.stroke();
    }
  } else if (kind === 'zipper') {
    const x = cx + R * .35;
    for (let y = 0; y < h; y += 6) { ctx.fillStyle = `rgba(255,255,255,${.35 + .6 * Math.random()})`; ctx.fillRect(x + (Math.random() - .5) * 3, y, 3, 3); }
  } else if (kind === 'spike') {
    ctx.lineWidth = Math.max(1, w / 220);
    for (let k = -h; k < w + h; k += w / 38) { ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k - h * .6, h); ctx.stroke(); }
  } else if (kind === 'shade') {
    const gr = ctx.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.55, 'rgba(0,0,0,.15)'); gr.addColorStop(1, 'rgba(255,255,255,.12)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
  } else if (kind === 'diel') {
    const gr = ctx.createRadialGradient(cx + R * .1, cy + R * .1, 0, cx, cy, R * .7);
    gr.addColorStop(0, 'rgba(0,0,0,.8)'); gr.addColorStop(.6, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
  } else if (kind === 'dot') {
    ctx.fillStyle = '#fff'; ell(ctx, w / 2, h / 2, R * .025, R * .025); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(w / 2 - R * .12, h / 2 - 1, R * .24, 2);
  } else if (kind === 'xtalk') {
    ctx.translate(cx, cy); ctx.rotate(-.5);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(-w, -R * .09, 2 * w, R * .18);
  } else if (kind === 'flow') {
    const x = cx - R * .25, y = cy + R * .55;
    ctx.fillStyle = '#fff'; ell(ctx, x, y, R * .035, R * .035); ctx.fill();
    for (let k = -6; k <= 6; k++) { if (!k) continue; ctx.fillStyle = `rgba(255,255,255,${.5 - Math.abs(k) * .06})`; ell(ctx, x, y + k * h * .07, R * .03, R * .03); ctx.fill(); }
  } else if (kind === 'chem') {
    ctx.lineWidth = R * .05;
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(cx + R * .05, cy, R * .78, R * .96, 0, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
    ctx.strokeStyle = '#000'; ctx.beginPath(); ctx.ellipse(cx - R * .05, cy, R * .78, R * .96, 0, Math.PI - Math.PI / 2.4, Math.PI + Math.PI / 2.4); ctx.stroke();
  } else if (kind === 'india') {
    ctx.translate(cx, cy); ctx.scale(R, R); ctx.strokeStyle = '#000'; ctx.lineWidth = .022;
    ell(ctx, 0, 0, .76, .94); ctx.stroke(); cortex(ctx, .54, .72, .05, 16); ctx.stroke();
    ell(ctx, -.11, -.08, .065, .3, .22); ctx.stroke(); ell(ctx, .11, -.08, .065, .3, -.22); ctx.stroke();
  } else if (kind === 'sus') {
    const x = cx + R * .25, y = cy - R * .72;
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ell(ctx, x, y + R * .05, R * .3, R * .22, .3); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = R * (.24 + .05 * Math.sin(a * 5)); ctx.lineTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r); }
    ctx.fill();
  }
  ctx.restore();
  const n = (w * h / 900) | 0;
  for (let i = 0; i < n; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * .08})`; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}

/* ============ Hero: protons inside the bore ============ */
function heroSpins(cv, ui) {
  const N = 26, spins = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2 * 3.1, r = .2 + .62 * Math.sqrt((i + .5) / N);
    spins.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * .8, psi: Math.random() * 6.283, d: (Math.random() - .5) * 2.4 });
  }
  const st = { B0: 1.5, alpha: 90, tis: 'wm', t0: null, alphaUsed: 90, trace: [] };
  let last = performance.now(), t = 0, run = true;
  const scale = 150; /* slowed down: 1 s on screen ≈ 150 ms of relaxation */
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!reduce) t += dt;
    const { w, h, d } = sizeCanvas(cv), ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    const sigH = h * .2, cx = w / 2, cy = (h - sigH) / 2 + h * .01, R = Math.min(w * .46, (h - sigH) * .47);
    ctx.save();
    ctx.lineWidth = R * .16; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(cx, cy, R * .94, 0, 7); ctx.stroke();
    ctx.lineWidth = R * .02; ctx.strokeStyle = 'rgba(224,122,95,.9)'; ctx.beginPath(); ctx.arc(cx, cy, R * .84, 0, 7); ctx.stroke();
    const inner = ctx.createRadialGradient(cx, cy - R * .2, R * .1, cx, cy, R * .83);
    inner.addColorStop(0, 'rgba(255,255,255,.14)'); inner.addColorStop(1, 'rgba(6,16,30,.35)');
    ctx.fillStyle = inner; ctx.beginPath(); ctx.arc(cx, cy, R * .83, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `600 ${13 * d}px "Sora",sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('B0 ↑', cx, cy - R * .68);
    ctx.restore();
    const T = TIS[st.tis], w0 = 1.1 * st.B0 + .4;
    let Mz = 1, coh = 0, el = 0;
    if (st.t0 !== null) {
      el = t - st.t0; const ms = el * scale, a = st.alphaUsed * Math.PI / 180;
      Mz = 1 - (1 - Math.cos(a)) * Math.exp(-ms / T.T1);
      coh = Math.sin(a) * Math.exp(-ms / T.T2);
    }
    const L = R * .2;
    let sx = 0, sy = 0;
    spins.forEach(s => {
      const ph = w0 * t + s.psi, cone = .32 * Math.max(.25, 1 - coh), cph = w0 * el + s.d * el;
      const vx = cone * Math.cos(ph) + coh * Math.cos(cph), vy = cone * Math.sin(ph) + coh * Math.sin(cph), vz = Mz * .95;
      sx += Math.cos(cph); sy += Math.sin(cph);
      const bx = cx + s.x * R * .78, by = cy + s.y * R * .78 + L * .5;
      const ex = bx + vx * L, ey = by - vz * L + vy * L * .35;
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6 * d;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 2.4 * d, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(bx, by, 1.6 * d, 0, 7); ctx.fill();
    });
    const deph = Math.hypot(sx, sy) / N, Mxy = coh * deph, net = w0 * el;
    const NX = cx, NY = cy + R * .35, NL = R * .55;
    ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = '#fff'; ctx.setLineDash([4 * d, 5 * d]);
    ctx.beginPath(); ctx.ellipse(NX, NY, NL * .9, NL * .32, 0, 0, 7); ctx.stroke(); ctx.restore();
    const nx = NX + Mxy * Math.cos(net) * NL * .9, ny = NY - Mz * NL + Mxy * Math.sin(net) * NL * .32;
    ctx.strokeStyle = '#e07a5f'; ctx.lineWidth = 5 * d; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(NX, NY); ctx.lineTo(nx, ny); ctx.stroke();
    ctx.fillStyle = '#e07a5f'; ctx.beginPath(); ctx.arc(nx, ny, 7 * d, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `600 ${12 * d}px "Sora",sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('M', nx, ny - 12 * d);
    const sig = st.t0 !== null ? Mxy * Math.cos(net) : 0;
    if (!reduce) { st.trace.push(sig); if (st.trace.length > 240) st.trace.shift(); }
    const y0 = h - sigH * .5;
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(w * .04, y0); ctx.lineTo(w * .96, y0); ctx.stroke();
    ctx.strokeStyle = '#9fd6dc'; ctx.lineWidth = 2 * d; ctx.beginPath();
    st.trace.forEach((v, i) => { const x = w * .96 - (st.trace.length - 1 - i) * (w * .92 / 240), y = y0 - v * sigH * .42; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `${12 * d}px "Inter",sans-serif`; ctx.textAlign = 'left';
    ctx.fillText('Received FID signal', w * .04, h - sigH * .9);
    ui.mz.textContent = Mz.toFixed(2); ui.mxy.textContent = Mxy.toFixed(2);
    if (run) requestAnimationFrame(frame);
  }
  const io = new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !run) { run = true; last = performance.now(); requestAnimationFrame(frame); } else if (!v) run = false; });
  io.observe(cv);
  requestAnimationFrame(frame);
  return {
    st,
    pulse() { st.alphaUsed = st.alpha; st.t0 = t; st.trace = []; if (reduce) t += .35; },
    stop() { run = false; io.disconnect(); }
  };
}

/* ============ Home ============ */
const totalQ = C.lectures.reduce((a, l) => a + l.quiz.length, 0);
function mastery(n) {
  const r = load()[n]; if (!r || !r.cats) return null;
  const c = r.cats, m = c.filter(x => x === 'm').length, l = c.filter(x => x === 'l').length;
  return { pct: Math.round((m + l * .5) / c.length * 100), mis: c.filter(x => x === 'x').length, n: c.length };
}
function ring(pct, label) {
  const r = 24, L = 2 * Math.PI * r, p = pct == null ? 0 : pct;
  return `<div class="mr"><svg viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="29" cy="29" r="${r}" fill="none" stroke="var(--rf)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${L * p / 100} ${L}"/></svg><span>${label}</span></div>`;
}
function instructorHTML() {
  const b = C.bio; if (!b) return '';
  return `
<section class="band inst" id="instructor" aria-labelledby="inst-h">
  <div class="wrap">
    <figure class="mrframe" id="mrframe">
      <div class="mrimg"><img src="${b.photo}" alt="Portrait of ${esc(C.instructor)}" width="800" height="923" loading="lazy"><div class="mrmask"></div><div class="mrline"></div></div>
      <div class="ov tl">SE · T1W<br>TR 500 · TE 15</div>
      <div class="ov tr">FACULTY<br>SLICE 01/01</div>
      <div class="ov bl" id="mrpct">ACQ 100%</div>
      <button class="ov br rescan" type="button" id="rescan">Rescan</button>
    </figure>
    <div class="bio">
      <p class="eyebrow">Your instructor</p>
      <h2 id="inst-h">${esc(C.instructor)}</h2>
      <p class="role">${esc(C.role)}</p>
      <p class="sum">${esc(b.summary)}</p>
      <h3 class="bh">Qualifications</h3>
      <ol class="degs">${b.degrees.map(d => `<li><span class="yr">${d[0]}</span><div><b>${esc(d[1])} · ${esc(d[2])}</b><span>${esc(d[3])}</span></div></li>`).join('')}</ol>
      <h3 class="bh">Honours</h3>
      <ul class="hons">${b.honours.map(h => `<li><span class="yr">${h[0]}</span><div><b>${esc(h[1])}</b><span>${esc(h[2])}</span></div></li>`).join('')}</ul>
      <h3 class="bh">Expertise and skills</h3>
      <div class="skills">${b.skills.map(k => `<span>${esc(k)}</span>`).join('')}</div>
      <p class="sch"><a href="${b.scholar}" target="_blank" rel="noopener">Research publications on Google Scholar ↗</a></p>
    </div>
  </div>
</section>`;
}

function mountInstructor() {
  const f = $('#mrframe'); if (!f) return;
  const pct = $('#mrpct');
  let raf = 0;
  const run = () => {
    cancelAnimationFrame(raf);
    if (reduce) { f.className = 'mrframe done'; return; }
    f.className = 'mrframe scanning'; const t0 = performance.now(), D = 2600;
    const step = now => {
      const p = Math.min(1, (now - t0) / D);
      f.style.setProperty('--p', p); pct.textContent = 'ACQ ' + Math.round(p * 100) + '%';
      if (p < 1) raf = requestAnimationFrame(step); else f.className = 'mrframe done';
    };
    raf = requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .35 });
  io.observe(f);
  $('#rescan').onclick = run;
}

/* ============ MRI Pulse: news, research, advances, safety, events ============ */
let NEWS = null, newsP = null;
const getNews = () => newsP || (newsP = fetch('data/news.json?d=' + new Date().toISOString().slice(0, 13), { cache: 'no-cache' })
  .then(r => r.ok ? r.json() : {}).catch(() => ({})).then(j => (NEWS = j)));
const fmtD = d => { if (!d) return ''; const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
const daysTo = d => Math.ceil((new Date(d + 'T00:00:00') - new Date()) / 864e5);
const upcoming = () => (C.events || []).filter(e => daysTo(e.end) >= 0).sort((a, b) => a.start.localeCompare(b.start));
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const ecg = `<svg class="ecg" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 H170 l10 -4 l8 4 H220 l6 10 l10 -38 l10 46 l8 -18 H300 l14 -8 l14 8 H600"/></svg>`;
const TABS = [
  ['research', 'Latest research', 'New peer-reviewed MRI papers indexed in PubMed in the last 30 days.'],
  ['advances', 'Technical advances', 'Fresh preprints on MRI methods: reconstruction, AI, new sequences and hardware (arXiv).'],
  ['news', 'News', 'MRI in the news: new scanners, approvals and breakthroughs.'],
  ['safety', 'Incidents & safety', 'Accidents reported in the news, plus device reports filed with the US FDA. Read them as lessons for Module 9.'],
  ['events', 'Events', 'Upcoming MRI and radiology meetings.']
];

function pulseHomeHTML() {
  const ev = upcoming()[0];
  return `
<section class="band pulsehome" id="pulse-home" aria-labelledby="ph-h">
  <div class="wrap">
    <div class="head"><div><p class="eyebrow">Live from the field</p><h2 id="ph-h">MRI Pulse</h2></div><p class="mute">New research, technical advances, news, safety incidents and events. The feed refreshes itself every day.</p></div>
    <div class="phgrid">
      <a class="phstat" href="#pulse"><b id="ph-n">…</b><span>new MRI papers in the last 30 days</span></a>
      <a class="phstat" href="#pulse-advances"><b id="ph-a">…</b><span>new methods preprints</span></a>
      ${ev ? `<a class="phstat" href="#pulse-events"><b>${Math.max(0, daysTo(ev.start))}<small> days</small></b><span>to ${esc(ev.name.split(' · ')[0])}, ${esc(ev.city)}</span></a>` : ''}
    </div>
    <div class="ticker" aria-label="Latest headlines"><div class="tk" id="tk"><span class="mute">Loading the latest headlines…</span></div></div>
    <a class="btn rf" href="#pulse">Open MRI Pulse</a>
  </div>
</section>`;
}
function mountPulseHome() {
  if (!$('#tk')) return;
  getNews().then(n => {
    const r = n.research || [], a = n.advances || [];
    $('#ph-n').textContent = n.research_total || r.length || '–';
    $('#ph-a').textContent = a.length || '–';
    const mix = [];
    for (let i = 0; i < 6; i++) [['Research', r[i]], ['Advance', a[i]], ['News', (n.news || [])[i]]].forEach(([k, x]) => x && mix.push([k, x]));
    if (!mix.length) { $('#tk').innerHTML = `<span class="mute">The first daily refresh is on its way. Meanwhile, see upcoming events in MRI Pulse.</span>`; return; }
    const row = mix.map(([k, x]) => `<a href="${esc(x.url)}" target="_blank" rel="noopener"><i>${k}</i>${esc(x.title)}</a>`).join('');
    $('#tk').innerHTML = row + (reduce ? '' : row);
    if (!reduce) $('#tk').classList.add('run');
  });
}

function pulseHTML(tab) {
  return `
<section class="pulsehero">
  <div class="wrap">
    <p class="crumb"><a href="#home">Home</a> / MRI Pulse</p>
    <h1>MRI Pulse</h1>
    <p class="lead">What is happening in MRI right now: research, new techniques, news, safety lessons and the meetings where it all gets presented.</p>
    ${ecg}
    <p class="small" id="pl-upd">Loading the feed…</p>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <div class="trend" id="trend"></div>
    <div class="ptabs" role="tablist">${TABS.map(([k, t]) => `<button role="tab" type="button" data-k="${k}" aria-selected="${k === tab}">${t}<span class="ct" id="ct-${k}"></span></button>`).join('')}</div>
    <div class="pbar"><p class="mute" id="pdesc"></p><input id="pq" type="search" placeholder="Filter by word, e.g. stroke, 7T, deep learning" aria-label="Filter items"></div>
    <div class="chips" id="pchips"></div>
    <div id="plist" class="plist" aria-live="polite"></div>
  </div>
</section>`;
}
function mountPulse(tab) {
  let cur = tab, tag = '', q = '';
  const card = (x, k) => `<article class="pcard${k === 'safety' && x.cat ? ' sf' : ''}">
    <div class="pm"><span>${fmtD(x.date)}</span><span>${esc(x.source || '')}</span></div>
    <h3>${ext(x.url, esc(x.title))}</h3>
    ${x.authors ? `<p class="au">${esc(x.authors)}</p>` : ''}
    ${x.summary ? `<details><summary>Abstract</summary><p>${esc(x.summary)}</p></details>` : ''}
    ${(x.tags || []).length || x.cat ? `<div class="tg2">${x.cat ? `<span class="c">${esc(x.cat)}</span>` : ''}${(x.tags || []).map(t => `<button type="button" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
  </article>`;
  const evHTML = () => {
    const ev = upcoming();
    return `<ol class="evs">${ev.map(e => { const d = daysTo(e.start); return `<li><div class="cd"><b>${d > 0 ? d : 'Now'}</b><span>${d > 0 ? 'days to go' : 'on now'}</span></div><div><h3>${ext(e.url, esc(e.name))}</h3><p class="pm"><span>${fmtD(e.start)} – ${fmtD(e.end)}</span><span>${esc(e.city)}</span></p><p>${esc(e.note)}</p></div></li>`; }).join('')}</ol>`;
  };
  const items = k => k === 'safety' ? [...(NEWS.incidents || []).map(x => ({ ...x, cat: x.cat || 'In the news' })), ...(NEWS.safety || [])] : (NEWS[k] || []);
  const draw = () => {
    $$('.ptabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === cur));
    const sb = $('.ptabs [aria-selected=true]'); if (sb) sb.parentNode.scrollLeft = sb.offsetLeft - 8;
    $('#pdesc').textContent = TABS.find(t => t[0] === cur)[2];
    $('#pq').hidden = cur === 'events';
    if (cur === 'events') { $('#pchips').innerHTML = ''; $('#plist').innerHTML = evHTML(); return; }
    let L = items(cur);
    const tg = {}; L.forEach(x => (x.tags || []).concat(x.cat ? [x.cat] : []).forEach(t => tg[t] = (tg[t] || 0) + 1));
    $('#pchips').innerHTML = Object.keys(tg).length ? `<button type="button" data-t="" aria-pressed="${!tag}">All</button>` + Object.entries(tg).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<button type="button" data-t="${esc(t)}" aria-pressed="${t === tag}">${esc(t)} <small>${n}</small></button>`).join('') : '';
    if (tag) L = L.filter(x => (x.tags || []).includes(tag) || x.cat === tag);
    if (q) { const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); L = L.filter(x => rx.test(x.title + ' ' + (x.summary || '') + ' ' + (x.source || ''))); }
    $('#plist').innerHTML = L.length ? (cur === 'safety' ? `<p class="call warn" style="margin:0 0 14px">FDA MAUDE entries are unverified reports sent by manufacturers, hospitals and patients. They show what can go wrong, not how often. News items link to the original outlet.</p>` : '') + L.map(x => card(x, cur)).join('')
      : `<p class="mute">${items(cur).length ? 'Nothing matches this filter.' : 'This part of the feed fills at the next daily refresh.'}</p>`;
  };
  const trend = () => {
    const T = (NEWS.trends || []).slice(0, 8), mx = Math.max(1, ...T.map(t => t[1]));
    $('#trend').innerHTML = T.length ? `<h2>What MRI research is about this month</h2><p class="mute">Topics across a sample of the newest ${NEWS.research_total ? NEWS.research_total.toLocaleString('en') + ' ' : ''}papers. Tap a bar to see those papers.</p>
      <div class="tbars">${T.map(([t, n]) => `<button type="button" data-t="${esc(t)}"><span class="tl">${esc(t)}</span><span class="tb"><i style="width:${(n / mx * 100).toFixed(1)}%"></i></span><span class="tn">${n}</span></button>`).join('')}</div>` : '';
  };
  getNews().then(() => {
    $('#pl-upd').textContent = NEWS.updated ? `Updated ${fmtD(NEWS.updated.slice(0, 10))} · refreshes automatically every day` : 'The automatic daily refresh is being set up. Events are already live.';
    TABS.forEach(([k]) => { const n = k === 'events' ? upcoming().length : items(k).length; $('#ct-' + k).textContent = n ? n : ''; });
    trend(); draw();
  });
  $('.ptabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.k; tag = ''; history.replaceState(null, '', '#pulse' + (cur === 'research' ? '' : '-' + cur)); draw(); });
  $('#pchips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tag = b.dataset.t; draw(); });
  $('#plist').addEventListener('click', e => { const b = e.target.closest('.tg2 button'); if (!b) return; tag = b.dataset.t; draw(); });
  $('#trend').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = 'research'; tag = b.dataset.t; draw(); $('.ptabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  $('#pq').addEventListener('input', e => { q = e.target.value.trim(); draw(); });
}

function homeHTML() {
  const L = C.lectures.map(l => {
    const m = mastery(l.n);
    return `<a class="lec" href="#module-${l.n}">${ring(m && m.pct, l.n)}<div><h3>${esc(l.title)}</h3><div class="st">${m ? `Understanding ${m.pct}%${m.mis ? ` · ${m.mis} misconception${m.mis > 1 ? 's' : ''}` : ''}` : `${l.quiz.length} self-check questions`}</div></div></a>`;
  }).join('');
  return `
<section class="hero">
  <div class="wrap">
    <div>
      <h1>${esc(C.title)}</h1>
      <p class="lead">You are inside the scanner. Each white arrow is a hydrogen proton precessing around B0. Raise the field, pick a flip angle, then send an RF pulse and watch the magnetisation tip over and relax.</p>
      <a class="who" href="#instructor">${C.bio ? `<img class="av" src="${C.bio.thumb}" alt="" width="56" height="56">` : ''}<div><b>${esc(C.instructor)}</b><span>${esc(C.role)}</span></div></a>
      <div class="cta"><a class="btn white" href="#modules">Start the modules</a><a class="btn ghost" href="#scan">My understanding scan</a></div>
    </div>
    <div class="bore">
      <canvas id="spin" role="img" aria-label="Protons precessing in the scanner bore with the net magnetisation vector and FID signal"></canvas>
      <div class="panel">
        <label>Field strength B0 <output id="b0v">1.5 T</output><input id="b0" type="range" min="0.2" max="7" step="0.1" value="1.5"></label>
        <label>Larmor frequency <output id="lar">63.9 MHz</output><span class="small" style="opacity:.8">f = γ × B0, γ = 42.58 MHz/T</span></label>
        <label>Flip angle <output id="fav">90°</output><input id="fa" type="range" min="10" max="180" step="5" value="90"></label>
        <label>Tissue <select id="tis">${Object.entries(TIS).map(([k, t]) => `<option value="${k}"${k === 'wm' ? ' selected' : ''}>${t.name}</option>`).join('')}</select></label>
        <div class="row"><button class="btn rf" id="rf" type="button">Send RF pulse</button><span class="small">Mz <b id="mz">1.00</b> · Mxy <b id="mxy">0.00</b></span></div>
      </div>
      <p class="stamp">Motion is slowed millions of times so you can see it. T1 and T2 are approximate 1.5 T values.</p>
    </div>
  </div>
  <div class="wrap facts">
    <div><b>${C.lectures.length}</b><span>interactive modules</span></div>
    <div><b>${totalQ}</b><span>confidence-based self-check questions</span></div>
    <div><b>${P.length}</b><span>scan protocols on a scanner console</span></div>
  </div>
</section>

${instructorHTML()}
${pulseHomeHTML()}

<section class="band" id="modules">
  <div class="wrap">
    <div class="head"><h2>Course path</h2><p class="mute">The ring around each module number fills as you prove your understanding in its self-check.</p></div>
    <div class="path">${L}</div>
  </div>
</section>

<section class="band alt" id="lab">
  <div class="wrap">
    <div class="head"><h2>Interactive lab</h2><p class="mute">Change the parameters and watch the effect on a model brain.</p></div>
    <div class="tabs" role="tablist">
      ${[['weight', 'Image weighting TR/TE'], ['ir', 'STIR and FLAIR'], ['time', 'Scan time'], ['art', 'Artefact simulator'], ['safety', 'Safety sorting']].map(([k, t]) => `<button class="tab" role="tab" data-tab="${k}" aria-selected="false">${t}</button>`).join('')}
    </div>
    <div id="labbody"></div>
  </div>
</section>

<section class="band" id="videos">
  <div class="wrap">
    <div class="head"><h2>Supporting videos</h2><p class="mute">Two selected series that support the modules. Play here, or open the full series on YouTube.</p></div>
    <div class="vids">${C.videos.map(v => v.items.map(it => `
      <div class="vid"><div class="vbox" data-id="${esc(it.id)}"><button class="play" type="button" aria-label="Play ${esc(v.series)}"></button></div>
      <div class="in"><h3>${esc(v.series)}</h3><p class="mute small" style="margin:0 0 8px">${esc(v.note)}</p><a class="chip" href="https://www.youtube.com/watch?v=${esc(it.id)}" target="_blank" rel="noopener">Open on YouTube</a></div></div>`).join('')).join('')}
    </div>
  </div>
</section>

<section class="band alt" id="references">
  <div class="wrap">
    <div class="head"><h2>References and papers</h2></div>
    <div class="lib">
      <div><h3>Module slides</h3><div class="files">${C.lectures.map(l => `<a class="chip" href="${esc(l.file)}" target="_blank" rel="noopener">Module ${l.n} slides (PDF)</a>`).join('')}</div>
        <p class="note">Some slide sets point to external material (mrimaster.com, Prezi); that content is built into the module pages.</p></div>
      <div><h3>Textbooks</h3>${C.books.map(b => `<div class="ref"><b>${esc(b.t)}</b><div class="by">${esc(b.by)} · ${esc(b.ed)}</div><div class="small">${esc(b.use)}</div></div>`).join('')}
        <p class="note">Textbooks are copyrighted, so they are listed for reference only. Borrow them from the university library.</p></div>
      <div><h3>Papers</h3>${C.papers.map(p => `<div class="ref"><b>${esc(p.t)}</b><div class="by">${esc(p.by)} · ${esc(p.src)}</div><a class="chip" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">DOI</a> <a class="chip" href="#module-${p.lec}">Module ${p.lec}</a></div>`).join('')}
        <h3 style="margin-top:22px">Useful sites</h3>
        <div class="chips"><a class="chip" href="https://mrimaster.com" target="_blank" rel="noopener">mrimaster.com</a>${C.safetyLinks.map(([t, u]) => `<a class="chip" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</div></div>
    </div>
  </div>
</section>`;
}

let hero = null;
function mountHome() {
  const ui = { mz: $('#mz'), mxy: $('#mxy') };
  hero = heroSpins($('#spin'), ui); mountInstructor(); mountPulseHome();
  const upd = () => {
    const b = +$('#b0').value; hero.st.B0 = b;
    $('#b0v').textContent = `${b.toFixed(1)} T`; $('#lar').textContent = `${(42.58 * b).toFixed(1)} MHz`;
    hero.st.alpha = +$('#fa').value; $('#fav').textContent = `${hero.st.alpha}°`;
    hero.st.tis = $('#tis').value;
  };
  ['b0', 'fa', 'tis'].forEach(id => $('#' + id).addEventListener('input', upd));
  $('#rf').addEventListener('click', () => hero.pulse());
  $$('.tab[data-tab]').forEach(b => b.addEventListener('click', () => { history.replaceState(null, '', '#lab-' + b.dataset.tab); openLab(b.dataset.tab); }));
  $$('.vbox').forEach(v => v.querySelector('.play').addEventListener('click', () => {
    v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.dataset.id)}?autoplay=1&rel=0" title="Supporting video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  }));
  openLab('weight');
}

/* ============ Lab ============ */
let labCleanup = null;
function plot(cv, fn) {
  const draw = () => { const { w, h, d } = sizeCanvas(cv); const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, w, h); fn(ctx, w, h, d); };
  const ro = new ResizeObserver(draw); ro.observe(cv); draw();
  return { draw, ro };
}
function curves(ctx, w, h, d, o) {
  const pad = 26 * d, X = v => pad + (w - pad * 1.6) * v / o.max, Y = v => h - pad - (h - pad * 1.8) * (o.neg ? (v + 1) / 2 : v);
  const ink = getComputedStyle(document.body).color;
  ctx.strokeStyle = ink; ctx.globalAlpha = .3; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(pad, Y(0)); ctx.lineTo(w - pad * .6, Y(0)); ctx.moveTo(pad, Y(o.neg ? -1 : 0)); ctx.lineTo(pad, Y(1)); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.font = `${11 * d}px "Inter",sans-serif`; ctx.fillStyle = ink; ctx.textAlign = 'left';
  ctx.fillText(o.title, pad, pad * .55);
  ctx.textAlign = 'right'; ctx.fillText(`${o.max} ms`, w - pad * .6, h - pad * .3);
  Object.values(TIS).forEach(t => {
    ctx.strokeStyle = t.col; ctx.lineWidth = 2.2 * d; ctx.beginPath();
    for (let i = 0; i <= 120; i++) { const x = o.max * i / 120, v = o.f(t, x); i ? ctx.lineTo(X(x), Y(v)) : ctx.moveTo(X(x), Y(v)); }
    ctx.stroke();
    const ve = o.f(t, o.mark); ctx.fillStyle = t.col; ctx.beginPath(); ctx.arc(X(o.mark), Y(ve), 4 * d, 0, 7); ctx.fill();
  });
  ctx.strokeStyle = '#e07a5f'; ctx.lineWidth = 2 * d; ctx.setLineDash([5 * d, 4 * d]);
  ctx.beginPath(); ctx.moveTo(X(o.mark), Y(o.neg ? -1 : 0)); ctx.lineTo(X(o.mark), Y(1)); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#e07a5f'; ctx.textAlign = 'center'; ctx.fillText(o.markLabel, X(o.mark), Y(1) - 6 * d);
}
const barsHTML = sig => { const m = Math.max(...Object.values(sig), .001); return Object.entries(TIS).map(([k, t]) => `<div><span>${t.name}</span><i style="width:${(sig[k] / m * 100).toFixed(1)}%;background:${t.col}"></i><em>${sig[k].toFixed(2)}</em></div>`).join(''); };

const LABS = {
  weight(el) {
    el.innerHTML = `<div class="labgrid">
      <div class="screen"><span class="tag" id="wtag"></span><canvas id="wph" role="img" aria-label="Model brain whose contrast follows TR and TE"></canvas></div>
      <div class="ctl">
        <div class="verdict" id="wv"></div><p id="wvx" class="mute" style="margin:0"></p>
        <div class="presets"><button class="btn" data-p="500,15">T1</button><button class="btn" data-p="3000,100">T2</button><button class="btn" data-p="3000,15">PD</button><button class="btn" data-p="500,100">Inappropriate</button></div>
        <label>Repetition time TR: <span class="v" id="trv"></span><input type="range" id="tr" min="100" max="5000" step="50" value="500"></label>
        <canvas class="plot" id="p1" aria-label="T1 recovery curves"></canvas>
        <label>Echo time TE: <span class="v" id="tev"></span><input type="range" id="te" min="5" max="200" step="5" value="15"></label>
        <canvas class="plot" id="p2" aria-label="T2 decay curves"></canvas>
        <div class="bars" id="wb"></div>
        <p class="note">Signal = PD × (1 − e^(−TR/T1)) × e^(−TE/T2). Thresholds from module 4: T1 (TR 300–800, TE 10–30), T2 (TR > 1700, TE > 70), PD (TR > 1700, TE 10–30).</p>
      </div></div>`;
    const cv = $('#wph', el); let p1, p2;
    const upd = () => {
      const TR = +$('#tr', el).value, TE = +$('#te', el).value, sig = {};
      for (const k in TIS) sig[k] = seSignal(TIS[k], TR, TE);
      const m = Math.max(...Object.values(sig)), S = {}; for (const k in sig) S[k] = sig[k] / m;
      const { w, h } = sizeCanvas(cv); drawPhantom(cv.getContext('2d'), w, h, S, { labels: true });
      const [k, x] = weighting(TR, TE);
      $('#wv', el).textContent = k === '?' ? 'No clear weighting' : `${k}-weighted image`; $('#wvx', el).textContent = x;
      $('#trv', el).textContent = `${TR} ms`; $('#tev', el).textContent = `${TE} ms`;
      $('#wtag', el).textContent = `SE  TR ${TR}  TE ${TE}`;
      $('#wb', el).innerHTML = barsHTML(sig);
      p1 && p1.draw(); p2 && p2.draw();
    };
    p1 = plot($('#p1', el), (c, w, h, d) => curves(c, w, h, d, { max: 5000, mark: +$('#tr', el).value, markLabel: 'TR', title: 'Longitudinal recovery Mz (T1)', f: (t, x) => 1 - Math.exp(-x / t.T1) }));
    p2 = plot($('#p2', el), (c, w, h, d) => curves(c, w, h, d, { max: 300, mark: +$('#te', el).value, markLabel: 'TE', title: 'Transverse decay Mxy (T2)', f: (t, x) => Math.exp(-x / t.T2) }));
    $$('input', el).forEach(i => i.addEventListener('input', upd));
    $$('[data-p]', el).forEach(b => b.addEventListener('click', () => { const [a, c] = b.dataset.p.split(','); $('#tr', el).value = a; $('#te', el).value = c; upd(); }));
    const ro = new ResizeObserver(upd); ro.observe(cv); upd();
    return () => { ro.disconnect(); p1.ro.disconnect(); p2.ro.disconnect(); };
  },
  ir(el) {
    const nulls = Object.values(TIS).map(t => `<div><span>${t.name}</span><i style="width:${Math.min(100, t.T1 * Math.LN2 / 2600 * 100).toFixed(1)}%;background:${t.col}"></i><em>${Math.round(t.T1 * Math.LN2)}</em></div>`).join('');
    el.innerHTML = `<div class="labgrid">
      <div class="screen"><span class="tag" id="itag"></span><canvas id="iph" role="img" aria-label="Model brain with an inversion-recovery sequence"></canvas></div>
      <div class="ctl">
        <div class="verdict" id="iv"></div>
        <div class="presets"><button class="btn" data-ti="170">STIR (nulls fat)</button><button class="btn" data-ti="2500">FLAIR (nulls CSF)</button></div>
        <label>Inversion time TI: <span class="v" id="tiv"></span><input type="range" id="ti" min="50" max="3500" step="10" value="170"></label>
        <canvas class="plot" id="p3" aria-label="Recovery after a 180 degree pulse"></canvas>
        <h3 style="margin:6px 0 0">Null point of each tissue (TI = T1 × ln 2, ms)</h3>
        <div class="bars">${nulls}</div>
        <p class="note">The 180° pulse flips magnetisation to −Z and it recovers. If a tissue's magnetisation crosses zero when the 90° pulse arrives, its signal disappears (module 5).</p>
      </div></div>`;
    const cv = $('#iph', el); let p3;
    const upd = () => {
      const TI = +$('#ti', el).value, sig = {};
      for (const k in TIS) sig[k] = irSignal(TIS[k], TI);
      const m = Math.max(...Object.values(sig)), S = {}; for (const k in sig) S[k] = sig[k] / m;
      const { w, h } = sizeCanvas(cv); drawPhantom(cv.getContext('2d'), w, h, S, { labels: true });
      const low = Object.entries(sig).sort((a, b) => a[1] - b[1])[0];
      $('#iv', el).textContent = low[1] < .06 ? `${TIS[low[0]].name} signal nulled` : `Lowest signal: ${TIS[low[0]].name}`;
      $('#tiv', el).textContent = `${TI} ms`; $('#itag', el).textContent = `IR  TI ${TI}`;
      p3 && p3.draw();
    };
    p3 = plot($('#p3', el), (c, w, h, d) => curves(c, w, h, d, { max: 3500, neg: true, mark: +$('#ti', el).value, markLabel: 'TI', title: 'Mz after the 180° pulse', f: (t, x) => 1 - 2 * Math.exp(-x / t.T1) }));
    $('#ti', el).addEventListener('input', upd);
    $$('[data-ti]', el).forEach(b => b.addEventListener('click', () => { $('#ti', el).value = b.dataset.ti; upd(); }));
    const ro = new ResizeObserver(upd); ro.observe(cv); upd();
    return () => { ro.disconnect(); p3.ro.disconnect(); };
  },
  time(el) {
    el.innerHTML = `<div class="labgrid">
      <div class="ctl">
        <div class="formula">scan time (min) = TR × NEX × phase steps ÷ (60,000 × ETL)</div>
        <label>TR (ms) <input type="number" id="ttr" min="100" max="10000" step="50" value="500"></label>
        <label>Excitations NEX <input type="number" id="tnex" min="1" max="8" value="2"></label>
        <label>Phase-encoding steps <select id="tph">${[128, 192, 256, 320, 384, 512].map(v => `<option${v === 256 ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Echo train length ETL: <span class="v" id="tetlv"></span><input type="range" id="tetl" min="1" max="32" value="8"></label>
      </div>
      <div class="ctl">
        <p class="mute" style="margin:0">Conventional SE</p><div class="big" id="tse"></div>
        <p class="mute" style="margin:0">FSE / TSE</p><div class="big" id="tfse" style="color:var(--rf)"></div>
        <div class="cmp" id="tcmp"></div>
        <p class="note">From the slides: an 8-minute SE becomes 1 minute with FSE and ETL 8. But long ETL causes blurring and keeps fat bright on T2.</p>
      </div></div>`;
    const mm = x => { const s = Math.round(x * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    const upd = () => {
      const TR = +$('#ttr', el).value || 0, N = +$('#tnex', el).value || 0, ph = +$('#tph', el).value, E = +$('#tetl', el).value;
      const se = TR * N * ph / 60000, f = se / E;
      $('#tse', el).textContent = `${mm(se)} min`; $('#tfse', el).textContent = `${mm(f)} min`; $('#tetlv', el).textContent = E;
      $('#tcmp', el).innerHTML = `<div><span>SE</span><i style="width:100%"></i><em>${mm(se)}</em></div><div><span>FSE</span><i class="f" style="width:${(100 / E).toFixed(1)}%"></i><em>${mm(f)}</em></div>`;
    };
    $$('input,select', el).forEach(i => i.addEventListener('input', upd)); upd();
  },
  art(el) {
    const cat = C.lectures.find(l => l.catalog).catalog.filter(c => c.sim);
    el.innerHTML = `<div class="labgrid">
      <div class="screen"><span class="tag" id="atag"></span><canvas id="aph" role="img" aria-label="Model brain with an artefact"></canvas></div>
      <div class="ctl">
        <div class="tabs" style="margin:0"><button class="tab" id="amode1" aria-selected="true">Explore</button><button class="tab" id="amode2" aria-selected="false">Spot the artefact</button></div>
        <div id="abody"></div>
      </div></div>`;
    const cv = $('#aph', el); let cur = cat[0].sim, mode = 1; const score = [0, 0];
    try { const s = sessionStorage.getItem('mri-sim'); if (s && cat.some(c => c.sim === s)) cur = s; sessionStorage.removeItem('mri-sim'); } catch (e) {}
    const draw = () => { drawArtefact(cv, cur); $('#atag', el).textContent = mode === 1 ? cat.find(c => c.sim === cur).name : 'Case ' + (score[1] + 1); };
    const browse = () => {
      const c = cat.find(x => x.sim === cur);
      $('#abody', el).innerHTML = `<div class="chips">${cat.map(x => `<button class="chip${x.sim === cur ? ' rf' : ''}" data-s="${x.sim}" style="border:0;cursor:pointer;font:inherit">${esc(x.name)}</button>`).join('')}</div>
        <h3>${esc(c.name)}</h3><p class="small mute" style="margin:0">Source: ${esc(c.src)}</p>
        <p><b>Cause:</b> ${esc(c.cause)}</p><p><b>Appearance:</b> ${esc(c.look)}</p><p><b>Fix:</b> ${esc(c.fix)}</p>`;
      $$('[data-s]', el).forEach(b => b.addEventListener('click', () => { cur = b.dataset.s; draw(); browse(); }));
    };
    const quiz = () => {
      cur = cat[Math.random() * cat.length | 0].sim; draw();
      const opts = shuffle([cur, ...shuffle(cat.map(c => c.sim).filter(s => s !== cur)).slice(0, 3)]);
      $('#abody', el).innerHTML = `<p class="q">Which artefact do you see in this image?</p><div class="opts">${opts.map((s, i) => `<button class="opt" data-a="${s}"><b>${AB[i]}</b>${esc(cat.find(c => c.sim === s).name)}</button>`).join('')}</div><div id="afb"></div><p class="small mute">Score: ${score[0]} / ${score[1]}</p>`;
      $$('[data-a]', el).forEach(b => b.addEventListener('click', () => {
        if ($('#afb', el).childElementCount) return;
        const ok = b.dataset.a === cur, c = cat.find(x => x.sim === cur); score[1]++; if (ok) score[0]++;
        b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`[data-a="${cur}"]`, el).classList.add('right');
        $('#afb', el).innerHTML = `<div class="fb ${ok ? 'm' : 'x'}"><h4>${ok ? 'Correct' : 'Answer: ' + esc(c.name)}</h4><p>${esc(c.look)} Fix: ${esc(c.fix)}</p></div><div class="qact"><button class="btn rf" id="anext">Next case</button></div>`;
        $('#anext', el).addEventListener('click', quiz);
      }));
    };
    const setMode = m => { mode = m; $('#amode1', el).setAttribute('aria-selected', String(m === 1)); $('#amode2', el).setAttribute('aria-selected', String(m === 2)); };
    $('#amode1', el).addEventListener('click', () => { setMode(1); draw(); browse(); });
    $('#amode2', el).addEventListener('click', () => { setMode(2); quiz(); });
    const ro = new ResizeObserver(draw); ro.observe(cv); draw(); browse();
    return () => ro.disconnect();
  },
  safety(el) {
    const items = [
      ['Steel oxygen cylinder', 'u', 'Pulled into the magnet as a projectile; a classic cause of accidents.'],
      ['Steel scissors', 'u', 'A ferromagnetic object becomes a projectile in the static field.'],
      ['Keys and coins', 'u', 'Personal items stay outside the room.'],
      ['Mobile phone', 'u', 'Contains magnetic parts and will be damaged; magnetic strips are wiped.'],
      ['Standard wheelchair', 'u', 'Only MR-labelled wheelchairs enter the room.'],
      ['Old martensitic-steel aneurysm clip', 'u', 'Highly ferrous. Modern titanium clips are considered safe.'],
      ['Metallic foreign body in the eye', 'u', 'It may move and injure the eye. If in doubt, X-ray first.'],
      ['Modern MR Conditional pacemaker', 'c', 'Since 2011 conditional pacemakers and leads exist; scan only under the manufacturer\'s conditions.'],
      ['Coronary stent', 'c', 'Most can be scanned at 1.5 T; check the approved implant lists.'],
      ['Hip replacement', 'c', 'Orthopaedic implants are usually scanned, but cause signal void and distortion.'],
      ['Carbon-fibre ECG electrodes', 'c', 'Designed for MRI to reduce burn risk; place close together with straight leads.'],
      ['Patient gown with no pockets or metal', 's', 'The recommended gown for patient preparation.'],
      ['Foam positioning pad', 's', 'No metal and no effect on the field.'],
      ['Plastic prism glasses', 's', 'Used to ease claustrophobia.']
    ];
    const names = { s: 'MR Safe', c: 'MR Conditional', u: 'MR Unsafe' };
    const order = shuffle(items.map((_, i) => i)); let i = 0, sc = 0;
    const show = () => {
      if (i >= order.length) {
        el.innerHTML = `<div class="ctl" style="max-width:640px"><div class="big">${sc} / ${items.length}</div><p>${sc === items.length ? 'Excellent: you are ready to enter the scan room.' : 'Review the safety checklist in module 9 and try again.'}</p><div><button class="btn rf" id="sagain">Sort again</button> <a class="btn" href="#module-9">Module 9</a></div></div>`;
        $('#sagain', el).addEventListener('click', () => { shuffle(order); i = 0; sc = 0; show(); }); return;
      }
      const [t, a, why] = items[order[i]];
      el.innerHTML = `<div class="labgrid"><div class="ctl"><p class="mute" style="margin:0">Item ${i + 1} of ${items.length} · score ${sc}</p>
        <div class="item">${esc(t)}</div></div>
        <div class="ctl"><p style="margin:0">Which zone does this belong to before entering the scan room?</p>
        <div class="zone"><button class="z1" data-z="s">MR Safe</button><button class="z2" data-z="c">MR Conditional</button><button class="z3" data-z="u">MR Unsafe</button></div><div id="sfb"></div></div></div>`;
      $$('[data-z]', el).forEach(b => b.addEventListener('click', () => {
        if ($('#sfb', el).childElementCount) return;
        const ok = b.dataset.z === a; if (ok) sc++;
        $('#sfb', el).innerHTML = `<div class="fb ${ok ? 'm' : 'x'}"><h4>${ok ? 'Correct' : 'Correct answer: ' + names[a]}</h4><p>${esc(why)}</p></div><div class="qact"><button class="btn rf" id="snext">Next</button></div>`;
        $('#snext', el).addEventListener('click', () => { i++; show(); });
      }));
    };
    show();
  }
};
function openLab(k) {
  if (!LABS[k]) k = 'weight';
  $$('.tab[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === k)));
  if (labCleanup) { labCleanup(); labCleanup = null; }
  labCleanup = LABS[k]($('#labbody')) || null;
}

/* ============ Confidence-based self-check ============ */
const CONF = [{ k: 3, t: 'Sure', s: '+3 or −6' }, { k: 2, t: 'Think so', s: '+2 or −2' }, { k: 1, t: 'Guessing', s: '+1 or 0' }];
const PTS = { 3: [3, -6], 2: [2, -2], 1: [1, 0] };
const CAT = {
  m: ['Mastery', 'Right and sure'],
  l: ['Fragile', 'Right but unsure'],
  x: ['Misconception', 'Wrong but sure'],
  g: ['Known gap', 'Wrong and aware of it']
};
function quizMount(box, lec, only) {
  const qs = only ? only : lec.quiz.map((_, i) => i);
  let i = 0, pick = null, conf = null;
  const res = [], prev = load()[lec.n];
  const step = () => {
    if (i >= qs.length) return finish();
    const q = lec.quiz[qs[i]]; pick = null; conf = null;
    box.innerHTML = `<div class="qtop"><span>Question ${i + 1} of ${qs.length}${only ? ' · re-scan' : ''}</span><div class="dots">${qs.map((_, j) => `<i class="${j < i ? res[j].cat : j === i ? 'cur' : ''}"></i>`).join('')}</div></div>
      <p class="q">${esc(q.q)}</p>
      <div class="opts">${q.a.map((a, j) => `<button class="opt" type="button" data-o="${j}" aria-pressed="false"><b>${AB[j]}</b><span>${esc(a)}</span></button>`).join('')}</div>
      <div class="conf"><p>Before you see the answer: how sure are you?</p><div class="cbar">${CONF.map(c => `<button class="cbtn" type="button" data-c="${c.k}" disabled>${c.t}<small>${c.s}</small></button>`).join('')}</div></div>
      <div id="fb"></div>`;
    $$('.opt', box).forEach(b => b.addEventListener('click', () => {
      if (conf) return; pick = +b.dataset.o;
      $$('.opt', box).forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      $$('.cbtn', box).forEach(c => c.disabled = false);
    }));
    $$('.cbtn', box).forEach(b => b.addEventListener('click', () => {
      if (conf || pick === null) return; conf = +b.dataset.c;
      const ok = pick === q.c, cat = ok ? (conf === 3 ? 'm' : 'l') : (conf === 3 ? 'x' : 'g'), pts = PTS[conf][ok ? 0 : 1];
      res.push({ q: qs[i], cat, pts });
      $$('.opt', box).forEach(o => { const j = +o.dataset.o; if (j === q.c) o.classList.add('right'); else if (j === pick) o.classList.add('wrong'); o.disabled = true; });
      $$('.cbtn', box).forEach(c => { c.disabled = true; if (+c.dataset.c === conf) c.style.borderColor = 'var(--mag)'; });
      const tip = { m: 'Solid knowledge.', l: 'You got it, but firm it up so your confidence matches your knowledge.', x: 'Careful: this is the riskiest kind, confident in a wrong idea. Read the explanation closely.', g: 'That is fine: you know what you do not know, which is where learning starts.' }[cat];
      $('#fb', box).innerHTML = `<div class="fb ${cat}"><h4>${ok ? 'Correct' : 'Not quite'} · ${CAT[cat][0]} (${pts > 0 ? '+' : ''}${pts})</h4><p>${esc(q.why)}</p><p class="small mute" style="margin-top:6px">${tip}</p></div>
        <div class="qact"><button class="btn rf" type="button" id="nx">${i + 1 < qs.length ? 'Next question' : 'Show my map'}</button></div>`;
      $('#nx', box).addEventListener('click', () => { i++; step(); });
      $('#nx', box).focus();
    }));
  };
  const finish = () => {
    const all = load(), old = all[lec.n] && all[lec.n].cats ? all[lec.n].cats.slice() : lec.quiz.map(() => null);
    while (old.length < lec.quiz.length) old.push(null);
    res.forEach(r => old[r.q] = r.cat);
    all[lec.n] = { cats: old.map(c => c || 'g'), date: Date.now() }; save(all);
    const cnt = k => res.filter(r => r.cat === k).length, pts = res.reduce((a, r) => a + r.pts, 0), mx = res.length * 3;
    const weak = res.filter(r => r.cat !== 'm').map(r => r.q), m = mastery(lec.n);
    box.innerHTML = `<div class="res">
      <div class="score"><div><span class="mute small">Confidence points</span><b style="display:block">${pts} / ${mx}</b></div><div><span class="mute small">Your understanding of this module</span><b style="display:block;color:var(--rf)">${m.pct}%</b></div></div>
      <div class="map" role="table" aria-label="Understanding map">
        <span></span><span class="h">Right answer</span><span class="h">Wrong answer</span>
        <span class="v">Sure</span>
        <div class="cell m"><b>${cnt('m')}</b><span>${CAT.m[0]}</span><small>${CAT.m[1]}</small></div>
        <div class="cell x"><b>${cnt('x')}</b><span>${CAT.x[0]}</span><small>${CAT.x[1]}</small></div>
        <span class="v">Unsure</span>
        <div class="cell l"><b>${cnt('l')}</b><span>${CAT.l[0]}</span><small>${CAT.l[1]}</small></div>
        <div class="cell g"><b>${cnt('g')}</b><span>${CAT.g[0]}</span><small>${CAT.g[1]}</small></div>
      </div>
      <p class="mute small" style="margin:0">Confidence points reward honest confidence: a confident wrong answer costs 6 points, so knowing the limits of your knowledge pays.</p>
      <div class="cta">${weak.length ? `<button class="btn rf" id="rescan">Re-scan ${weak.length} question${weak.length > 1 ? 's' : ''} to firm up</button>` : ''}<button class="btn" id="again">Start over</button><a class="btn" href="#scan">My understanding scan</a></div>
    </div>`;
    if (weak.length) $('#rescan', box).addEventListener('click', () => quizMount(box, lec, weak));
    $('#again', box).addEventListener('click', () => quizMount(box, lec));
  };
  if (!only && prev && prev.cats) {
    const m = mastery(lec.n);
    box.innerHTML = `<p class="q">You scanned this module before: understanding ${m.pct}%${m.mis ? `, with ${m.mis} misconception${m.mis > 1 ? 's' : ''}` : ''}.</p>
      <div class="cta"><button class="btn rf" id="go">Start the self-check again</button>${prev.cats.some(c => c !== 'm') ? `<button class="btn" id="weak">Only the questions not yet mastered</button>` : ''}</div>`;
    $('#go', box).addEventListener('click', step);
    const wk = $('#weak', box); if (wk) wk.addEventListener('click', () => quizMount(box, lec, prev.cats.map((c, j) => c !== 'm' ? j : -1).filter(j => j >= 0)));
  } else step();
}

/* ============ Protocol console (modules 6–8) ============ */
function protoMount(box, list) {
  let cur = 0, sel = 1, chal = false; const guessed = {};
  const first = s => parseFloat(String(s));
  const kind = s => {
    const n = s[0].toUpperCase();
    if (!s[4]) return null;
    if (n.includes('STIR')) return ['STIR', 'Short TI nulls fat'];
    if (n.includes('FLAIR')) return ['FLAIR', 'Long TI nulls CSF'];
    if (n.includes('DWI')) return ['DWI', 'Diffusion-weighted with b-values'];
    if (n.startsWith('PD')) return ['PD', 'Long TR and short TE'];
    const TR = first(s[4]), TE = first(s[5]);
    if (n.includes('T2*')) return ['T2*', 'Gradient echo, susceptibility-sensitive'];
    if (TR < 20) return ['T1 GRE', 'Fast gradient echo with very short TR and TE, breath-hold'];
    return weighting(TR, TE);
  };
  const draw = () => {
    const p = list[cur], s = p.seq[sel] || p.seq[0], k = kind(s), key = p.key + sel;
    box.innerHTML = `<div class="chips">${list.map((x, i) => `<button class="chip${i === cur ? ' rf' : ''}" data-p="${i}" style="border:0;cursor:pointer;font:inherit">${esc(x.name)}</button>`).join('')}</div>
    <div class="labgrid">
      <div class="screen" style="padding:16px;color:#cfe">
        <div style="color:#9fd6dc;font:500 13px ui-monospace,monospace;margin-bottom:8px">${esc(p.name.toUpperCase())} PROTOCOL · ${p.seq.length} STEPS</div>
        <div style="display:grid;gap:6px">${p.seq.map((q, i) => `<button data-s="${i}" style="all:unset;cursor:pointer;display:grid;grid-template-columns:2em 1fr auto;gap:8px;padding:9px 10px;border-radius:8px;background:${i === sel ? '#2c4a72' : '#0d1226'};color:#e9ecf8"><span style="color:#9fd6dc">${i + 1}</span><span>${chal && q[4] ? 'Sequence ?' : esc(q[0])}</span><span style="font-size:13px;opacity:.85">${esc(q[1])}</span></button>`).join('')}</div>
      </div>
      <div class="ctl">
        <label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" id="chal" ${chal ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--rf)"> Challenge mode: guess the weighting from the parameters</label>
        <div class="fb" style="margin:0"><p><b>Positioning:</b> ${esc(p.pos)}</p><p><b>Coil:</b> ${esc(p.coil)} · <b>Centre:</b> ${esc(p.center)}</p><p style="margin:0"><b>Indications:</b> ${p.ind.map(esc).join(', ')}</p></div>
        <h3 style="margin:4px 0 0">${chal && s[4] ? 'Sequence ' + (sel + 1) : esc(s[0])} <span class="mute small">${esc(s[1])}</span></h3>
        ${s[2] ? `<p style="margin:0"><b>Planning:</b> ${esc(s[2])}</p>` : ''}${s[3] ? `<p style="margin:0"><b>Coverage:</b> ${esc(s[3])}</p>` : ''}
        ${s[4] ? `<div class="cmp">${[['TR', s[4] + ' ms'], ['TE', s[5] + ' ms'], ['Slice', s[6] + ' mm'], ['FOV', s[7] + ' mm']].map(([a, b]) => `<div style="grid-template-columns:4em 1fr"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
        ${s[8] ? `<p class="small mute" style="margin:0">${chal && /TI|SPAIR|fat|Gradient|b =/i.test(s[8]) ? 'Note hidden in challenge mode' : esc(s[8])}</p>` : ''}
        ${k ? (chal && !guessed[key] ? `<p style="margin:0;font-weight:600">What is this sequence's weighting?</p><div class="presets">${['T1', 'T2', 'PD', 'STIR', 'FLAIR', 'DWI'].map(x => `<button class="btn" data-g="${x}">${x}</button>`).join('')}</div>`
          : `<div class="verdict">${esc(k[0])}${guessed[key] ? (guessed[key] === 'ok' ? ' · well done' : ' · review the rule') : ''}</div><p class="small mute" style="margin:0">${esc(k[1])}</p>`) : ''}
        <p class="small mute" style="margin:0">Source: <a href="${esc(p.src)}" target="_blank" rel="noopener">protocol page on mrimaster.com</a></p>
      </div></div>`;
    $$('[data-p]', box).forEach(b => b.addEventListener('click', () => { cur = +b.dataset.p; sel = 1; draw(); }));
    $$('[data-s]', box).forEach(b => b.addEventListener('click', () => { sel = +b.dataset.s; draw(); }));
    $('#chal', box).addEventListener('change', e => { chal = e.target.checked; draw(); });
    $$('[data-g]', box).forEach(b => b.addEventListener('click', () => { guessed[key] = k[0].startsWith(b.dataset.g) ? 'ok' : 'no'; draw(); }));
  };
  draw();
}

/* ============ Artefact finder (module 10) ============ */
function finderMount(box, cat) {
  const groups = [...new Set(cat.map(c => c.src))];
  box.innerHTML = `<p style="margin:0 0 10px;font-weight:600">What do you see in the image?</p>
    <div class="finder">${cat.map((c, i) => `<button type="button" data-f="${i}" aria-pressed="false">${esc(c.clue)}</button>`).join('')}</div>
    ${groups.map(gname => `<div class="grp">${esc(gname)}</div><div class="path">${cat.map((c, i) => c.src !== gname ? '' : `
      <div class="lec" style="grid-template-columns:1fr" id="art-${i}"><div><h3>${esc(c.name)}</h3>
      <p class="small" style="margin:6px 0 4px"><b>Cause:</b> ${esc(c.cause)}</p><p class="small" style="margin:0 0 4px"><b>Appearance:</b> ${esc(c.look)}</p><p class="small" style="margin:0"><b>Fix:</b> ${esc(c.fix)}</p>
      ${c.sim ? `<a class="chip" style="margin-top:8px" href="#lab-art" data-sim="${c.sim}">See it on the simulator</a>` : ''}</div></div>`).join('')}</div>`).join('')}`;
  $$('[data-f]', box).forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('[data-f]', box).forEach(x => x.setAttribute('aria-pressed', 'false'));
    $$('.lec', box).forEach(x => x.classList.remove('hit', 'dim'));
    if (on) {
      b.setAttribute('aria-pressed', 'true');
      $$('.lec', box).forEach(x => x.classList.add(x.id === 'art-' + b.dataset.f ? 'hit' : 'dim'));
      $('#art-' + b.dataset.f, box).scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }
  }));
  $$('[data-sim]', box).forEach(a => a.addEventListener('click', () => { try { sessionStorage.setItem('mri-sim', a.dataset.sim); } catch (e) {} }));
}

/* ============ Module page: designed lesson ============ */
const B = {
  intro: b => `<p class="lead2">${esc(b.text)}</p>`,
  h: b => `<h2 class="sec" ${b.id ? `id="s-${esc(b.id)}"` : ''}>${esc(b.title)}</h2>${b.text ? [].concat(b.text).map(p => `<p>${esc(p)}</p>`).join('') : ''}`,
  steps: b => `${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<ol class="flow">${b.items.map(([h, p]) => `<li><b>${esc(h)}</b>${p ? `<span>${esc(p)}</span>` : ''}</li>`).join('')}</ol>`,
  cards: b => `${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="cards">${b.items.map(([t, h, p]) => `<div class="card"><span class="tg">${esc(t)}</span><b>${esc(h)}</b>${p ? `<p>${esc(p)}</p>` : ''}</div>`).join('')}</div>`,
  compare: b => `${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="scroll tbl"><table class="stack"><thead><tr>${b.head.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((x, i) => `<td${i ? '' : ' class="rh"'}>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  callout: b => `<div class="call ${esc(b.kind)}"><b>${{ key: 'Key idea', warn: 'Watch out', tip: 'Good to know' }[b.kind] || 'Note'}</b><p>${esc(b.text)}</p></div>`,
  think: b => `<div class="think">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}${b.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`,
  formula: b => `<div class="formula">${esc(b.text)}</div>${b.note ? `<p class="note" style="text-align:center">${esc(b.note)}</p>` : ''}`,
  widget: (b, i) => `<div class="wdg">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}${b.text ? `<p class="mute">${esc(b.text)}</p>` : ''}<div class="wbody" data-w="${esc(b.w)}" id="w${i}"></div></div>`
};
function moduleHTML(l) {
  const prev = C.lectures.find(x => x.n === l.n - 1), next = C.lectures.find(x => x.n === l.n + 1);
  const L = (window.LESSONS || {})[l.n] || [];
  const toc = L.filter(b => b.t === 'h' && b.id);
  return `
<section class="lhead"><div class="wrap">
  <span class="num" aria-hidden="true">${String(l.n).padStart(2, '0')}</span>
  <a class="crumb" href="#modules">Modules / Module ${l.n}</a>
  <h1 style="margin-top:8px">${esc(l.title)}</h1>
  ${toc.length ? `<nav class="toc scroll" aria-label="In this module">${toc.map(b => `<a href="#module-${l.n}" data-to="s-${esc(b.id)}">${esc(b.title)}</a>`).join('')}<a href="#module-${l.n}" data-to="s-check">Self-check</a></nav>` : ''}
</div></section>
<article class="band"><div class="wrap lesson">
  ${L.map((b, i) => (B[b.t] || (() => ''))(b, i)).join('')}
  <h2 class="sec" id="s-recap">In short</h2>
  <ol class="points">${l.points.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
</div></article>
<section class="band alt" id="s-check"><div class="wrap lgrid">
  <div>
    <h2>Check your understanding</h2>
    <p class="mute">Pick an answer, then say how sure you are before you see the solution. The result is a map that separates what you have mastered from what you only think you know.</p>
    <div class="cbox"><b>How confidence scoring works</b><p class="small" style="margin:6px 0 0">Sure: +3 if right, −6 if wrong. Think so: +2 or −2. Guessing: +1 or 0. Honest confidence scores best.</p></div>
    <p class="small mute" style="margin-top:18px">Original slides: <a href="${esc(l.file)}" target="_blank" rel="noopener">Module ${l.n} PDF</a>${(l.links || []).map(([t, u]) => ` · <a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</p>
  </div>
  <div class="quiz" id="quiz"></div>
</div></section>
<section class="band"><div class="wrap pnav">
  ${prev ? `<a class="btn" href="#module-${prev.n}">← Module ${prev.n}: ${esc(prev.title)}</a>` : '<span></span>'}
  ${next ? `<a class="btn rf" href="#module-${next.n}">Module ${next.n}: ${esc(next.title)} →</a>` : `<a class="btn rf" href="#scan">See my understanding scan →</a>`}
</div></section>`;
}

/* ---------- inline interactives ---------- */
const W = {
  spin(el) {
    el.innerHTML = `<div class="labgrid"><div class="screen" style="background:var(--mag)"><canvas id="spinx" style="aspect-ratio:1/0.86" role="img" aria-label="Protons precessing with net magnetisation and FID"></canvas></div>
      <div class="ctl"><label>Flip angle: <span class="v" id="sfa">90°</span><input type="range" id="sfar" min="10" max="180" step="5" value="90"></label>
      <label>Field strength B0: <span class="v" id="sb0">1.5 T · 63.9 MHz</span><input type="range" id="sb0r" min="0.2" max="7" step="0.1" value="1.5"></label>
      <label>Tissue <select id="stis">${Object.entries(TIS).map(([k, t]) => `<option value="${k}"${k === 'wm' ? ' selected' : ''}>${t.name}</option>`).join('')}</select></label>
      <button class="btn rf" id="srf" type="button">Send RF pulse</button><p class="small">Mz <b id="smz">1.00</b> · Mxy <b id="smxy">0.00</b></p>
      <p class="note">Before the pulse, individual spins precess out of phase and M points along B0. After a 90° pulse M lies in the XY plane and the coil picks up the FID; then T2 dephasing and T1 recovery bring it back.</p></div></div>`;
    const h = heroSpins($('#spinx', el), { mz: $('#smz', el), mxy: $('#smxy', el) });
    const upd = () => { h.st.alpha = +$('#sfar', el).value; $('#sfa', el).textContent = h.st.alpha + '°'; const b = +$('#sb0r', el).value; h.st.B0 = b; $('#sb0', el).textContent = `${b.toFixed(1)} T · ${(42.58 * b).toFixed(1)} MHz`; h.st.tis = $('#stis', el).value; };
    $$('input,select', el).forEach(x => x.addEventListener('input', upd));
    $('#srf', el).addEventListener('click', () => h.pulse());
    return () => h.stop();
  },
  energy(el) {
    el.innerHTML = `<div class="labgrid"><div class="levels" id="lv"></div>
      <div class="ctl"><label>Field strength B0: <span class="v" id="eb">1.5 T</span><input type="range" id="ebr" min="0" max="7" step="0.1" value="1.5"></label>
      <div class="big" id="ex"></div><p class="mute" style="margin:0">extra protons per million in the low-energy (parallel) state</p>
      <p class="note">ΔE = γħB0: the gap between the two states grows with B0, and so does the excess that makes the signal. Dots are exaggerated about 100,000 times so you can see the difference.</p></div></div>`;
    const draw = () => {
      const b = +$('#ebr', el).value, ex = 3.3 * b, N = 60, up = b ? Math.round(N / 2 + b * 2.6) : N / 2, down = N - up;
      $('#eb', el).textContent = `${b.toFixed(1)} T`; $('#ex', el).textContent = b ? ex.toFixed(1) : '0';
      const gap = 30 + b * 22;
      const row = (n, cls, arrow) => `<div class="lrow">${Array.from({ length: n }, () => `<i class="${cls}">${arrow}</i>`).join('')}</div>`;
      $('#lv', el).innerHTML = `<div class="lab2">High energy · anti-parallel <b>${down}</b></div>${row(down, 'hi', '↓')}<div class="gap" style="height:${gap}px"><span>ΔE</span></div>${row(up, 'lo', '↑')}<div class="lab2">Low energy · parallel <b>${up}</b></div><div class="b0">${b ? 'B0 ↑' : 'No field: random orientation, equal states'}</div>`;
    };
    $('#ebr', el).addEventListener('input', draw); draw();
  },
  magnets(el) {
    const M = [
      { n: 'Superconducting', f: '1.5–7 T in humans, up to 21 T in animals', v: [5, 5, 2, 1, 5], pts: ['Operates near absolute zero (4.2 K, −270 °C) using cryogens such as liquid helium and nitrogen, which are expensive.', 'No resistance in the wires: very strong currents make a high field without significant heat.', 'Higher field: better SNR, greater contrast and more detailed images.', 'But a larger fringe field.'] },
      { n: 'Permanent', f: 'Low field', v: [1.5, 1, 0, 5, 1], pts: ['Built from bricks of ferromagnetic material.', 'Can be built as open units: great for claustrophobic patients.', 'Smaller fringe field.', 'Cannot reach high field strengths, and is not easily switched off.'] },
      { n: 'Resistive electromagnet', f: '0.3 T or less', v: [1.5, 3, 5, 3, 4], pts: ['Coils of normal metal wire such as copper or aluminium.', 'Can be switched on and off.', 'Massive power consumption.', 'Low to middle field strength.'] }
    ], K = ['Field strength', 'Fringe field', 'Power use', 'Openness', 'Running cost'];
    let cur = 0;
    const draw = () => {
      const m = M[cur];
      el.innerHTML = `<div class="tabs">${M.map((x, i) => `<button class="tab" aria-selected="${i === cur}" data-m="${i}">${x.n}</button>`).join('')}</div>
      <div class="labgrid"><div><h3 style="margin-bottom:2px">${m.n}</h3><p class="mute" style="margin:0 0 10px">${m.f}</p><ul class="ticks dot">${m.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="bars">${K.map((k, i) => `<div><span>${k}</span><i style="width:${m.v[i] / 5 * 100}%;background:${i === 3 ? 'var(--ok)' : 'var(--mag)'}"></i><em></em></div>`).join('')}<p class="note">Bars are relative, for comparison only.</p></div></div>`;
      $$('[data-m]', el).forEach(b => b.addEventListener('click', () => { cur = +b.dataset.m; draw(); }));
    };
    draw();
  },
  gradient(el) {
    el.innerHTML = `<div class="ctl">
      <label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" id="gon" checked style="width:22px;height:22px;accent-color:var(--rf)"> Slice gradient on</label>
      <div class="gstrip" id="gs"></div>
      <div class="labgrid" style="gap:16px"><div class="ctl">
        <label>Gradient strength: <span class="v" id="gg"></span><input type="range" id="ggr" min="2" max="40" value="10"></label>
        <label>RF centre frequency (offset): <span class="v" id="gc"></span><input type="range" id="gcr" min="-150" max="150" value="0"></label>
        <label>RF bandwidth: <span class="v" id="gb"></span><input type="range" id="gbr" min="5" max="60" value="20"></label></div>
        <div class="ctl"><div class="verdict" id="gv"></div><p class="note">Position along the magnet × gradient = frequency offset (42.58 kHz per mT/m per metre). Only protons whose frequency falls inside the RF bandwidth are excited. Slice thickness = bandwidth ÷ (γ × gradient): stronger gradient or narrower bandwidth gives a thinner slice.</p></div></div></div>`;
    const draw = () => {
      const on = $('#gon', el).checked, G = +$('#ggr', el).value, c = +$('#gcr', el).value, bw = +$('#gbr', el).value;
      $('#gg', el).textContent = `${G} mT/m`; $('#gc', el).textContent = `${c > 0 ? '+' : ''}${c} kHz`; $('#gb', el).textContent = `${bw} kHz`;
      const pos = Array.from({ length: 11 }, (_, i) => (i - 5) * 2);
      let n = 0;
      $('#gs', el).innerHTML = pos.map(cm => {
        const f = on ? 42.58 * G * cm / 100 : 0, hit = Math.abs(f - c) <= bw / 2; if (hit) n++;
        return `<div class="gcell${hit ? ' on' : ''}"><b>${(63.87 + f / 1000).toFixed(3)}</b><small>MHz</small><span>${cm > 0 ? '+' : ''}${cm} cm</span></div>`;
      }).join('');
      const th = bw / (42.58 * G) * 100;
      $('#gv', el).textContent = !on ? (n ? 'Every position excited: no slice' : 'Nothing excited') : n ? `Slice ≈ ${th.toFixed(1)} cm thick` : 'RF misses the body: nothing excited';
    };
    $$('input', el).forEach(x => x.addEventListener('input', draw)); draw();
  },
  field(el) {
    el.innerHTML = `<div class="labgrid"><div class="ctl">
      <label>Field strength: <span class="v" id="fb"></span><input type="range" id="fbr" min="0.5" max="7" step="0.5" value="3"></label>
      <div class="presets"><button class="btn" data-b="1.5">1.5 T</button><button class="btn" data-b="3">3 T</button><button class="btn" data-b="7">7 T</button></div>
      <div class="cards" id="fc" style="grid-template-columns:repeat(2,minmax(0,1fr))"></div></div>
      <div class="ctl"><div class="bars" id="fbars"></div><p class="note">SNR rises roughly in proportion to B0; SAR roughly with B0². Chemical shift = 3.5 ppm of the Larmor frequency.</p></div></div>`;
    const draw = () => {
      const b = +$('#fbr', el).value, r = b / 1.5;
      $('#fb', el).textContent = `${b} T`;
      $('#fc', el).innerHTML = [['Larmor', `${(42.58 * b).toFixed(1)} MHz`], ['Fat–water shift', `${Math.round(149 * b)} Hz`], ['SNR', `${r.toFixed(1)}×`], ['SAR', `${(r * r).toFixed(1)}×`]].map(([a, v]) => `<div class="card"><span class="tg">${a}</span><b style="font-size:24px">${v}</b></div>`).join('');
      const bar = (k, v, mx, col) => `<div><span>${k}</span><i style="width:${Math.min(100, v / mx * 100)}%;background:${col}"></i><em>${v.toFixed(1)}×</em></div>`;
      $('#fbars', el).innerHTML = bar('SNR', r, 4.7, 'var(--ok)') + bar('SAR', r * r, 21.8, 'var(--bad)') + bar('Chemical shift', r, 4.7, 'var(--warn)') + bar('Susceptibility', r, 4.7, 'var(--warn)') + `<div><span>T1</span><i style="width:${Math.min(100, 30 + b * 10)}%;background:var(--mag)"></i><em>longer</em></div>`;
    };
    $('#fbr', el).addEventListener('input', draw);
    $$('[data-b]', el).forEach(x => x.addEventListener('click', () => { $('#fbr', el).value = x.dataset.b; draw(); }));
    draw();
  },
  seq(el) {
    const S = {
      SE: { n: 'Spin echo', rf: [[60, 90], [260, 180]], echo: [460], te: [60, 460], tr: [60, 900], next: 900, pros: ['Good image quality with high SNR', 'Easy to understand contrast', 'Fewer artefacts', 'T2 is sensitive to pathology'], cons: ['Long scan time', 'Long TR, so not suited to 3D', 'Higher SAR than gradient echo'] },
      FSE: { n: 'Fast (turbo) spin echo', rf: [[60, 90], [160, 180], [300, 180], [440, 180], [580, 180]], echo: [230, 370, 510, 650], te: [60, 370], tr: [60, 900], next: 900, pros: ['Scan time divided by ETL', 'Higher resolution or more NEX for SNR', 'Replaced SE in CNS, pelvis and MSK'], cons: ['Fat stays bright on T2', 'Blurring with long ETL', 'More flow and motion effects', 'Very loud'] },
      IR: { n: 'Inversion recovery', rf: [[60, 180], [360, 90], [520, 180]], echo: [680], te: [360, 680], ti: [60, 360], tr: [60, 940], next: 940, pros: ['Good SNR (long TR)', 'Strong T1 contrast and good enhancement', 'Nulls any tissue by choosing TI: STIR, FLAIR'], cons: ['Longer scan time unless combined with FSE'] },
      GRE: { n: 'Gradient echo', rf: [[60, 'α']], echo: [300], te: [60, 300], tr: [60, 520], next: 520, grad: true, pros: ['Shorter TR and TE: faster', 'Low flip angle deposits less energy', 'More slices per TR; 3D compatible'], cons: ['Hard to get good T2', 'Field inhomogeneity causes signal loss, worse at longer TE', 'Susceptibility and fat–water dephasing'] }
    };
    let cur = 'SE';
    const draw = () => {
      const s = S[cur], y = 95;
      const pulse = ([x, a]) => { const hgt = a === 180 ? 62 : a === 90 ? 44 : 30; return `<rect x="${x - 9}" y="${y - hgt}" width="18" height="${hgt}" rx="3" fill="var(--rf)"/><text x="${x}" y="${y - hgt - 6}" text-anchor="middle">${a === 'α' ? 'α' : a + '°'}</text>`; };
      const echo = x => { let d = `M${x - 40} ${y}`; for (let i = -40; i <= 40; i += 2) { const t = i / 6; d += ` L${x + i} ${y - 34 * (t ? Math.sin(t) / t : 1) * Math.exp(-Math.abs(i) / 30)}`; } return `<path d="${d}" fill="none" stroke="var(--mag)" stroke-width="2.5"/>`; };
      const span = ([a, b], yy, lab) => `<line x1="${a}" x2="${b}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-width="1.5" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${(a + b) / 2}" y="${yy - 6}" text-anchor="middle">${lab}</text>`;
      const grad = s.grad ? `<text x="8" y="178">Gread</text><path d="M60 168 H140 V188 H220 V148 H380 V168 H${s.next}" fill="none" stroke="var(--ok)" stroke-width="2.5"/>` : '';
      el.innerHTML = `<div class="tabs">${Object.entries(S).map(([k, v]) => `<button class="tab" data-s="${k}" aria-selected="${k === cur}">${v.n}</button>`).join('')}</div>
      <div class="seqbox"><svg viewBox="0 0 1000 ${s.grad ? 230 : 200}" role="img" aria-label="${esc(s.n)} timing diagram"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
        <text x="8" y="${y - 4}">RF</text><line x1="40" x2="990" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".35"/>
        ${s.rf.map(pulse).join('')}${pulse([s.next, s.rf[0][1]])}${s.echo.map(echo).join('')}
        ${span(s.te, 130, 'TE')}${s.ti ? span(s.ti, 22, 'TI') : ''}${span(s.tr, s.grad ? 212 : 160, 'TR')}${grad}</svg></div>
      <div class="labgrid"><div><h3>Strengths</h3><ul class="ticks">${s.pros.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div><div><h3>Weaknesses</h3><ul class="ticks x">${s.cons.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></div>`;
      $$('[data-s]', el).forEach(b => b.addEventListener('click', () => { cur = b.dataset.s; draw(); }));
    };
    draw();
  },
  screen(el) {
    const Q = [
      ['pm', 'Cardiac pacemaker or ICD', 'stop', 'Traditionally an absolute contraindication: all three fields affect function (heating, reprogramming, movement, pacing). Only MR-conditional systems, under specific guidelines.'],
      ['clip', 'Previous neurosurgery / aneurysm clip', 'check', 'Modern titanium or Elgiloy clips are considered safe; old martensitic steel clips are highly ferrous. Get the operation notes and clip serial number; the radiologist consents the patient.'],
      ['eye', 'Metal foreign body in the eye (e.g. metalworker)', 'check', 'May lie near vessels or nerves. If in doubt, X-ray the orbits first.'],
      ['impl', 'Other implants or metal in the body', 'check', 'Check approved lists (mrisafety.com). Cochlear implants, neurostimulators and shunts need specific clearance; most valves, stents and orthopaedic implants are fine at 1.5 T.'],
      ['preg', 'Pregnant', 'check', 'Prudent approach: avoid in the 1st trimester where possible; otherwise risk versus benefit.'],
      ['patch', 'Drug patch with foil backing', 'fix', 'Remove it: foil can heat and burn.'],
      ['heart', 'Previous heart surgery', 'info', 'Sternal wires and valves are usually safe; confirm the device.'],
      ['dm', 'Diabetic or epileptic', 'info', 'Plan timing, monitoring and medication.'],
      ['asth', 'Asthmatic or allergies', 'info', 'Caution if contrast is planned.'],
      ['gfr', 'Contrast planned and GFR below 30', 'stop', 'Gadolinium is contraindicated with GFR < 30.'],
      ['tat', 'Tattoos or permanent eyeliner', 'info', 'Iron-oxide pigments can heat; warn the patient and use a cold compress if needed.'],
      ['cl', 'Claustrophobia', 'info', 'Explain, allow a relative, prism glasses, music, good communication.']
    ];
    const lvl = { stop: ['Do not scan yet', 'var(--bad)'], check: ['Check before scanning', 'var(--warn)'], fix: ['Fix, then scan', 'var(--warn)'], info: ['Note for the scan', 'var(--mag)'] };
    el.innerHTML = `<div class="labgrid"><div class="ctl"><div class="screenq">${Q.map(([k, t]) => `<label><input type="checkbox" data-k="${k}"> ${esc(t)}</label>`).join('')}</div></div><div class="ctl"><div class="verdict" id="sv"></div><div id="sl"></div>
      <p class="note">Always also: remove watch, jewellery (except gold wedding rings), hearing aids, glasses, dentures, prostheses and clothes with metal; gown with no pockets or metal; screen everyone entering the room; check suspicious items with a small bar magnet.</p></div></div>`;
    const draw = () => {
      const on = $$('[data-k]', el).filter(c => c.checked).map(c => Q.find(q => q[0] === c.dataset.k));
      const worst = on.some(q => q[2] === 'stop') ? 'stop' : on.some(q => q[2] === 'check' || q[2] === 'fix') ? 'check' : 'ok';
      const v = $('#sv', el); v.textContent = { stop: 'Stop: contraindication to resolve', check: 'Checks needed before scanning', ok: on.length ? 'Cleared, with notes' : 'Tick what applies to the patient' }[worst];
      v.style.background = { stop: 'var(--bad)', check: 'var(--warn)', ok: 'var(--ok)' }[worst];
      $('#sl', el).innerHTML = on.map(q => `<div class="fb" style="border-color:${lvl[q[2]][1]};margin-top:8px"><h4>${esc(q[1])} · ${lvl[q[2]][0]}</h4><p>${esc(q[3])}</p></div>`).join('');
    };
    $$('[data-k]', el).forEach(c => c.addEventListener('change', draw)); draw();
  }
};
let wCleanups = [];
function mountWidgets(l) {
  $$('.wbody').forEach(el => {
    const k = el.dataset.w; let c = null;
    if (W[k]) c = W[k](el);
    else if (LABS[k]) c = LABS[k](el);
    else if (k === 'protocol') protoMount(el, P.filter(p => p.lec === l.n));
    else if (k === 'finder') finderMount(el, l.catalog);
    if (typeof c === 'function') wCleanups.push(c);
  });
}

/* ============ My understanding scan ============ */
function scanHTML() {
  const all = load(); let M = 0, X = 0, Lc = 0, G = 0, done = 0;
  C.lectures.forEach(l => { const r = all[l.n]; if (r && r.cats) { done++; r.cats.forEach(c => { if (c === 'm') M++; else if (c === 'x') X++; else if (c === 'l') Lc++; else G++; }); } });
  return `<section class="band scanbg"><div class="wrap">
    <div class="head"><div><h2>My understanding scan</h2><p class="mute" style="max-width:44em">Each slice is a module. The more you master, the brighter and sharper the slice. Misconceptions show up as red artefacts to clear. A dark slice has not been scanned yet.</p></div>
      <div style="color:#9fd6dc;font:500 14px ui-monospace,monospace">SERIES: ${esc(C.title)} · ${done}/${C.lectures.length} slices</div></div>
    <div class="slices">${C.lectures.map(l => { const m = mastery(l.n); return `<a class="slice" href="#module-${l.n}"><canvas data-n="${l.n}" aria-label="Module ${l.n} slice"></canvas><div class="lb"><span>SL ${l.n}</span><span>${m ? m.pct + '%' : '—'}</span></div><div class="tt">${esc(l.short)}</div></a>`; }).join('')}</div>
    <div class="legend"><span><i style="background:#0f8a5f"></i>Mastery ${M}</span><span><i style="background:#b5560b"></i>Fragile ${Lc}</span><span><i style="background:#c4223f"></i>Misconception ${X}</span><span><i style="background:#5d6587"></i>Known gap ${G}</span></div>
    <div class="cta" style="margin-top:22px"><button class="btn ghost" id="reset">Clear all results</button><span id="rconf"></span></div>
    <p class="mute small" style="margin-top:12px">Results are stored in this browser only and are not sent anywhere.</p>
  </div></section>`;
}
function drawSlices() {
  $$('.slice canvas').forEach(cv => {
    const m = mastery(+cv.dataset.n), { w, h } = sizeCanvas(cv), ctx = cv.getContext('2d');
    const k = m ? .15 + .85 * m.pct / 100 : .06, S = {}; for (const t in T1S) S[t] = T1S[t] * k;
    const geo = drawPhantom(ctx, w, h, S);
    const noise = m ? (1 - m.pct / 100) * .5 + .05 : .3;
    for (let i = 0; i < w * h / 60; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * noise})`; ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
    if (m && m.mis) for (let i = 0; i < m.mis; i++) {
      const a = i * 2.4 + +cv.dataset.n, r = geo.R * .45;
      ctx.fillStyle = 'rgba(224,122,95,.9)'; ell(ctx, geo.cx + Math.cos(a) * r * .8, geo.cy + Math.sin(a) * r, geo.R * .09, geo.R * .07); ctx.fill();
    }
  });
}

/* ============ Routing ============ */
const view = $('#view');
function route() {
  let hsh = (location.hash || '#home').slice(1);
  const legacy = hsh.match(/^(?:lecture|topic)-(\d+)$/); if (legacy) hsh = 'module-' + legacy[1];
  if (hsh === 'topics') hsh = 'modules';
  if (hero) { hero.stop(); hero = null; }
  if (labCleanup) { labCleanup(); labCleanup = null; }
  wCleanups.forEach(f => { try { f(); } catch (e) {} }); wCleanups = [];
  $$('.top nav a').forEach(a => a.removeAttribute('aria-current'));
  const tm = hsh.match(/^module-(\d+)$/);
  if (tm) {
    const l = C.lectures.find(x => x.n === +tm[1]); if (!l) { location.hash = '#modules'; return; }
    view.innerHTML = moduleHTML(l); scrollTo(0, 0);
    quizMount($('#quiz'), l);
    mountWidgets(l);
    $$('.toc a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.dataset.to); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }));
    $('.top nav a[href="#modules"]').setAttribute('aria-current', 'page');
    document.title = `Module ${l.n}: ${l.title} · ${C.title}`;
    return;
  }
  const pm = hsh.match(/^pulse(?:-(\w+))?$/);
  if (pm) {
    const tab = TABS.some(t => t[0] === pm[1]) ? pm[1] : 'research';
    view.innerHTML = pulseHTML(tab); scrollTo(0, 0); mountPulse(tab);
    $('.top nav a[href="#pulse"]').setAttribute('aria-current', 'page');
    document.title = `MRI Pulse · ${C.title}`;
    return;
  }
  if (hsh === 'scan') {
    view.innerHTML = scanHTML(); scrollTo(0, 0);
    requestAnimationFrame(drawSlices);
    $('#reset').addEventListener('click', () => {
      $('#rconf').innerHTML = `<button class="btn rf" id="ryes">Yes, clear my results</button>`;
      $('#ryes').addEventListener('click', () => { save({}); route(); });
    });
    $('.top nav a[href="#scan"]').setAttribute('aria-current', 'page');
    document.title = `My understanding scan · ${C.title}`;
    return;
  }
  view.innerHTML = homeHTML(); mountHome(); document.title = C.title;
  const lab = hsh.match(/^lab-(\w+)$/);
  if (lab) openLab(lab[1]);
  const target = lab ? $('#lab') : $('#' + hsh);
  if (target && hsh !== 'home') requestAnimationFrame(() => target.scrollIntoView());
  else scrollTo(0, 0);
}
addEventListener('hashchange', route);
$('#foot').innerHTML = `<p style="margin:0 0 4px"><b>${esc(C.title)}</b> · ${esc(C.instructor)}, ${esc(C.role)}</p>
<p style="margin:0;opacity:.85">Content is built on the course slides. Protocols are summarised from <a href="https://mrimaster.com" target="_blank" rel="noopener">mrimaster.com</a>. Physical values in the simulations are approximate, for teaching.</p>`;
route();
}
