# MRI: From Basics to Applications

An interactive MRI course site for undergraduate students, by Dr. Abdullah Asiri, Consultant in Neuroimaging and MRI.

**Live site:** https://dr-alasmy.github.io/mri-course/

## What is inside
- **10 modules**, each a fully designed interactive page built from the course slides (sections, diagrams, live widgets, think-first prompts), a recap and a confidence-based self-check. The original slides stay available as an optional PDF link.
- **Self-check with confidence**: students answer, then say how sure they are. Results form an understanding map (mastery, fragile, misconception, known gap) and a "My understanding scan" page that shows each module as an MRI slice.
- **Live proton simulation**: B0, Larmor frequency, flip angle, RF pulse, relaxation and FID.
- **Lab**: image weighting (TR/TE) on a model brain, STIR and FLAIR, scan-time calculator, artefact simulator with a "spot the artefact" game, and MR safety sorting.
- **Protocol console** for modules 6–8 (brain, spine, chest, abdomen, limbs), summarised from mrimaster.com, with a challenge mode.
- **Artefact guide** for module 10: 17 artefacts by source, with cause, appearance and fix.
- Supporting videos, textbooks and papers.

## Editing content
Module page content lives in `data/lessons.js`. Other text lives in `data/content.js` (modules, key points, questions, videos, references) and `data/protocols.js` (scan protocols). Edit those files on GitHub and the site updates within a minute or two.

- Add a question: add `{ q: "...", a: ["...", "...", "...", "..."], c: 0, why: "..." }` to a module's `quiz` list (`c` is the index of the correct answer).
- Add a video: add `{ id: "YOUTUBE_ID" }` to a series' `items` list.

Student results are kept only in each student's own browser.

Physical values in the simulations are approximate and for teaching only.
