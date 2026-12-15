/* Platform content: edit this file to add lectures, questions, references or videos. */
window.COURSE = {
  title: "MRI: From Basics to Applications",
  subtitle: "Magnetic Resonance Imaging course for undergraduate students",
  instructor: "Dr. Abdullah Asiri",
  role: "Associate Professor of Neuroimaging and MRI",
  bio: {
    photo: "assets/instructor.jpg",
    thumb: "assets/instructor-thumb.jpg",
    summary: "An MRI scientist and educator whose research focuses on advanced imaging of the spinal cord after injury. He trained in MRI technology and neuroimaging research at The University of Queensland, Australia, one of the world's top 50 universities, and brings that research background into a course that teaches MRI the way it is used: from the physics of a single proton to the protocol on the scanner console.",
    degrees: [
      ["2018", "PhD", "Imaging of spinal cord injury", "The University of Queensland, Australia"],
      ["2014", "MSc", "Magnetic resonance imaging technology", "The University of Queensland, Australia"],
      ["2010", "BSc", "Diagnostic radiology", "King Khalid University, Abha"]
    ],
    honours: [
      ["2016", "ISMRM Summa Cum Laude Merit Award", "International Society for Magnetic Resonance in Medicine, Singapore, for spinal cord imaging research"],
      ["2018", "Three Minute Thesis (3MT) winner", "Centre for Advanced Imaging, The University of Queensland"]
    ],
    skills: ["Neuroimaging", "Spinal cord MRI", "MRI physics and technology", "Research design", "Certified trainer (TOT)", "Science communication", "Public speaking", "Strategic planning"],
    scholar: "https://scholar.google.com/citations?user=Zoqn2TwAAAAJ&hl=en"
  },

  events: [
    { name: "ECR 2027 · European Congress of Radiology", city: "Vienna, Austria", start: "2027-03-03", end: "2027-03-07", url: "https://myesr.org/congress/", note: "Europe's largest radiology meeting, with a full MRI track." },
    { name: "ISMRM & ISMRT Annual Meeting 2027", city: "Vancouver, Canada", start: "2027-05-08", end: "2027-05-13", url: "https://www.ismrm.org/27m/", note: "The main yearly meeting for MR physics, methods and clinical MRI, with a parallel programme for radiographers and technologists." },
    { name: "ESMRMB 2027 · 43rd Annual Scientific Meeting", city: "Florence, Italy", start: "2027-10-13", end: "2027-10-16", url: "https://www.esmrmb.org/congress/upcoming-congress/", note: "European Society for Magnetic Resonance in Medicine and Biology." },
    { name: "RSNA 2027 Annual Meeting", city: "Chicago, USA", start: "2027-11-14", end: "2027-11-18", url: "https://www.rsna.org/annual-meeting", note: "Radiological Society of North America; vendors often show new scanners here." }
  ],

  lectures: [
    {
      n: 1, title: "MRI basics and background", short: "Basics",
      file: "lectures/MRI_course_Lecture1.pdf", lab: "spin",
      points: [
        "MRI images hydrogen nuclei in water and fat. Unlike X-ray, CT and nuclear medicine, it uses no ionising radiation.",
        "Main components: static magnet, gradient coils, shim coils, RF coil, control computer, data storage, and physiological monitoring.",
        "In B0, protons take two states: parallel (low energy) and anti-parallel (high energy). At 0 K all spins would sit in the low-energy state.",
        "How MRI works: put the subject in B0, transmit RF, switch it off, receive the signal while gradients encode position, store the data in k-space, and reconstruct the image.",
        "T1-weighted images separate grey matter, white matter and CSF. T2-weighted images are often better for detecting tumours and infarcts.",
        "Gd-DTPA shortens T1: it brightens T1-weighted images where it accumulates and darkens T2 and T2* images. About 1 in 100,000 patients has an allergic reaction.",
        "Advanced techniques: diffusion (DWI) for stroke, tractography of white-matter tracts, and spectroscopy (MRS)."
      ],
      quiz: [
        { q: "Which nucleus does clinical MRI rely on?", a: ["Hydrogen", "Carbon", "Oxygen", "Sodium"], c: 0,
          why: "Hydrogen is the most abundant nucleus in the body (water and fat) and gives the strongest signal." },
        { q: "What makes MRI different from X-ray and CT?", a: ["It uses a lower radiation dose", "It uses no ionising radiation", "It depends on X-ray attenuation", "It always needs contrast"], c: 1,
          why: "MRI uses the magnetic properties of hydrogen nuclei and radio waves, not ionising radiation." },
        { q: "Protons aligned parallel to B0 are in which energy state?", a: ["High", "Low", "Zero", "Constantly changing"], c: 1,
          why: "Parallel is the low-energy state, anti-parallel the high-energy state." },
        { q: "Where is the raw signal data stored before image reconstruction?", a: ["k-space", "The gradient coil", "The shim coil", "The main magnet"], c: 0,
          why: "Raw data fill k-space and are converted to an image by the Fourier transform." },
        { q: "How does gadolinium change a T1-weighted image where it accumulates?", a: ["Darker", "Brighter", "No change", "Signal disappears"], c: 1,
          why: "Gadolinium shortens T1, so the tissue recovers faster and looks brighter on T1." },
        { q: "Tractography is based on:", a: ["The principal direction of diffusion", "Blood flow velocity", "Proton density", "T1 time"], c: 0,
          why: "It traces connectivity between brain regions from the main direction of water diffusion." }
      ]
    },
    {
      n: 2, title: "MRI hardware: magnets, gradients and RF coils", short: "Hardware",
      file: "lectures/MRI_course_Lecture2.pdf", lab: "spin",
      points: [
        "Advantages: better soft-tissue contrast than CT and radiography, because MRI uses properties of tissue nuclei rather than X-ray attenuation; no ionising radiation.",
        "Three magnet types: superconducting, permanent and resistive electromagnets.",
        "Superconducting magnets run near absolute zero (4.2 K, −270 °C) using liquid helium. No wire resistance allows high currents and fields: 1.5–7 T in humans, up to 21 T in animal scanners. Larger fringe field.",
        "Permanent magnets are built from ferromagnetic bricks, can be open, suit claustrophobic patients and have a small fringe field, but cannot reach high field strengths.",
        "Resistive magnets use copper or aluminium coils, consume a lot of power and reach 0.3 T or less.",
        "Gradient coils perform spatial encoding: slice selection, phase encoding and frequency (read) encoding. Their rapid switching causes the loud tapping noise.",
        "RF coils sit close to the anatomy, transmit and receive the signal, and come in designs for each body part."
      ],
      quiz: [
        { q: "Which magnet type runs near absolute zero using liquid helium?", a: ["Permanent", "Resistive", "Superconducting", "Gradient"], c: 2,
          why: "At 4.2 K the wire has no resistance, so high current flows without significant heat." },
        { q: "Which magnet best suits a claustrophobic patient?", a: ["Superconducting 3 T", "Open permanent magnet", "Superconducting 7 T", "No difference"], c: 1,
          why: "Permanent magnets can be built as open units and have a smaller fringe field." },
        { q: "What causes the loud tapping noise during a scan?", a: ["The main magnet", "RF coils", "Gradient coils", "The cooling system"], c: 2,
          why: "Gradient coils switch on and off very rapidly and vibrate." },
        { q: "The main function of the gradient coils is:", a: ["Creating B0", "Spatial encoding", "Cooling the magnet", "Storing data"], c: 1,
          why: "Slice, phase and read gradients locate the signal in three dimensions." },
        { q: "Resistive magnets are characterised by:", a: ["Very high field and low power", "High power consumption and 0.3 T or less", "They cannot be switched off", "Liquid helium cooling"], c: 1,
          why: "They are made of normal metal such as copper or aluminium and need massive power." }
      ]
    },
    {
      n: 3, title: "High and low field: 3 T versus 1.5 T", short: "Field strength",
      file: "lectures/MRI_course_Lecture3.pdf", lab: "spin",
      points: [
        "Resonance frequency rises with field strength: about 64 MHz at 1.5 T and 128 MHz at 3 T.",
        "T1 relaxation is the transfer of energy from excited protons to the surrounding lattice. As B0 and the resonance frequency rise, this transfer is less efficient and T1 lengthens.",
        "Higher field gives higher signal-to-noise ratio, which can be spent on resolution or speed.",
        "But SAR rises roughly with the square of B0, and susceptibility and chemical-shift artefacts increase.",
        "Read the two papers in the References section: Soher et al. (3 T vs 1.5 T) and Cunningham et al. (High-field MRI)."
      ],
      quiz: [
        { q: "Hydrogen resonates at about 64 MHz at 1.5 T. What is it at 3 T?", a: ["32 MHz", "64 MHz", "128 MHz", "256 MHz"], c: 2,
          why: "Larmor equation: f = γ × B0, so doubling the field doubles the frequency. Try it in the live simulation." },
        { q: "The main advantage of 3 T over 1.5 T is:", a: ["Lower SAR", "Higher SNR", "Fewer susceptibility artefacts", "Shorter T1"], c: 1,
          why: "Signal increases roughly linearly with field strength." },
        { q: "What happens to SAR going from 1.5 T to 3 T?", a: ["Halves", "Unchanged", "About four times higher", "Zero"], c: 2,
          why: "SAR scales with roughly the square of B0." },
        { q: "How does tissue T1 change at higher field?", a: ["Lengthens", "Shortens", "Unchanged", "Equals T2"], c: 0,
          why: "Higher resonance frequency means less efficient spin–lattice energy transfer." },
        { q: "Susceptibility artefacts at 3 T:", a: ["Disappear", "Decrease", "Increase", "Are unrelated to field"], c: 2,
          why: "Field distortions scale with B0." }
      ]
    },
    {
      n: 4, title: "Contrast mechanisms and image weighting", short: "Contrast",
      file: "lectures/MRI_course_Lecture4.pdf", lab: "weight",
      points: [
        "Intrinsic parameters belong to the tissue: T1 recovery, T2 decay, proton density, flow and ADC.",
        "Extrinsic parameters are chosen by the operator: TR, TE, flip angle, ETL, TI and b-value.",
        "T1 contrast uses longitudinal recovery. Tissues that recover fast (fat, white matter) are bright; water recovers slowly and is dark.",
        "T2 contrast uses transverse decay. Tissues that stay in phase longer (fluid) are bright. TE is the controller.",
        "Weighting is how extrinsic parameters control intrinsic ones: T1 = short TR (300–800) and short TE (10–30); T2 = TR > 1700 and TE > 70; PD = long TR and short TE."
      ],
      quiz: [
        { q: "Which set lists intrinsic parameters?", a: ["TR, TE, FA", "T1, T2, PD", "ETL, TI, b-value", "FOV, matrix"], c: 1,
          why: "Intrinsic parameters are tissue properties; TR, TE and the rest are set by the operator." },
        { q: "A T1-weighted image uses:", a: ["Short TR, short TE", "Long TR, long TE", "Long TR, short TE", "Short TR, long TE"], c: 0,
          why: "Short TR stops full recovery so T1 differences show; short TE limits T2 effects." },
        { q: "A PD-weighted image uses:", a: ["Short TR, short TE", "Long TR, long TE", "Long TR, short TE", "Short TR, long TE"], c: 2,
          why: "Long TR removes T1 effects and short TE removes T2 effects, leaving proton density." },
        { q: "Why is fat bright on T1?", a: ["Fat has a long T1", "It recovers longitudinal magnetisation quickly", "It has zero proton density", "Because of contrast"], c: 1,
          why: "Short T1 means a large vector is available when the next pulse arrives." },
        { q: "Which parameter mainly controls T2 contrast?", a: ["TR", "TE", "TI", "FOV"], c: 1,
          why: "Longer TE lets tissues' transverse decay diverge." },
        { q: "On a T2-weighted image CSF is:", a: ["Dark", "Bright", "Mid-grey", "Invisible"], c: 1,
          why: "Fluid has a long T2 and stays in phase longer." }
      ]
    },
    {
      n: 5, title: "MRI parameters and pulse sequences", short: "Sequences",
      file: "lectures/MRI_course_Lecture5.pdf", lab: "time",
      points: [
        "TR is the time between excitation pulses and sets longitudinal recovery. TE is the time from excitation to the echo peak and controls T2 decay.",
        "Other parameters: flip angle, bandwidth, FOV and matrix, slice thickness, inversion pulse, spoilers, ETL, parallel imaging, 2D versus 3D.",
        "Spin echo (SE): 90° then 180°. Good SNR and easy contrast, but long scan time and higher SAR. Scan time (min) = TR × NEX × phase steps ÷ 60,000.",
        "Fast/turbo spin echo (FSE/TSE): several 180° pulses per TR fill several k-space lines, cutting time by ETL. Fat stays bright on T2 and long ETL causes blurring.",
        "Inversion recovery: 180° inverts magnetisation, then 90° after TI. STIR (short TI) nulls fat; FLAIR (long TI) nulls CSF. STIR should not be used after gadolinium.",
        "Gradient echo (GRE): flip angle below 90° and a gradient instead of a 180° pulse. Faster, lower SAR, 3D-friendly, but T2*-sensitive. Spoiled GRE gives T1/PD; coherent GRE suits angiography."
      ],
      quiz: [
        { q: "A conventional spin echo consists of:", a: ["90° then 180°", "180° then 90°", "Small flip then gradient", "90° only"], c: 0,
          why: "A 90° excitation followed by a 180° rephasing pulse forms the echo." },
        { q: "SE with TR 500 ms, NEX 2 and 256 phase steps. Scan time?", a: ["2.1 min", "4.3 min", "8.5 min", "17 min"], c: 1,
          why: "500 × 2 × 256 ÷ 60,000 = 4.27 min. Try the scan-time calculator." },
        { q: "With FSE and ETL 8, scan time compared with SE is:", a: ["Double", "Same", "One eighth", "Half"], c: 2,
          why: "Eight k-space lines are filled per TR." },
        { q: "Which sequence nulls CSF to show periventricular MS lesions?", a: ["STIR", "FLAIR", "GRE", "DWI"], c: 1,
          why: "FLAIR uses a long TI at the CSF null point." },
        { q: "Why is STIR not used after gadolinium?", a: ["Too slow", "Enhancing tissue's shortened T1 approaches fat and gets nulled", "It doesn't null fat", "SAR is too high"], c: 1,
          why: "Gadolinium shortens T1 so enhancing tissue falls near the fat null point." },
        { q: "Why is GRE more affected by field inhomogeneity than SE?", a: ["It uses a gradient instead of a 180° pulse to rephase", "Long TR", "90° flip angle", "No RF coils"], c: 0,
          why: "The 180° pulse corrects static inhomogeneity; a gradient does not, so T2* shows." },
        { q: "Why does fat stay bright on FSE T2 images?", a: ["Multiple 180° pulses lengthen fat's T2 decay", "Fat's T1 is long", "TE is very short", "Contrast agent"], c: 0,
          why: "This is why fat suppression is often added." }
      ]
    },
    {
      n: 6, title: "Brain and spine protocols", short: "Brain & spine",
      file: "lectures/MRI_course_Lecture6.pdf", lab: "weight",
      links: [["Brain", "https://mrimaster.com/index-3.html"], ["C-spine", "https://mrimaster.com/PLAN%20C%20SPINE.html"], ["T-spine", "https://mrimaster.com/PLAN%20T%20SPINE.html"], ["L-spine", "https://mrimaster.com/PLAN%20L%20SPINE.html"]],
      points: [
        "A practical module: brain and spine protocols as published on mrimaster.com, shown here as an interactive scanner console.",
        "For each exam: positioning, coil, centring point, indications, then the sequence list with planning, coverage and parameters.",
        "Turn on Challenge mode to hide sequence names and guess the weighting from TR, TE and TI alone."
      ],
      quiz: [
        { q: "Which sequence best shows MS lesions near the ventricles and in the cord?", a: ["T1 without contrast", "FLAIR", "STIR only", "GRE T1"], c: 1,
          why: "FLAIR nulls CSF so adjacent lesions stand out." },
        { q: "Which image is usually better for detecting brain tumours and infarcts?", a: ["T1", "T2", "PD", "Localiser"], c: 1,
          why: "Most lesions hold more water and are bright on T2." },
        { q: "Which technique is key for early diagnosis of acute stroke?", a: ["DWI", "Post-contrast T1", "MRA only", "STIR"], c: 0,
          why: "Diffusion restriction appears early in ischaemic tissue." },
        { q: "On a T1-weighted brain image, which is brighter?", a: ["White matter", "Grey matter", "CSF", "Equal"], c: 0,
          why: "Myelinated white matter has a shorter T1. Check it in the weighting lab." },
        { q: "In the brain protocol, axial slices are planned parallel to:", a: ["The genu and splenium of the corpus callosum", "The orbital floor", "The cervical cord", "The petrous ridge"], c: 0,
          why: "The axial block is planned on the sagittal image along the corpus callosum line." }
      ]
    },
    {
      n: 7, title: "Chest and abdomen protocols", short: "Chest & abdomen",
      file: "lectures/MRI_course_Lecture7.pdf", lab: "time",
      links: [["Chest", "https://mrimaster.com/PLAN%20CHEST.html"], ["Sternum", "https://mrimaster.com/PLAN%20STRNUM.html"], ["Breast", "https://mrimaster.com/PLAN%20BREASE.html"], ["Kidneys", "https://mrimaster.com/PLAN%20MRI%20KIDNEYS.html"], ["Liver", "https://mrimaster.com/PLAN%20LIVER.html"], ["MRCP", "https://mrimaster.com/PLAN%20MRCP.html"]],
      points: [
        "A practical module: chest, sternum, breast, kidney and liver protocols from mrimaster.com, shown as an interactive scanner console.",
        "Breathing is the main challenge, so breath-hold sequences, respiratory gating and saturation bands are everywhere.",
        "Dynamic post-contrast imaging is timed to arterial, portal venous and delayed phases."
      ],
      quiz: [
        { q: "Why is spoiled GRE common in liver and chest imaging?", a: ["It allows breath-hold T1 imaging", "Best T2", "Immune to susceptibility", "Highest SNR"], c: 0,
          why: "It is fast enough for a single breath-hold and suits post-contrast imaging." },
        { q: "With respiratory artefact, what is often preferred over long-ETL FSE?", a: ["Conventional SE or breath-hold sequences", "Longer ETL", "Narrower bandwidth", "More NEX only"], c: 0,
          why: "FSE is not always compatible with respiratory motion (module 5)." },
        { q: "What does MRCP image?", a: ["Biliary and pancreatic ducts", "Coronary arteries", "Spinal cord", "Cartilage"], c: 0,
          why: "Heavily T2-weighted images show static fluid in the ducts." },
        { q: "Why is coherent GRE used in angiography?", a: ["It is flow-sensitive", "It is slow", "It nulls blood", "No gradients needed"], c: 0,
          why: "Flow sensitivity makes moving blood conspicuous." },
        { q: "In the liver protocol, the portal venous phase is acquired at about:", a: ["60 s", "5 s", "10 min", "20 min"], c: 0,
          why: "Arterial ~20–30 s, portal venous ~60 s, equilibrium 2–5 min." }
      ]
    },
    {
      n: 8, title: "Upper and lower limb protocols", short: "Limbs",
      file: "lectures/MRI_course_Lecture8.pdf", lab: "ir",
      links: [["Shoulder", "https://mrimaster.com/PLAN%20SHOULDER.html"], ["Ankle", "https://mrimaster.com/PLAN%20ANKLE.html"], ["Knee", "https://mrimaster.com/PLAN%20KNEE.html"], ["Hip", "https://mrimaster.com/PLAN%20HIPS.html"], ["Foot", "https://mrimaster.com/PLAN%20FOOT.html"]],
      points: [
        "A practical module: shoulder, knee, hip, ankle and foot protocols from mrimaster.com, shown as an interactive scanner console.",
        "Notice how often PD fat-sat and STIR appear: fat suppression reveals marrow oedema and joint fluid.",
        "Dedicated small coils and small FOV give the resolution joints need."
      ],
      quiz: [
        { q: "Why is fat suppression common in FSE T2 joint imaging?", a: ["Fat stays bright and can hide oedema", "Fat disappears anyway", "To shorten scan time", "To reduce SAR"], c: 0,
          why: "Bright fat on FSE T2 masks fluid and marrow oedema." },
        { q: "Which sequence nulls fat using a short TI?", a: ["FLAIR", "STIR", "SE T1", "DWI"], c: 1,
          why: "STIR sets TI at the fat null point. Try it in the inversion-recovery lab." },
        { q: "What do metal orthopaedic implants do to the image?", a: ["Nothing", "Signal void and local distortion", "Raise SNR", "Improve contrast"], c: 1,
          why: "Most are safe at 1.5 T but cause susceptibility artefact around them." },
        { q: "Why are RF coils placed close to the joint?", a: ["Stronger received signal and better image quality", "To create B0", "To cool the patient", "To reduce noise"], c: 0,
          why: "A close, dedicated coil receives more signal with less noise." },
        { q: "In the knee protocol, sagittal slices are planned parallel to:", a: ["The lateral femoral condyle (ACL line)", "The patellar tendon", "The tibial plateau", "The fibula"], c: 0,
          why: "Angled to the lateral condyle to follow the anterior cruciate ligament." }
      ]
    },
    {
      n: 9, title: "MRI safety", short: "Safety",
      file: "lectures/MRI_course_Lecture9.pdf", lab: "safety",
      points: [
        "MRI is one of the safest modalities, but accidents and even fatalities happen. Risks come from three fields: static, gradient and RF.",
        "The static field is always on. 1 T = 10,000 gauss; 1.5 T is 30,000 times the Earth's field. The projectile effect is the greatest risk.",
        "Biological effects: fields up to 4 T are not thought harmful; the magnetohydrodynamic effect augments the ECG T wave. First trimester: avoid where possible.",
        "Gradients induce currents (peripheral nerve stimulation) and noise: hearing protection is mandatory above 90 dB.",
        "RF deposits heat (SAR, W/kg, so accurate patient weight is vital) and can cause burns: carbon-fibre electrodes, straight leads, no crossed limbs.",
        "Other issues: gadolinium (contraindicated if GFR < 30), critically ill and sedated patients, resuscitation outside the room, quench (helium 760:1 gas expansion), claustrophobia (5–10%).",
        "Device labels: MR Safe, MR Conditional (replaced \"MR compatible\" in 2011) and MR Unsafe. Check implants at mrisafety.com."
      ],
      quiz: [
        { q: "How many gauss equal 1 tesla?", a: ["100", "1,000", "10,000", "100,000"], c: 2, why: "1 T = 10,000 G." },
        { q: "The greatest potential for patient injury from the static field is:", a: ["Heating", "The projectile effect", "Noise", "Nerve stimulation"], c: 1,
          why: "Ferromagnetic objects are pulled into the magnet and have caused injury and death." },
        { q: "Above what noise level is hearing protection mandatory?", a: ["60 dB", "75 dB", "90 dB", "120 dB"], c: 2,
          why: "For patients, staff and anyone staying in the room." },
        { q: "Why must the patient's weight be entered accurately?", a: ["Radiation dose", "SAR calculation", "Coil size", "Scan time"], c: 1,
          why: "SAR is RF power absorbed per kilogram and is computed from body mass." },
        { q: "When may the magnet be quenched electively?", a: ["End of the day", "Someone trapped by a ferromagnetic object, or a fire nearby", "Computer failure", "Every paediatric scan"], c: 1,
          why: "A quench boils off helium and carries asphyxiation and frostbite risks." },
        { q: "The static field's known effect on the ECG is:", a: ["Augmented T wave (magnetohydrodynamic effect)", "Cardiac arrest", "Absent P wave", "Tachycardia"], c: 0,
          why: "Caused by conducting blood moving in the field during systole." },
        { q: "Which is a contraindication to gadolinium?", a: ["GFR below 30", "Normal blood pressure", "Age over 40", "Dental filling"], c: 0,
          why: "Others: pregnancy (risk–benefit), breastfeeding, infants under 2 years." }
      ]
    },
    {
      n: 10, title: "MRI artefacts", short: "Artefacts",
      file: "lectures/MRI_course_Lecture10.pdf", lab: "art",
      links: [["Lecture on Prezi", "https://prezi.com/view/2x3AJ6o0NgqdshbsVsfA/"]],
      points: [
        "An artefact is anything in the image that does not represent real anatomy. It can mimic disease, hide disease, or just degrade quality.",
        "Five sources: hardware, software and parameter choice, physiological motion, the Fourier transform, and tissue heterogeneity.",
        "Golden rule: motion and flow artefacts propagate in the phase-encoding direction, because phase encoding spans many TRs while frequency is read in milliseconds.",
        "First-kind chemical shift appears in the frequency-encoding direction and grows with field strength and narrower bandwidth.",
        "GRE and EPI are more susceptible to field inhomogeneity than SE and FSE because there is no refocusing 180° pulse.",
        "Approach: recognise the appearance, find its direction (phase or frequency), identify the cause, and choose the fix that costs least in time, SNR or contrast.",
        "Most fixes have a price: larger FOV, matrix or NEX adds time; wider bandwidth lowers SNR."
      ],
      catalog: [
        { src: "Hardware", name: "Zipper", sim: "zipper", clue: "A dotted line across the whole image",
          cause: "External RF leaking into the scan room: an open door, non-compatible electronics, or a faulty Faraday cage.",
          look: "A bright dotted line crossing the whole image along the phase direction at a fixed frequency.",
          fix: "Close the door, remove non-compatible devices, have the RF cage checked." },
        { src: "Hardware", name: "RF spike (herringbone)", sim: "spike", clue: "Parallel diagonal stripes over the image",
          cause: "A single corrupt k-space point from electrical discharge in coils or connections, often with heavy gradient use.",
          look: "A herringbone or diagonal stripe pattern over all or part of the image.",
          fix: "Repeat the scan, check coil connections, report to engineering if it recurs. Some systems filter outliers." },
        { src: "Hardware", name: "B0 inhomogeneity / poor shim", sim: "shade", clue: "One side darker, or failed fat suppression",
          cause: "Non-uniform B0 or poor shimming, worst far from isocentre.",
          look: "Uneven brightness, failed spectral fat suppression at the edges, geometric distortion.",
          fix: "Re-shim, centre the anatomy, use STIR or Dixon instead of spectral fat-sat." },
        { src: "Hardware", name: "Dielectric / standing-wave (B1)", sim: "diel", clue: "Dark shading in the mid-abdomen at 3 T",
          cause: "At 3 T the RF wavelength in tissue approaches body size, so waves interfere and B1 becomes non-uniform.",
          look: "Irregular dark or bright regions, usually central abdomen and pelvis, worse with ascites or pregnancy.",
          fix: "Dielectric pads, parallel transmit, or scan at 1.5 T." },
        { src: "Hardware", name: "Central point", sim: "dot", clue: "A bright dot in the exact centre",
          cause: "A DC offset in the receiver adds signal to the centre of k-space.",
          look: "A small bright dot or line at the image centre.",
          fix: "Receiver calibration; phase-cycling the excitation cancels it." },
        { src: "Software & parameters", name: "Aliasing (wrap-around)", sim: "alias", clue: "Anatomy appears on the opposite edge",
          cause: "Anatomy outside the FOV in the phase direction is assigned to the opposite side.",
          look: "Nose, arm or abdomen wrapped onto the far edge of the image.",
          fix: "Larger FOV, phase oversampling (no phase wrap), swap phase and frequency, saturation bands, or a surface coil covering only the region." },
        { src: "Software & parameters", name: "Cross-talk", sim: "xtalk", clue: "A dark band where slice blocks cross",
          cause: "Imperfect slice profiles excite neighbouring slices, or slice blocks intersect (e.g. lumbar disc blocks).",
          look: "Lower signal and contrast; a dark band where slices cross.",
          fix: "Slice gap of 10% or more, interleaved acquisition, avoid block crossing inside the canal." },
        { src: "Software & parameters", name: "FSE T2 blurring", sim: "blur", clue: "Soft edges on FSE images",
          cause: "With long ETL, weak late echoes fill outer k-space lines that carry detail.",
          look: "Blurred edges, especially between tissues with different T2.",
          fix: "Shorter ETL, smaller phase FOV, or wider bandwidth (at the cost of SNR), as in module 5." },
        { src: "Software & parameters", name: "EPI distortion and N/2 ghost", sim: "epi", clue: "Stretched DWI near the sinuses with a half-FOV ghost",
          cause: "EPI's very low phase-direction bandwidth makes it sensitive to inhomogeneity; odd/even echo mismatch creates a ghost.",
          look: "Stretching or compression at air–bone interfaces, and a faint copy shifted by half the FOV.",
          fix: "Parallel imaging, readout-segmented EPI (RESOLVE), DWI planned along the glabella–foramen magnum line, good shimming." },
        { src: "Software & parameters", name: "Partial volume", sim: "pv", clue: "Small detail lost, blurred borders",
          cause: "A thick slice or large voxel contains several tissues and shows their average.",
          look: "Loss of fine detail and poorly defined small structures.",
          fix: "Thinner slices, larger matrix, or 3D acquisition." },
        { src: "Physiological motion", name: "Motion ghosting", sim: "ghost", clue: "Faint repeated copies in one direction",
          cause: "Patient movement, breathing, swallowing or cardiac motion during acquisition.",
          look: "Faint repeated copies of moving structures along the phase direction, or general blur.",
          fix: "Explain and immobilise, breath-hold, respiratory and cardiac gating, saturation bands, faster sequences, PROPELLER/BLADE." },
        { src: "Physiological motion", name: "Flow and pulsation", sim: "flow", clue: "A row of dots along a vessel",
          cause: "Pulsatile blood or CSF changes signal from one TR to the next.",
          look: "A row of dots or ghosts along the vessel in the phase direction, which can mimic a lesion.",
          fix: "Saturation bands above and below, flow compensation (GMN), cardiac gating, swap phase direction." },
        { src: "Fourier transform", name: "Gibbs (truncation)", sim: "gibbs", clue: "Alternating parallel lines near a sharp edge",
          cause: "Too few samples to represent sharp high-contrast edges in the Fourier transform.",
          look: "Alternating bright and dark lines parallel to edges, e.g. cord/CSF, can mimic a syrinx.",
          fix: "Larger phase matrix, smaller pixels, filtering." },
        { src: "Tissue heterogeneity", name: "Chemical shift, 1st kind", sim: "chem", clue: "Bright rim on one side and dark on the other of a fat-surrounded organ",
          cause: "Fat and water resonate about 3.5 ppm apart (~220 Hz at 1.5 T, ~440 Hz at 3 T), so fat is mis-registered along frequency.",
          look: "Bright band on one side, dark band on the other at fat–water borders, e.g. kidneys and vertebrae.",
          fix: "Wider bandwidth, fat suppression, swap frequency direction. It doubles at 3 T." },
        { src: "Tissue heterogeneity", name: "India ink (chemical shift, 2nd kind)", sim: "india", clue: "A black line around organs on GRE",
          cause: "At an opposed-phase TE, voxels containing both fat and water cancel.",
          look: "A thin black outline around organs at fat–water interfaces, in all directions.",
          fix: "Use an in-phase TE or fat suppression. The same effect detects liver steatosis in the liver protocol." },
        { src: "Tissue heterogeneity", name: "Magnetic susceptibility", sim: "sus", clue: "A distorted black void near metal or sinuses",
          cause: "Different magnetisability of tissue, metal and air distorts the local field so spins dephase rapidly.",
          look: "Black signal void with distortion and a bright rim, around metal, braces and air–bone interfaces.",
          fix: "SE/FSE instead of GRE, shorter TE, wider bandwidth, 1.5 T instead of 3 T, metal-artefact reduction (MARS, SEMAC). SWI exploits it to detect haemorrhage." },
        { src: "Tissue heterogeneity", name: "Magic angle", sim: null, clue: "A tendon looks bright on a short-TE image",
          cause: "Highly ordered collagen in tendons and ligaments brightens at about 55° to B0 on short-TE images (T1, PD, GRE).",
          look: "Intermediate signal in a normal tendon (e.g. supraspinatus) that can mimic tendinopathy or tear.",
          fix: "Compare with a long-TE T2 image (TE > 70 ms), where it disappears." }
      ],
      quiz: [
        { q: "In which direction do motion ghosts propagate?", a: ["Phase encoding", "Frequency encoding", "Slice selection", "All equally"], c: 0,
          why: "Phase encoding spans many TRs, so motion errors accumulate there." },
        { q: "Part of the nose appears wrapped onto the back of the head. Cause?", a: ["FOV smaller than the anatomy in the phase direction", "Open room door", "Chemical shift", "Thick slice"], c: 0,
          why: "Aliasing: fix with a larger FOV or phase oversampling." },
        { q: "A bright dotted line crossing the whole image is usually:", a: ["External RF leak (zipper)", "Patient motion", "Partial volume", "Short TE"], c: 0,
          why: "Check the door and devices in the room." },
        { q: "Which sequence is most prone to susceptibility artefact?", a: ["SE", "FSE", "GRE", "All equal"], c: 2,
          why: "No 180° pulse to correct field inhomogeneity." },
        { q: "How do you reduce first-kind chemical shift?", a: ["Wider bandwidth or fat suppression", "Narrower bandwidth", "Higher field", "Longer TE"], c: 0,
          why: "Wider bandwidth means the shift spans fewer pixels." },
        { q: "First-kind chemical shift appears along:", a: ["Frequency encoding", "Phase encoding", "Slice direction only", "No direction"], c: 0,
          why: "The fat–water difference is a frequency difference." },
        { q: "Parallel lines near the cord/CSF border are called:", a: ["Gibbs (truncation)", "Aliasing", "Zipper", "Susceptibility"], c: 0,
          why: "Too few samples at sharp edges; fix with a larger matrix. Can mimic a syrinx." },
        { q: "Which artefact is linked to a long ETL in FSE?", a: ["Blurring", "Aliasing", "Chemical shift", "Zipper"], c: 0,
          why: "Weak late echoes fill the outer k-space lines (module 5)." },
        { q: "A black line around kidneys and liver on opposed-phase GRE is:", a: ["India ink (2nd-kind chemical shift)", "Aliasing", "Gibbs", "Magic angle"], c: 0,
          why: "Voxels with fat and water in opposed phase cancel." },
        { q: "Supraspinatus shows intermediate signal on PD only, not on T2. Most likely?", a: ["Magic angle", "Full-thickness tear", "Zipper", "Aliasing"], c: 0,
          why: "It appears near 55° to B0 on short-TE images and vanishes at long TE." },
        { q: "Irregular dark shading in a pregnant patient's abdomen at 3 T is usually:", a: ["Standing-wave (B1) artefact", "RF leak", "Partial volume", "Motion"], c: 0,
          why: "RF wavelength at 3 T approaches abdominal size. Fix with pads, parallel transmit or 1.5 T." },
        { q: "What reduces vascular pulsation artefact?", a: ["Saturation bands and flow compensation", "Smaller FOV", "Longer TE", "Removing fat-sat"], c: 0,
          why: "Saturation bands null inflowing blood; flow compensation corrects moving spins' phase." }
      ]
    }
  ],

  /* Video series: add each video's id (the part after youtu.be/) to items */
  videos: [
    { series: "Supporting series 1", note: "First episode; continue the series on YouTube.", items: [{ id: "D1ICDk6jkSw" }] },
    { series: "Supporting series 2", note: "First episode; continue the series on YouTube.", items: [{ id: "35gfOtjRcic" }] }
  ],

  books: [
    { t: "MRI in Practice", ed: "5th edition, 2019", by: "Westbrook C., Talbot J.", use: "Core text for parameters and pulse sequences" },
    { t: "MRI from Picture to Proton", ed: "2nd edition", by: "McRobbie D.W., Moore E.A., Graves M.J., Prince M.R.", use: "Intuitive route from images to physics" },
    { t: "The Physics of MRI Made Easy", ed: "Schering AG, 1990", by: "Schild H.H.", use: "Short illustrated introduction to MR physics" }
  ],

  papers: [
    { t: "A Review of MR Physics: 3T versus 1.5T", by: "Soher B.J., Dale B.M., Merkle E.M.", src: "Magn Reson Imaging Clin N Am 15 (2007) 277–290", doi: "10.1016/j.mric.2007.06.002", lec: 3 },
    { t: "High-Field MRI", by: "Cunningham P.M., Law M., Schweitzer M.E.", src: "Orthop Clin N Am 37 (2006) 321–329", doi: "10.1016/j.ocl.2006.05.002", lec: 3 }
  ],

  safetyLinks: [["MRI implant safety list", "http://www.mrisafety.com"]]
};
