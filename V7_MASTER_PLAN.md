# v7.0 — Unified CNC Learning & Knowledge Platform
Status: draft; production implementation blocked until feasibility gates pass.
Baseline: documented v6.2.3, main/docs, native HTML/CSS/JS/JSON. Existing QA asserts historical personal scores in public JSON; migrate those assertions to synthetic fixtures, not weaken them. Historical public exposure cannot be undone by hiding UI.
## Requirements
P01 Three centres: About Me, CNC Training, Technical Library.
P02 Uniform cards within each family; complete rectangular navigation grids; no filler or curriculum changes. Prefer 12, use exact divisors for other counts, one column for prime counts if necessary; test responsive and filtered results separately.
P03 Public educational content and LinkedIn/GitHub links; private personal results, journal, roadmap, certificates by default. No personal payload in public repository, search index, logs, assets or caches. Public history remediation requires separate reviewed procedure; no force push.
P04 Remove personal notes and independent mistake notebook UI only after migration; preserve backup compatibility. No duplicate CV/contact/academic diploma.
P05 Mastery requires every mandatory criterion correct, not average or mere publication. Missing evidence never green. Unlimited retries, best and latest separate, retention separate; practical competence requires actual evidence.
P06 No short descriptions on navigation cards; accessible labels and relevant metrics only.
P07 ChatGPT is primary study workspace; website is durable reference and evidence, not duplicate authoring tool.
P08 Publish finalized validated lessons/projects individually, public and private packages separated.
P09 Stable IDs, bilingual content, crosslinks, versioned private learning manifest.
P10 Global search across public content, EN/RO synonyms, diacritics, codes, formulas, deep links; private search isolated.
## Stages and gates
00 Inventory baseline files, routes, schema, storage, dependencies, CI and historical exposure; snapshot hashes.
01 Define route map, data contracts, threat model, requirements traceability.
02 Test synthetic proof of concept for privacy, mastery, grid, search and import; choose private storage/auth only after feasibility. No real private data in public branch.
03 Migrate personal data securely, verify backup/restore and authorization, public payload allowlist. If secure destination unavailable, stop.
04 Shared design tokens and card components; 320/390/768/1440 widths, EN/RO, keyboard and long titles.
05 Shell/navigation, preserve all existing routes and query IDs.
06 About Me widget and 12-card centre; public shell no personal metrics; authenticated records only.
07 Training stage/module/lesson matrices; six lesson sections Theory, Visual Lab, Exercises, Assessment, Revision, References. Preserve interactive tools and print.
08 Library categories grow from validated content; no fabricated records.
09 Search index, ranking, bilingual aliases, exact codes, section anchors and related resources.
10 Mastery and private records, improvement filter, revision and retention; preserve historical evidence without inventing mastery.
11 Publication package and private manifest, idempotent imports, version checks, validation and rollback.
12 Full regression, privacy negative tests, accessibility, browser and device checks, performance and link integrity. All mandatory gates pass before merge.
13 PR review, merge, Pages deploy, published asset parity, smoke tests; rollback to privacy-safe release only.
14 Remove obsolete code/assets/routes only with verified replacements; preserve history and backups, document QA evidence, delete merged temporary branch only after reachability and checks. Never delete main.
## QA gates
- Baseline 4 stages/24 modules/192 lessons; stable IDs and bilingual content unchanged except approved milestones.
- No public personal data in HTML, JSON, JS, search, direct URLs or CI artifacts. Unauthorized requests denied at data boundary, not CSS. Audit Git history separately; no promise to erase third-party copies.
- Synthetic mastery tests: missing/partial/failed/100%, mixed criteria, retries, best/latest, practical distinction.
- Grid tests: exact counts, responsive columns, no clipping, no filler, long EN/RO titles.
- Search tests: exact title/code, Romanian accents and aliases, section links, no private results, empty queries.
- Import tests: duplicate, malformed, version conflict, partial failure, rollback, backup migration.
- Existing node QA, link integrity, Chromium local/published, Firefox/WebKit, axe, Lighthouse, manual keyboard and real-device checks; no full WCAG claim.
- Release blocked by any failed mandatory test or unverified private storage. Record actual results, not assumed pass.
## Decisions pending
Private storage/auth provider and owner setup; historical exposure remediation; exact grid breakpoints and category counts; full baseline inventory. No production changes authorized by this draft alone until gates pass.
