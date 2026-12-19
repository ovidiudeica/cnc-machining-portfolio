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
