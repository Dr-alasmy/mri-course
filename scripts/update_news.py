#!/usr/bin/env python3
"""Refresh data/news.json for the MRI Pulse page.

Run daily by .github/workflows/news.yml. Standard library only.
Sources: PubMed (research), arXiv (technical advances), Google News RSS
(news and incidents), openFDA MAUDE (reported MRI device events).
Every source is optional: if one fails, the last good items are kept.
"""
import json, re, sys, time, html, datetime as dt
import urllib.request, urllib.parse
import xml.etree.ElementTree as ET

OUT = "data/news.json"
UA = {"User-Agent": "mri-course-news/1.0 (educational site)"}
TODAY = dt.date.today()

def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read()
        except Exception as e:
            print("fetch failed", url[:90], e, file=sys.stderr); time.sleep(3 * (i + 1))
    raise RuntimeError("fetch failed: " + url)

TAGS = [
    ("AI", r"deep learning|machine learning|artificial intelligence|neural network|\bAI\b|transformer|foundation model|diffusion model"),
    ("Fast imaging", r"accelerat|compressed sensing|undersampl|fast imaging|reconstruction|parallel imaging"),
    ("Ultra-high field", r"\b7 ?T\b|\b9\.4 ?T\b|\b11\.7 ?T\b|ultra-high field|ultrahigh field"),
    ("Low field", r"low-field|low field|0\.55 ?T|portable MRI|\b64 ?mT\b|point-of-care"),
    ("Neuro", r"brain|neuro|stroke|dementia|alzheimer|multiple sclerosis|spinal cord|glioma|epilep"),
    ("Diffusion", r"diffusion|DWI|DTI|tractograph"),
    ("Cardiac", r"cardiac|heart|myocard"),
    ("Body", r"liver|prostate|kidney|abdom|pelvi|breast|pancrea"),
    ("MSK", r"knee|shoulder|cartilage|musculoskeletal|hip|ankle|bone marrow"),
    ("Quantitative", r"quantitative|mapping|fingerprint|relaxometr|T1 map|T2 map|QSM|susceptibility"),
    ("Spectroscopy", r"spectroscop|\bMRS\b|CEST|metabolic"),
    ("Safety", r"safety|implant|SAR|heating|gadolinium|contrast agent|burn|projectile|pacemaker"),
]
def tags(text):
    return [n for n, rx in TAGS if re.search(rx, text, re.I)][:3]

def clean(s):
    s = html.unescape(re.sub(r"<[^>]+>", "", s or ""))
    return re.sub(r"\s+", " ", s).strip()

# ---------- PubMed: newest MRI research ----------
MON = {m: i + 1 for i, m in enumerate("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split())}
def pdate(r):
    """Online (epub) date when there is one, else print date; never in the future."""
    for k in ("epubdate", "pubdate"):
        p = (r.get(k) or "").split()
        try:
            y = int(p[0]); m = MON.get(p[1][:3], 1) if len(p) > 1 else 1; d = int(p[2]) if len(p) > 2 and p[2].isdigit() else 1
            x = dt.date(y, m, d)
            return min(x, TODAY).isoformat()
        except Exception:
            continue
    return ""
def pubmed():
    q = ('("magnetic resonance imaging"[Title/Abstract] OR MRI[Title]) AND hasabstract '
         'AND ("last 30 days"[dp]) AND (journal article[pt]) NOT (case reports[pt])')
    base = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
    es = json.loads(get(base + "esearch.fcgi?" + urllib.parse.urlencode(
        {"db": "pubmed", "term": q, "retmax": 400, "sort": "pub_date", "retmode": "json"})))["esearchresult"]
    total, ids = int(es.get("count", 0)), es["idlist"]
    items, allt = [], []
    for k in range(0, len(ids), 200):
        time.sleep(0.5)
        js = json.loads(get(base + "esummary.fcgi?" + urllib.parse.urlencode(
            {"db": "pubmed", "id": ",".join(ids[k:k + 200]), "retmode": "json"})))["result"]
        for i in ids[k:k + 200]:
            r = js.get(i)
            if not r: continue
            t = clean(r.get("title", "")).rstrip(".")
            allt.append(t)
            doi = next((a["value"] for a in r.get("articleids", []) if a.get("idtype") == "doi"), "")
            items.append({"title": t, "source": r.get("fulljournalname") or r.get("source", ""),
                          "date": pdate(r),
                          "url": f"https://pubmed.ncbi.nlm.nih.gov/{i}/", "doi": doi,
                          "authors": ", ".join(a["name"] for a in r.get("authors", [])[:3]) + (" et al." if len(r.get("authors", [])) > 3 else ""),
                          "tags": tags(t)})
    # prefer well-known MR journals first, then the rest
    core = re.compile(r"Magnetic Resonance in Medicine|Journal of Magnetic Resonance Imaging|Radiology|NeuroImage|Magnetic Resonance Imaging|NMR in Biomedicine|Investigative Radiology|European Radiology|American Journal of Neuroradiology|Magnetic Resonance in Medical Sciences|MAGMA", re.I)
    items.sort(key=lambda x: x["date"], reverse=True)
    items.sort(key=lambda x: not core.search(x["source"]))
    items = [x for x in items if x["tags"]][:60] or items[:60]
    items.sort(key=lambda x: x["date"], reverse=True)
    counts = {}
    for t in allt:
        for n in tags(t): counts[n] = counts.get(n, 0) + 1
    trends = sorted(counts.items(), key=lambda kv: -kv[1])
    return items, trends, total or len(ids)

# ---------- arXiv: technical advances ----------
def arxiv():
    q = 'all:MRI AND (cat:eess.IV OR cat:physics.med-ph OR cat:cs.CV)'
    x = get("http://export.arxiv.org/api/query?" + urllib.parse.urlencode(
        {"search_query": q, "sortBy": "submittedDate", "sortOrder": "descending", "max_results": 40}))
    ns = {"a": "http://www.w3.org/2005/Atom"}
    out = []
    for e in ET.fromstring(x).findall("a:entry", ns):
        t = clean(e.findtext("a:title", "", ns))
        s = clean(e.findtext("a:summary", "", ns))
        au = [clean(a.findtext("a:name", "", ns)) for a in e.findall("a:author", ns)]
        out.append({"title": t, "source": "arXiv preprint", "date": e.findtext("a:published", "", ns)[:10],
                    "url": e.findtext("a:id", "", ns).replace("http://", "https://"),
                    "summary": s[:320] + ("…" if len(s) > 320 else ""),
                    "authors": ", ".join(au[:3]) + (" et al." if len(au) > 3 else ""),
                    "tags": tags(t + " " + s)})
    return out

# ---------- Google News RSS ----------
# Most "MRI" headlines are athletes getting a scan: drop those.
SPORT = re.compile(r"\b(ankle|knee|elbow|toe|hamstring|groin|calf|ACL|wrist|oblique|NFL|NBA|MLB|NHL|coach|quarterback|QB|season|game|match|playoff|undergo(es)?|scheduled|set for|results|week-to-week|day-to-day|sidelined|star|striker|pitcher|Commanders|Chiefs|Rams|Vikings|Eagles|Lakers|Yankees|Bears|Packers|Cowboys)\b|MRI on|to have (an )?MRI|after (an )?MRI|awaiting MRI|gets MRI|get an MRI|for MRI", re.I)
def gnews(query, must=r"\bMRI\b|magnetic resonance", days=60, n=24, also=None):
    x = get("https://news.google.com/rss/search?" + urllib.parse.urlencode(
        {"q": query + f" when:{days}d", "hl": "en-US", "gl": "US", "ceid": "US:en"}))
    out, seen = [], set()
    for it in ET.fromstring(x).iter("item"):
        t = clean(it.findtext("title", ""))
        src = clean(it.findtext("source", ""))
        if src and t.endswith(" - " + src): t = t[: -len(src) - 3]
        if not re.search(must, t, re.I): continue
        if also and not re.search(also, t, re.I): continue
        if SPORT.search(t): continue
        key = re.sub(r"\W+", "", t.lower())[:60]
        if key in seen: continue
        seen.add(key)
        try: d = dt.datetime.strptime(it.findtext("pubDate", "")[:25].strip(), "%a, %d %b %Y %H:%M:%S").date().isoformat()
        except Exception: d = ""
        out.append({"title": t, "source": src, "date": d, "url": it.findtext("link", ""), "tags": tags(t)})
    out.sort(key=lambda x: x["date"], reverse=True)
    return out[:n]

# ---------- openFDA MAUDE: reported MRI device events ----------
def maude():
    since = (TODAY - dt.timedelta(days=180)).strftime("%Y%m%d")
    q = f'device.device_report_product_code:(LNH OR MOS) AND date_received:[{since} TO {TODAY:%Y%m%d}]'
    js = json.loads(get("https://api.fda.gov/device/event.json?" + urllib.parse.urlencode(
        {"search": q, "sort": "date_received:desc", "limit": 40})))
    out = []
    for r in js.get("results", []):
        txt = " ".join(clean(m.get("text", "")) for m in r.get("mdr_text", []) if m.get("text_type_code", "").startswith("Description"))
        if not txt: continue
        dev = (r.get("device") or [{}])[0]
        d = r.get("date_received", "")
        kind = r.get("event_type", "") or "Report"
        low = txt.lower()
        cat = ("Burn / heating" if re.search(r"burn|heat|hot|thermal", low) else
               "Projectile" if re.search(r"projectile|pulled|attracted|flew|missile", low) else
               "Hearing / noise" if re.search(r"hearing|noise|tinnitus|ear", low) else
               "Implant" if re.search(r"implant|pacemaker|stimulator|pump", low) else
               "Quench / cryogen" if re.search(r"quench|helium|cryogen", low) else "Other")
        out.append({"title": f"{cat}: {txt[:150].rstrip()}…", "source": f"FDA MAUDE · {dev.get('manufacturer_d_name', '').title()}".rstrip(" ·"),
                    "date": f"{d[:4]}-{d[4:6]}-{d[6:8]}" if len(d) == 8 else "", "cat": cat, "kind": kind.title(),
                    "url": f"https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfmaude/detail.cfm?mdrfoi__id={r.get('mdr_report_key', '')}"})
    return out[:30]

def main():
    try: old = json.load(open(OUT))
    except Exception: old = {}
    new = dict(old)
    def run(key, fn):
        try:
            v = fn()
            if v is not None: new[key] = v
            print(key, "ok", len(v) if isinstance(v, list) else "")
        except Exception as e:
            print(key, "FAILED, keeping old:", e, file=sys.stderr)
    try:
        r, tr, n = pubmed(); new["research"], new["trends"], new["research_total"] = r, tr, n; print("research ok", len(r))
    except Exception as e: print("research FAILED:", e, file=sys.stderr)
    run("advances", arxiv)
    run("news", lambda: gnews('MRI (scanner OR "new technology" OR breakthrough OR research OR approved OR FDA)'))
    run("incidents", lambda: gnews('("MRI machine" OR "MRI scanner" OR "MRI room" OR "MRI safety") (accident OR killed OR incident OR death OR "metal" OR burn OR pulled OR lawsuit)', days=365, n=20,
        must=r"MRI (machine|scanner|room|suite|unit|magnet|safety)|magnet",
        also=r"accident|injur|kill|death|died|dies|incident|burn|metal|projectile|pulled|lawsuit|sue|fire|quench|oxygen|tank|gun|chair|safety"))
    run("safety", maude)
    new["updated"] = dt.datetime.utcnow().strftime("%Y-%m-%dT%H:%MZ")
    json.dump(new, open(OUT, "w"), ensure_ascii=False, indent=0)

if __name__ == "__main__":
    main()
