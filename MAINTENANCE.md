# Maintenance — v6.2.1 baseline

GitHub Pages publishes main/docs. The website uses native HTML, CSS, JavaScript and JSON without a build dependency.

## Content and evidence
Update docs/data/portfolio.json after approved learning milestones. Preserve stable IDs, bilingual en/ro fields, public routes and historical assessments. Keep planned, theoretical, simulated and supervised practical achievements distinct. Never infer certification or physical competence. Keep private and employer-confidential material outside the public repository. Archive discontinued content rather than deleting learning history.

## Components
shell.js and language.js provide navigation and localisation; portfolio.js renders the homepage; sections.js and skills.js render catalogues and skills; training.js renders stage/module/lesson routes; interactive.js, simulation.js, adaptive.js and study.js provide practice and local study features; dashboard.html and dashboard.js aggregate curriculum progress and local review evidence. Preserve the cnc-study-v57: storage namespace across releases. See [adaptive learning](ADAPTIVE_LEARNING.md), [simulation standard](SIMULATION_STANDARD.md) and [learning experience](LEARNING_EXPERIENCE.md).

## Release checklist
Run node tests/qa.mjs and confirm GitHub Actions. Check public deployment, desktop/mobile, keyboard interaction, both languages, quiz reset and scoring, notes and history, calculators, links and print mode. Verify technical sources independently. Static checks are not browser or machining validation. Update CHANGELOG.md and asset versions when changed. Do not delete legacy routes without verified replacements. Keep documentation and commit messages in English. Review maintenance at module completion.

## v6.2 data and release safeguards

- Preserve schema-1 backup compatibility and the `cnc-study-v57:` prefix. Local notes, quiz history, review schedules, mistake records and view preferences are private. Export before restoring; backups are unencrypted and merge matching keys rather than replacing all storage.
- Do not conflate self-assessed reviews, local practice quiz results or historical theory assessments with measured retention or practical competence.
- Run integrity QA and Chromium local QA before merging a release branch. After merge, verify Pages deployment, local and published browser jobs, and the byte comparison of deployed assets (including dashboard HTML/JS).
- Review 320/390/768/1440 CSS-pixel layouts, English/Romanian, keyboard focus, modal close, quiz retry, section selection, printing and backup migration. Automated checks do not establish full WCAG conformance.
- Before deleting a temporary branch, confirm its commits are reachable from main and no unresolved release checks remain. Keep the merge commit and QA evidence links in the changelog.

## v6.2.1 technical validation safeguards

- See [technical audit](TECHNICAL_VALIDATION.md) for the scope, source-to-claim register, corrections and release evidence. Keep documentary review labels scoped to the actual lessons reviewed; do not imply independent human or practical approval.
- Preserve signed relative tool-axis conventions, stable quiz/review IDs and historical assessments. Run geometry and bilingual regression checks when modifying simulations or content.
- The release-specific `node tests/technical-patch-baseline.mjs` comparison requires a full-history checkout of the v6.2.1 release. It is not a permanent gate on new approved study milestones.
- Temporary branch `technical-validation-v621` is fully merged; remove only after documentation-closeout checks complete and the owner confirms deletion. Never delete main.
