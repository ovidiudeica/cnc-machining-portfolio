# Maintenance — v5.8 baseline

GitHub Pages publishes main/docs. The website uses native HTML, CSS, JavaScript and JSON without a build dependency.

## Content and evidence
Update docs/data/portfolio.json after approved learning milestones. Preserve stable IDs, bilingual en/ro fields, public routes and historical assessments. Keep planned, theoretical, simulated and supervised practical achievements distinct. Never infer certification or physical competence. Keep private and employer-confidential material outside the public repository. Archive discontinued content rather than deleting learning history.

## Components
shell.js and language.js provide navigation and localisation; portfolio.js renders the homepage; sections.js and skills.js render catalogues and skills; training.js renders stage/module/lesson routes; interactive.js, simulation.js and study.js provide practice and local study features. Preserve the cnc-study-v57: storage namespace across releases. See the learning and simulation standards.

## Release checklist
Run node tests/qa.mjs and confirm GitHub Actions. Check public deployment, desktop/mobile, keyboard interaction, both languages, quiz reset and scoring, notes and history, calculators, links and print mode. Verify technical sources independently. Static checks are not browser or machining validation. Update CHANGELOG.md and asset versions when changed. Do not delete legacy routes without verified replacements. Keep documentation and commit messages in English. Review maintenance at module completion.
