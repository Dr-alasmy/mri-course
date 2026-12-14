/* Designed lesson pages, one per module. Built from the course slides.
   Block types:
   intro {text}                       lead paragraph
   h {id, title, text}                section heading with paragraph(s) (text may be an array)
   steps {title, items:[[head, body]]} numbered flow
   cards {title, items:[[tag, head, body]]} card grid
   compare {title, head:[...], rows:[[...]]} comparison table
   callout {kind: key|warn|tip, text}
   think {title, items:[[question, answer]]} click to reveal
   widget {w, title, text}            inline interactive
   formula {text, note}
*/
window.LESSONS = {
  1: [
    { t: "intro", text: "Magnetic resonance imaging turns the hydrogen nuclei in your body into tiny radio transmitters. This module explains what makes MRI different, how a scan works from start to finish, and what the main image types show." },
    { t: "think", title: "Start by thinking", items: [
      ["What do you already know about MRI?", "MRI uses a strong magnetic field and radio waves to make images of hydrogen nuclei, mostly in water and fat. It shows soft tissue in great detail."],
      ["What makes it different from X-ray, CT and nuclear medicine?", "No ionising radiation. X-ray and CT image how tissue attenuates X-rays; nuclear medicine images an injected radioactive tracer. MRI images the magnetic behaviour of the tissue's own nuclei, which gives far better soft-tissue contrast."]
    ] },
    { t: "h", id: "hydrogen", title: "Why hydrogen?", text: ["The body is mostly water and fat, and both are full of hydrogen. A hydrogen nucleus is a single proton. It spins and carries a charge, so it behaves like a tiny bar magnet with a north and south pole.", "On its own each proton points in a random direction, so the body has no overall magnetisation. That changes inside the scanner."] },
    { t: "widget", w: "energy", title: "Protons in a magnetic field", text: "Raise B0 and watch the populations. Spins take two states: parallel to B0 (low energy) or anti-parallel (high energy). Only a tiny excess sits in the low-energy state, and that excess is the whole MRI signal." },
    { t: "callout", kind: "key", text: "If the temperature were 0 K, every spin would occupy the lower energy state. At body temperature the excess is only a few protons per million, which is why MRI needs strong magnets." },
    { t: "h", id: "parts", title: "Main components of an MRI scanner" },
    { t: "cards", items: [
      ["B0", "Static magnetic field coils", "Create the strong, constant main field B0 that aligns the protons."],
      ["x y z", "Gradient coils", "Add small, switchable field slopes so each position has its own frequency: spatial encoding."],
      ["Shim", "Magnetic shim coils", "Fine-tune B0 so it is as uniform as possible over the imaged region."],
      ["RF", "Radiofrequency coil", "Transmits the RF pulse and receives the signal sent back by the protons."],
      ["CPU", "Subsystem control computer", "Runs the pulse sequence: times every RF pulse, gradient and readout."],
      ["Data", "Data transfer and storage", "Stores raw k-space data and reconstructs the images."],
      ["ECG", "Physiological monitoring and display", "Tracks the patient's ECG, breathing and wellbeing during the scan."]
    ] },
    { t: "h", id: "how", title: "How does MRI work?" },
    { t: "steps", items: [
      ["Put the subject in a big magnetic field", "B0 magnetises the hydrogen nuclei in water (H₂O). A small net magnetisation forms along the field."],
      ["Transmit radio waves into the subject", "An RF pulse at the Larmor frequency perturbs (tips) the magnetisation of the water."],
      ["Turn off the radio wave transmitter", "The tipped magnetisation keeps precessing and starts to relax."],
      ["Receive the radio waves re-transmitted by the H nuclei", "Extra time-varying gradient fields during readout make the signal depend on position (spatial encoding). The signal is also sensitive to fields made inside the body by the tissue itself, which is what changes the image."],
      ["Store the measured radio wave data vs time", "Then go back to step 2 and repeat, many times, to collect enough data."],
      ["Reconstruct", "Process the raw k-space data with the Fourier transform to make the image."]
    ] },
    { t: "widget", w: "spin", title: "Try steps 1 to 4", text: "Send an RF pulse and watch the net magnetisation M tip, precess and relax, and the received FID signal decay." },
    { t: "h", id: "factors", title: "Many factors contribute to the MR image" },
    { t: "cards", items: [
      ["1", "Quantum properties of nuclear spins", "Which nucleus, its gyromagnetic ratio and spin states."],
      ["2", "RF excitation properties", "Frequency, strength and duration of the RF pulse: the flip angle."],
      ["3", "Tissue relaxation properties", "T1 and T2 of each tissue, which create contrast."],
      ["4", "Field strength and gradients", "B0 sets frequency and signal; gradients set position."],
      ["5", "Timing", "When RF pulses, gradients and signal detection happen: TR, TE, TI."]
    ] },
    { t: "h", id: "images", title: "Image types you will meet" },
    { t: "compare", head: ["Image", "Designed to", "Key facts"], rows: [
      ["T1-weighted", "Contrast grey matter, white matter and CSF", "~1 mm³ resolution; whole head in 5–10 min; often an average of 4 acquisitions to reduce noise"],
      ["T2-weighted", "Show water-rich pathology", "Often better than T1 for tumours and infarcts; radiologists read both"],
      ["Post-contrast T1", "Show enhancing lesions", "Gd-DTPA makes T1 brighter where it accumulates"],
      ["Diffusion (DWI)", "Show restricted water motion", "Key for acute stroke and neurodegeneration"],
      ["Tractography", "Map white-matter connections", "Follows the principal direction of diffusion"],
      ["Spectroscopy (MRS)", "Measure tissue metabolites", "Chemistry rather than anatomy"]
    ] },
    { t: "widget", w: "weight", title: "See T1 versus T2 on a model brain", text: "Use the T1 and T2 presets and compare how grey matter, white matter and CSF change." },
    { t: "h", id: "contrast-agents", title: "MRI contrast agents", text: "Chemicals injected into the blood that alter the MRI signal by changing the magnetic environment of nearby hydrogen nuclei. Developed from the late 1980s, they increase the contrast of a target tissue." },
    { t: "cards", items: [
      ["Gd", "Gd-DTPA (Magnevist)", "The most commonly used agent."],
      ["T1 ↑", "Brighter on T1", "Shortens T1 where it accumulates, e.g. an enhancing tumour on T1 post-contrast."],
      ["T2 ↓", "Darker on T2 and T2*", "Also shortens T2, so signal drops on T2 and T2* images."],
      ["1:100,000", "Allergic reaction", "About 1 person in 100,000 reacts."]
    ] },
    { t: "h", id: "quality", title: "Image quality: noise, resolution and motion", text: ["A single acquisition is somewhat noisy, so several are often averaged. Higher spatial resolution is possible at the cost of scan time, and lets you follow the cortex and measure its thickness against age, disease or genes.", "MRI can be 2D or 3D. Images are 3D but screens are 2D, so we view three slices from a volume or render it in 3D."] },
    { t: "callout", kind: "warn", text: "Bad images: if the subject moves during acquisition you get ghosting and ringing artefacts. They might be acceptable for some clinical purposes but are of little use for quantitative research. See module 10." },
    { t: "h", id: "advanced", title: "Advanced MRI techniques" },
    { t: "cards", items: [
      ["DWI", "Diffusion", "Images random thermal (Brownian) motion of water. Restricted diffusion lights up early in acute stroke, and diffusion changes appear in neurodegenerative diseases."],
      ["DTI", "Tractography", "Measures connectivity between brain regions from the principal diffusion direction. Colour code: red left–right, green anterior–posterior, blue superior–inferior. Crossing fibres are a challenge."],
      ["MRS", "Spectroscopy", "Measures chemical metabolites in a voxel instead of an image."]
    ] }
  ],

  2: [
    { t: "intro", text: "Inside the gantry sit three kinds of hardware that make the image: a magnet for B0, gradient coils for position and RF coils for the signal. This module looks at each, starting with why MRI is worth the effort." },
    { t: "h", id: "advantages", title: "MRI advantages" },
    { t: "cards", items: [
      ["Contrast", "Superior tissue contrast", "Better than CT and radiography. CT contrast comes from X-ray attenuation; MRI uses properties of tissue nuclei, mainly hydrogen, which is more sensitive."],
      ["Safe", "No ionising radiation", "No radiation hazards, so in general MRI is considered a safe scan (see module 9 for the real risks)."]
    ] },
    { t: "h", id: "magnets", title: "Types of MRI magnets", text: "Three principal magnet types generate the main field. Compare them below." },
    { t: "widget", w: "magnets" },
    { t: "callout", kind: "key", text: "Electromagnets are coils of wire that can be switched on and off; a permanent magnet cannot easily be switched off. Superconducting and resistive magnets are both electromagnets; the difference is whether the wire has resistance." },
    { t: "h", id: "gradients", title: "Gradient magnetic fields", text: ["Gradient coils sit inside the bore. They allow slicing of the anatomy along sagittal, coronal or transverse planes. They switch on and off very rapidly, which causes the loud tapping noise of the examination.", "Their function is spatial encoding: the three gradients encode the three dimensions of the image."] },
    { t: "steps", title: "Three gradients, three dimensions", items: [
      ["Slice gradient", "Separates the slices (the red, green and blue planes of the cube in the slides)."],
      ["Phase gradient", "Separates rows within a slice (no underline, one underline, double underline)."],
      ["Read (frequency) gradient", "Separates columns during readout (dark, medium and light shades)."]
    ] },
    { t: "widget", w: "gradient", title: "How gradients work: slice selection", text: "Without a gradient, every position resonates at the same frequency. Switch the gradient on and each position gets its own frequency, just like the 5.05–5.15 grid in the slides. Then tune the RF pulse to pick a slice." },
    { t: "h", id: "rf", title: "Radiofrequency coils", text: "RF coils are placed close to the body part being imaged. They transmit and receive RF information about the location of the hydrogen nuclei, and come in many designs to suit each anatomy: head, head-and-neck, spine, body, shoulder, knee, breast and more." },
    { t: "think", title: "Field strength: what next?", items: [
      ["What happens when you increase the magnetic field strength?", "Frequency and signal rise, but so do SAR and some artefacts. Module 3 weighs the advantages and disadvantages."]
    ] }
  ],

  3: [
    { t: "intro", text: "Most clinical scanners are 1.5 T or 3 T. Doubling the field is not simply twice as good: it changes frequency, signal, relaxation times, RF heating and artefacts. This module, and the two papers in References, explain the trade-offs." },
    { t: "h", id: "review", title: "Quick review", text: "The scan always follows the same loop: magnetise in B0, excite with RF, receive the signal with gradient encoding, store data in k-space and reconstruct. Field strength changes almost every step of that loop." },
    { t: "widget", w: "field", title: "1.5 T versus 3 T", text: "Move the field strength and watch every quantity change. Values are relative to 1.5 T and approximate." },
    { t: "h", id: "t1", title: "Tissue relaxation rates", text: ["T1 relaxation is the transfer of energy from excited protons to the surrounding structure, the lattice. This transfer happens most easily when there is good contact between the spins and the lattice.", "As B0 increases, the resonance frequency of the excited spins increases too, from about 64 MHz at 1.5 T to about 128 MHz at 3 T. Fewer lattice motions match that higher frequency, so T1 gets longer."] },
    { t: "callout", kind: "tip", text: "Longer T1 at 3 T means T1 contrast can drop with the same TR. Protocols are re-optimised for each field strength (Soher et al., 2007)." },
    { t: "compare", title: "High versus low field", head: ["", "Higher field (3 T)", "Lower field (1.5 T and below)"], rows: [
      ["Signal-to-noise", "Higher, roughly in proportion to B0", "Lower"],
      ["Use of extra signal", "Finer resolution or faster scans", "Longer scans for the same quality"],
      ["SAR (RF heating)", "About 4× higher at the same settings", "Lower, fewer limits"],
      ["Chemical shift", "Doubles (~440 Hz)", "Smaller (~220 Hz)"],
      ["Susceptibility artefact", "Worse; also helps SWI and fMRI", "Less"],
      ["Dielectric (B1) effects", "Shading in the body", "Rarely a problem"],
      ["Implants", "Fewer devices labelled safe", "More devices conditional"],
      ["Patient comfort", "Usually closed, long bore", "Open magnets possible"]
    ] },
    { t: "callout", kind: "key", text: "Read the two papers in References: Soher, Dale and Merkle, \"A Review of MR Physics: 3T versus 1.5T\", and Cunningham, Law and Schweitzer, \"High-Field MRI\"." }
  ],

  4: [
    { t: "intro", text: "Contrast is what lets us tell one tissue from another. In MRI it comes from the tissues themselves, and the operator decides which tissue property the image will show. That choice is called weighting." },
    { t: "h", id: "mechanisms", title: "Contrast mechanisms", text: "Contrast in MR imaging is based on tissue-specific parameters, used with the right imaging technique, sometimes with a preparation of the magnetisation or a contrast agent. Image contrast is relative: a tissue is only bright compared with its neighbours." },
    { t: "compare", title: "Parameters affecting image contrast", head: ["Intrinsic (the tissue)", "Extrinsic (the operator: weighting)"], rows: [
      ["T1 recovery", "TR, repetition time"], ["T2 decay", "TE, echo time"], ["Proton density", "FA, flip angle"], ["Flow", "ETL, echo train length"], ["ADC (diffusion)", "TI, inversion time"], ["", "b value"]
    ] },
    { t: "h", id: "t1", title: "How T1 contrast is created", text: "T1 contrast uses T1 recovery of tissues on the longitudinal (Z) plane. Tissues that recover fast, with a short longitudinal relaxation time, produce bright signal." },
    { t: "steps", items: [
      ["First RF pulse", "The preparatory RF pulse produces an FID. All flipped tissues carry similar magnetisation, so there is no difference in signal and no contrast yet."],
      ["Wait a short TR", "After RF1 is switched off, tissues recover differently according to their T1."],
      ["Second RF pulse", "RF2 flips the different longitudinal vectors into the transverse plane. Now tissues give different signals."],
      ["Read the result", "Fat relaxes fast, so a large vector is flipped and it is bright (white matter contains fatty myelin). Water relaxes slowly, so a small vector is flipped and it is dark."]
    ] },
    { t: "h", id: "t2", title: "How T2 contrast is created", text: "T2 contrast uses transverse relaxation, the changes in the XY plane. Tissues with a long transverse relaxation stay in phase longer and are brighter: fluid is bright, fat is shorter." },
    { t: "steps", items: [
      ["First RF pulse", "Produces an FID with no contrast yet."],
      ["Wait a long TR", "All tissues relax completely back to the longitudinal plane, so T1 differences disappear."],
      ["Second RF pulse", "Flips all tissues into the transverse plane. No acquisition yet: contrast is not ready."],
      ["Wait for TE", "As TE grows (75, 110, 180 ms in the slides), tissues dephase at different rates and contrast builds. TE is the controller of contrast and signal."]
    ] },
    { t: "h", id: "pd", title: "PD contrast", text: "Proton density contrast reflects the number of mobile protons in a tissue, once T1 and T2 effects are removed." },
    { t: "widget", w: "weight", title: "Weighting lab", text: "Set TR and TE yourself. The verdict uses the exact thresholds from the slides." },
    { t: "h", id: "weighting", title: "Image weighting", text: "Weighting is understanding how extrinsic parameters control intrinsic parameters to produce the contrast you want: T1, T2 or PD." },
    { t: "compare", title: "Weighting rules and typical values", head: ["Weighting", "TR (ms)", "TE (ms)", "Why"], rows: [
      ["T1", "Short: 300–800", "Short: 10–30", "Short TR prevents full recovery, the main factor for T1. Longer TE only loses SNR."],
      ["T2", "Long: more than 1700", "Long: more than 70", "Long TR gives full magnetisation; long TE creates the T2 contrast."],
      ["PD", "Long: more than 1700", "Short: 10–30", "Long TR removes T1, short TE removes T2."],
      ["Inappropriate", "Short", "Long", "Low signal and mixed contrast"]
    ] },
    { t: "think", title: "Check yourself", items: [
      ["Why is white matter brighter than grey matter on T1?", "White matter contains fatty myelin, so it has a shorter T1 and recovers more before the next pulse."],
      ["Why is CSF dark on T1 but bright on T2?", "CSF has a very long T1 (little recovery at short TR) and a very long T2 (stays in phase at long TE)."]
    ] }
  ],

  5: [
    { t: "intro", text: "A pulse sequence is the recipe of RF pulses, gradients and waiting times that produces an image. The parameters you choose decide contrast, resolution, scan time and artefacts." },
    { t: "h", id: "params", title: "Some MRI parameters" },
    { t: "cards", items: [
      ["TR", "Repetition time", "Time from one excitation pulse to the next. Sets how much longitudinal magnetisation recovers. In ms."],
      ["TE", "Echo time", "Time from the excitation pulse to the peak of the signal in the coil. Controls the amount of T2 relaxation. In ms."],
      ["FA", "Flip angle", "How far the RF pulse tips the magnetisation from Z towards the XY plane, at the Larmor frequency."],
      ["BW", "Bandwidth", "The range of frequencies allowed in the signal, from highest to lowest."],
      ["FOV", "Field of view and matrix", "Area imaged and the number of frequency × phase steps."],
      ["ETL", "Echo train length", "Number of echoes per TR. Scan time is inversely proportional to ETL."],
      ["TI", "Inversion pulse", "Time from the 180° inversion to the 90° excitation."],
      ["More", "Also", "Slice thickness, spoilers, parallel imaging, 2D vs 3D, contrast agents, MRA, DWI (b values), perfusion and MRS."]
    ] },
    { t: "callout", kind: "tip", text: "Different combinations of these parameters affect tissue contrast and spatial resolution. Westbrook's MRI in Practice (page 143) is the reference for TR and TE." },
    { t: "h", id: "sequences", title: "Pulse sequences", text: "A pulse sequence is a series of RF pulses, gradient applications and intervening time periods. It controls slice location, thickness and number; resolution (FOV and matrix); image contrast (TR, TE, TI, flip angle, diffusion); and artefact correction (saturation pulses, flow compensation, fat suppression)." },
    { t: "widget", w: "seq", title: "Pulse sequence diagrams", text: "Pick a sequence to see its RF pulses, echoes, TE and TR on a timeline, with its strengths and weaknesses." },
    { t: "h", id: "scantime", title: "Scan time", text: "Scan time depends on TR, NEX and the number of phase-encoding steps. To shorten a scan, reduce one or more of them, or use FSE to fill several k-space lines per TR." },
    { t: "widget", w: "time", title: "Scan time calculator", text: "With ETL 8, an 8-minute SE becomes a 1-minute FSE. Try your own values." },
    { t: "h", id: "fse", title: "FSE: what you pay for speed", text: "Fast spin echo uses a 90° pulse followed by several 180° pulses. Every echo uses the same slice-select gradient but a different phase-encoding step, so each fills a different k-space line. FSE has replaced SE in the CNS, pelvis and musculoskeletal system, especially for T2." },
    { t: "cards", items: [
      ["1", "Fat stays bright on T2", "Multiple 180° pulses lengthen fat's T2 decay, so fat is brighter than in SE. Add fat suppression."],
      ["2", "More flow and motion effects", ""],
      ["3", "Needs special hardware and software", ""],
      ["4", "Very loud", "Double hearing protection is needed."],
      ["5", "Blurring with long ETL", "Late echoes are weak and fill the outer k-space lines, so detail is lost at tissue edges. Reduce by shrinking phase FOV or widening bandwidth, at the cost of SNR."],
      ["6", "Breathing", "FSE is not always compatible with respiratory motion; SE or breath-hold sequences are often chosen."]
    ] },
    { t: "h", id: "ir", title: "Inversion recovery: STIR and FLAIR", text: "IR starts with a 180° pulse that inverts the net magnetisation to −Z (full saturation). It recovers towards B0, and after the inversion time TI a 90° pulse flips whatever has recovered into the transverse plane. If a tissue has no longitudinal magnetisation at that moment, its signal is nulled. TI depends on field strength." },
    { t: "widget", w: "ir" },
    { t: "compare", head: ["", "STIR", "FLAIR"], rows: [
      ["Name", "Short tau inversion recovery", "Fluid attenuated inversion recovery"],
      ["TI", "Short (about 150 ms at 1.5 T)", "Long (about 2500 ms)"],
      ["Nulls", "Fat", "CSF"],
      ["Used for", "Marrow and soft-tissue oedema, robust fat suppression", "Periventricular and cord lesions: MS, subarachnoid haemorrhage, meningitis"],
      ["Caution", "Not with gadolinium: enhancing tissue's shortened T1 nears fat and is nulled too", ""]
    ] },
    { t: "h", id: "gre", title: "Gradient echo sequences", text: "GRE uses a flip angle below 90° and a frequency-encoding gradient instead of a 180° pulse: first negative to dephase the FID, then positive to refocus it. TR and TE shorten, so T2* and PD images take less time. But the gradient cannot cancel field inhomogeneity, so T2* affects the contrast." },
    { t: "compare", head: ["", "Spoiled (incoherent) GRE", "Coherent (steady-state) GRE"], rows: [
      ["Names", "SPGR, T1 FFE, FLASH", "GRASS, FFE, FISP"],
      ["How", "Residual transverse magnetisation is spoiled before the next pulse", "A rewinder gradient keeps transverse magnetisation coherent"],
      ["Contrast", "T1 and PD", "T2* (mixed longitudinal and transverse)"],
      ["Strengths", "Breath-hold T1 of liver and chest, post-contrast, 2D or 3D", "Flow-sensitive: angiography; fast volumes and breath-holds"],
      ["Weaknesses", "Prone to artefact; lower SNR", "Susceptibility; hard to get true T2"]
    ] },
    { t: "think", title: "Check yourself", items: [
      ["Why is SAR higher in SE than in GRE?", "SE uses 90° and 180° RF pulses; GRE uses a low flip angle and no 180° pulse, so it deposits much less RF energy."],
      ["Why is SE not suited to 3D acquisition?", "Its long TR makes the many phase-encoding steps of a 3D volume take far too long."]
    ] }
  ],

  6: [
    { t: "intro", text: "This is where physics meets the scanner. For each brain and spine exam you will set up the patient, pick the coil, plan every sequence on the localiser and choose its parameters, using the protocols from mrimaster.com that the slides point to." },
    { t: "h", id: "workflow", title: "Every exam follows the same workflow" },
    { t: "steps", items: [
      ["Screen and prepare", "Safety checklist, remove metal, explain the scan (module 9)."],
      ["Position and coil", "Patient orientation, coil, immobilisation and the laser centring point."],
      ["Localiser", "A fast 3-plane low-resolution scan, under 25 seconds, to plan the rest."],
      ["Plan each sequence", "Angle the slice block to the anatomy, set coverage, add saturation bands."],
      ["Set parameters", "TR, TE, TI, slice, FOV, matrix and phase direction decide weighting and quality."],
      ["Contrast if indicated", "Gadolinium only if GFR is above 30; repeat T1 planning."]
    ] },
    { t: "widget", w: "protocol", title: "Protocol console", text: "Choose an exam and step through its sequences. Turn on Challenge mode to guess each weighting from TR, TE and TI." },
    { t: "h", id: "why", title: "Why each sequence is there" },
    { t: "cards", items: [
      ["T2", "T2 TSE", "The workhorse: water-rich pathology is bright. Sagittal and axial in the brain and spine."],
      ["FLAIR", "T2 FLAIR", "CSF nulled so periventricular lesions stand out: MS, haemorrhage, meningitis."],
      ["DWI", "Diffusion", "Acute stroke shows restricted diffusion within minutes."],
      ["T1", "T1 SE/TSE", "Anatomy, fat and marrow; the baseline for contrast enhancement."],
      ["STIR", "T2 STIR", "Fat nulled in the spine: marrow oedema, fractures, infection."],
      ["Gd", "Post-contrast T1", "Tumour, infection, MS activity; fat-sat in the spine."]
    ] },
    { t: "callout", kind: "tip", text: "Planning landmarks matter. Brain axials follow the genu–splenium line of the corpus callosum. Spine sagittals follow the cord, and axials are angled parallel to each disc." }
  ],

  7: [
    { t: "intro", text: "Chest and abdomen imaging fights motion: breathing, heartbeat and bowel. The protocols here, from mrimaster.com, show how breath-holds, gating, saturation bands and timed contrast phases solve it." },
    { t: "h", id: "motion", title: "Beating motion" },
    { t: "cards", items: [
      ["BH", "Breath-hold sequences", "Fast GRE (VIBE, FLASH, Dixon) and single-shot HASTE capture a slice set in one breath."],
      ["Gate", "Respiratory gating", "Acquire only at the same point of the breathing cycle (BLADE gated T2 in the liver)."],
      ["Sat", "Saturation bands", "Null signal from outside the slab to stop ghosting from moving tissue and inflowing blood."],
      ["Strap", "Coil strapping", "Strapping the body coil firmly reduces respiratory artefact."]
    ] },
    { t: "widget", w: "protocol", title: "Protocol console", text: "Chest, sternum, breast, kidneys and liver. Challenge mode hides the names." },
    { t: "h", id: "dynamic", title: "Timing dynamic contrast" },
    { t: "steps", items: [
      ["Pre-contrast T1", "Baseline breath-hold T1 fat-sat."],
      ["Arterial phase, ~20–30 s", "Timed with a care bolus: a real-time coronal GRE over the heart shows when contrast arrives."],
      ["Portal venous phase, ~60 s", "Liver parenchyma and veins enhance."],
      ["Equilibrium, 2–5 min", "Washout or persistent enhancement."],
      ["Delayed, 10–20 min", "10 min for extracellular agents, 20 min for hepatocyte-specific agents."]
    ] },
    { t: "callout", kind: "key", text: "In- and opposed-phase T1 in the liver detects fat: voxels with fat and water lose signal on the opposed-phase image. The same effect causes the India-ink artefact (module 10)." },
    { t: "h", id: "mrcp", title: "MRCP", text: "MR cholangiopancreatography uses heavily T2-weighted images so static fluid in the bile and pancreatic ducts is bright and everything else is dark. The full protocol page is linked below." }
  ],

  8: [
    { t: "intro", text: "Joints are small, full of fat and need high resolution. Limb protocols, from mrimaster.com, rely on dedicated coils, small fields of view, thin slices and lots of fat suppression." },
    { t: "h", id: "principles", title: "Principles of musculoskeletal protocols" },
    { t: "cards", items: [
      ["Coil", "Dedicated coils", "Shoulder, knee, foot-and-ankle coils sit close to the joint for more signal."],
      ["FOV", "Small FOV, thin slices", "130–180 mm FOV and 2–3 mm slices for cartilage, menisci and tendons."],
      ["PD FS", "PD fat-sat", "The MSK workhorse: fluid and oedema bright, fat dark, good anatomy."],
      ["STIR", "STIR", "Robust fat suppression, less sensitive to B0 inhomogeneity at the edges of the field."],
      ["T1", "T1 TSE", "Anatomy and marrow fat; fractures and marrow replacement."],
      ["T2*", "T2* GRE (MEDIC)", "Cartilage and haemosiderin; sensitive to metal."]
    ] },
    { t: "widget", w: "protocol", title: "Protocol console", text: "Shoulder, knee, hip, ankle and foot." },
    { t: "widget", w: "ir", title: "Why STIR works", text: "Set TI near fat's null point and the fat disappears, leaving oedema and fluid bright." },
    { t: "callout", kind: "warn", text: "Short-TE images of tendons at about 55° to B0 can show false signal: the magic-angle artefact. Always compare with a long-TE image (module 10)." }
  ],

  9: [
    { t: "intro", text: "MR is one of the safest imaging modalities, with no ionising radiation and no problem repeating studies. But there is real potential for accidents, even fatalities, and for costly damage to equipment. Safety centres on three electromagnetic fields and a few indirect issues." },
    { t: "compare", title: "Three fields, three sets of risks", head: ["Field", "Effects"], rows: [
      ["Static magnetic field", "Biological effects; mechanical (projectile) effects"],
      ["Gradient fields", "Induced currents (peripheral nerve stimulation); auditory damage"],
      ["RF field", "RF power deposition (heating); burns"],
      ["Other", "Contrast agents, critically ill patients and resuscitation, monitoring, quench, claustrophobia"]
    ] },
    { t: "h", id: "static", title: "The static magnetic field", text: ["Measured in gauss or tesla: 10,000 G = 1 T. A 1.5 T scanner is 30,000 times the Earth's field. A superconducting magnet is always switched on."] },
    { t: "cards", items: [
      ["Bio", "Biological effects", "Fields up to 4 T are not thought harmful. The ECG is distorted by the magnetohydrodynamic effect: moving blood in systole augments the T wave. Rhythm can still be read; if concerned, remove the patient and do a 12-lead ECG."],
      ["Preg", "Pregnancy", "Avoid in the 1st trimester where possible; 2nd and 3rd trimester on risk–benefit, e.g. to avoid X-rays. Pregnant staff may enter the room but should not stay during scanning."],
      ["!!", "Projectile effect", "The greatest potential for injury. Objects fly out of hands and pockets into the magnet and have caused injury and death."],
      ["Implant", "Ferromagnetic implants", "Electro-mechanical (pacemakers) and biomedical (valves, stents) devices can move or malfunction."]
    ] },
    { t: "widget", w: "safety", title: "Safety sorting", text: "Sort everyday items and implants before they enter the room." },
    { t: "h", id: "zone", title: "Preventing accidents", text: "Outside the room: signage, barrier cords and restricted access with swipe cards or coded entry. Inside, the fringe field matters. Older passively shielded magnets had a wide fringe field that gave warning; modern actively shielded magnets have a small fringe field, so the force rises by hundreds of gauss within a few inches, with no gradual warning." },
    { t: "callout", kind: "warn", text: "Never be complacent: oxygen cylinders, infusion pumps and floor buffers have all ended up in magnets. It is easy to forget objects, especially in an emergency." },
    { t: "h", id: "screening", title: "Contraindications and screening" },
    { t: "widget", w: "screen", title: "Screen a patient", text: "Tick what applies to your patient to see what the slides say to do." },
    { t: "h", id: "gradient", title: "Gradient fields", text: "Switching gradients induce electric fields and currents in the patient. In modern systems these can cause peripheral nerve stimulation; cardiac stimulation is not considered possible. Noise is the other hazard: hearing protection is mandatory above 90 dB for patients, staff in the room and anyone accompanying the patient." },
    { t: "h", id: "rf", title: "RF fields: heating and burns", text: "Most transmitted RF power becomes heat in the patient. Systems have safety limits, and patients with poor thermoregulation are at greatest risk." },
    { t: "cards", items: [
      ["SAR", "Specific absorption rate", "RF power absorbed per unit mass, in W/kg. Calculated from forward power and body mass, so an accurate patient weight is vital. SAR rises about 9-fold from 0.5 T to 1.5 T."],
      ["Burns", "Burns", "1st, 2nd and 3rd degree burns have occurred from heat in devices or leads; ECG systems are often the culprit."],
      ["Prevent", "Prevention", "Carbon-fibre electrodes placed close together; carbon, fibre-optic or high-impedance leads, as short as possible; leads straight out of the bore; avoid crossed limbs."]
    ] },
    { t: "h", id: "other", title: "Other issues" },
    { t: "cards", items: [
      ["Gd", "Contrast agents", "Gadolinium chelates are well tolerated; anaphylaxis about 1:100,000. Contraindications: GFR < 30, pregnancy (risk–benefit), breastfeeding, infants under 2. Caution with asthma or previous reactions."],
      ["ICU", "Critically ill and sedated patients", "Assess the day before, lengthen IV lines, carbon electrodes, check circuits for metal. Sedation protocol, nil by mouth, consent and an adult for 24 h."],
      ["CPR", "Resuscitation", "Only BLS in the scan room. Move the patient on an MR-safe trolley to a resuscitation area, stop the arrest team entering, practise drills."],
      ["Label", "MR Safe and Conditional", "MR Safe: no additional risk. MR Conditional: safe only under stated conditions. 'MR conditional' replaced 'MR compatible' in 2011."],
      ["He", "Quench", "Liquid helium boils off (760:1 gas expansion) and should vent outside. Risks: pressure, asphyxiation, frostbite. Elective quench only if someone is trapped by a ferromagnetic object or for a fire nearby. Evacuate, keep the door open, stay low."],
      ["5–10%", "Claustrophobia", "From the narrow bore, scan duration, noise and conditions in the bore. Help with explanation, a trial visit, contact, a relative, prism glasses, communication, light, ventilation and music."]
    ] },
    { t: "callout", kind: "key", text: "Safe practice: a concise safety checklist, restricted access, MR-labelled equipment, awareness of medication, staff induction and training for all disciplines, risk assessments, and policies for cardiac arrest and quench." }
  ],

  10: [
    { t: "intro", text: "An artefact is anything in the image that does not represent real anatomy. Some only spoil quality; others mimic or hide disease. This module groups every common artefact by its source, then lets you see and spot each one." },
    { t: "h", id: "sources", title: "Five sources of artefacts" },
    { t: "cards", items: [
      ["HW", "Hardware", "RF leaks, spikes, B0 and B1 inhomogeneity, receiver offsets."],
      ["SW", "Software and parameters", "FOV, slice gaps, echo train length, EPI readout, voxel size."],
      ["Motion", "Physiological motion", "Patient motion, breathing, heartbeat, blood and CSF flow."],
      ["FT", "Fourier transform", "Truncation of sharp edges when sampling is limited."],
      ["Tissue", "Tissue heterogeneity", "Fat–water frequency difference, susceptibility, collagen orientation."]
    ] },
    { t: "callout", kind: "key", text: "Golden rule: motion and flow artefacts appear in the phase-encoding direction; first-kind chemical shift appears in the frequency-encoding direction. Knowing the direction narrows down the cause." },
    { t: "widget", w: "finder", title: "Artefact guide", text: "Pick what you see to find the culprit, or read through all 17." },
    { t: "widget", w: "art", title: "Artefact simulator", text: "Explore each artefact on a model brain, then switch to Spot the artefact and test yourself." },
    { t: "h", id: "approach", title: "A systematic approach" },
    { t: "steps", items: [
      ["Recognise", "Does it follow anatomy? Does it extend outside the body?"],
      ["Direction", "Phase direction suggests motion or flow; frequency direction suggests chemical shift."],
      ["Sequence", "Worse on GRE or EPI? Think susceptibility. Only on short TE? Think magic angle."],
      ["Fix", "Choose the remedy that costs least time, SNR or contrast, then repeat."]
    ] }
  ]
};
