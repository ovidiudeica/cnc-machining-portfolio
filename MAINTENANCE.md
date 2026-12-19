# Living Portfolio — maintenance

The public site reads `docs/data/portfolio.json`. Update this file after each approved milestone; do not edit the homepage to add routine records. Keep English and Romanian text together as `{ "en": "...", "ro": "..." }`. Use stable unique IDs for courses and projects. Journal dates use ISO YYYY-MM-DD. Status values: identified, planned, in-progress, completed, certified, on-hold, under-consideration, archived, not-assessed. Never mark completion without the learner's confirmation. Distinguish theoretical learning, simulation and supervised practical work. Store original technical files in existing repository folders; do not publish confidential employer information or copyrighted course materials. Update the private Google Drive master plan separately. GitHub Pages deploys from main/docs.

Archive discontinued modules without deleting the learning history. Keep private documents in Google Drive.

## Language policy

All repository documentation, technical notes, README files, code comments, commit messages and file names must be in English. Bilingual English and Romanian content is reserved for the public website and its localisation data.

## Current implementation

Static HTML/CSS/JavaScript with JSON data, no build dependency. Jekyll migration and individual detail pages are optional future work. Browser and deployment checks are required after changes.


## Modular pages (v2.0.7)
All nine dedicated pages and the homepage share docs/shell.js, docs/language.js and docs/style.css. Section pages use docs/sections.js and docs/data/portfolio.json. Skills use docs/skills.js. Update modules, programs, glossary, exercisePlans and existing record arrays in the JSON file; keep planned work separate from completed records. Records may include bilingual title/body, status, code and links (title and URL). Never publish illustrative examples as completed work. Browser-test both languages and mobile navigation after changes.


## v2.1.0
Language preference persists in session storage. Update trainingPhase in portfolio.json as training progresses. Module lessons accept bilingual title/body and links. All pages include canonical URLs, descriptions, Open Graph metadata and no-script navigation. Keep sitemap.xml aligned with published routes. The robots.txt file is project-local; host-root robots policy is controlled separately. Browser interaction and visual regression testing remain outstanding.


## v2.2.0 — Technical content architecture
Section records support optional stable id, bilingual title/body, course, module, mode, difficulty, control, objective, material, strategy, result, conclusion, issuer, credentialType, issued, image (url and bilingual alt), skillIds and links. Glossary definitions use bilingual definition objects. Lessons may have stable ids and links. Use skillIds to link to skills.html#<skill-id>; skill evidence links can point back to record or lesson anchors. Code records support syntax highlighting and NC download for learning purposes only; they are not approved machine programs. Filters currently use one section-specific field plus search. Do not add unverified achievements. Visual and interactive testing is outstanding.


## v2.3.0 — QA
Static review verified JSON parsing, 22 unique skill IDs, valid category references and levels. Corrected locale-stable filter values, accent-insensitive search and alphabet matching, lesson expansion state, malformed fragment handling and duplicate planned exercise suppression. Level 4 requires assessed physical CNC machine practice. Public URL extraction is not equivalent to interactive or visual browser testing. Desktop/mobile, keyboard interaction and performance checks remain pending.


## v4.0 — Professional development programme

The agreed progression is CNC Operator, CNC Setter, CNC Programmer, then CAD/CAM Programmer. `trainingStages` defines learning modules, provider options and assessment gates. Stage 1 is in preparation; no coursework, practical competence or certification is implied. Advance based on documented evidence, not elapsed time. Shared modules may be revisited at increasing depth. Advanced machining remains a later specialisation.
