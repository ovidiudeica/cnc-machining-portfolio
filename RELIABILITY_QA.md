# v6.2.3 — Reliability & Quality Assurance

Approved maintenance scope, 2026-12-20. Stable release baseline: `5b6e51cd890cca4fb47555b11d536ff04dfa5a2e` (v6.2.2), curriculum blob `cb722155c2d0e7a03e6779ea8192531f67dcc2ab`. Development branch: `reliability-qa-v623`. No change to learning content, historical assessment, public routes or existing local storage schema during this maintenance release. Baseline: 4 stages, 24 modules, 192 lessons, 3 completed theory lessons (26/26), 117 reference and 72 planned lessons. Lesson 04 content development is a separate learning milestone after maintenance.

## Audit evidence and priorities

The released v6.2.2 integrity, Pages and Chromium local/published workflows passed (50648551586, 50648549714, 50648551456; 47/47 each browser target). Audit inspected pinned source, public asset inventory and curriculum links; a new direct visual browser audit was unavailable. 104 internal curriculum link occurrences (34 distinct) resolved to existing source routes/anchors by static comparison; 34 distinct external destinations have not been tested live. The backup audit reproduced silent partial export using synthetic corrupt storage and identified mismatch between export and restore limits. Dashboard/training absent from sitemap and missing description/canonical metadata. No new critical public-site crash established. Independent CNC validation, real-device usability and full accessibility conformance remain outside the evidence.

| Stage | Scope and acceptance |
| --- | --- |
| 01 | Repository and code cleanup: remove confirmed unused code, consistent asset references, automated dependency inventory; retain existing routes and data. |
| 02 | Data protection: export must not silently omit records or claim success for a backup that restore rejects; preserve schema-1, merge semantics and existing keys; test corrupted/oversized data, storage failure, rollback, valid round-trip and user-facing bilingual status. Avoid automatic deletion or truncation of private records. |
| 03 | SEO and visibility: sitemap coverage of 12 public landing routes, appropriate canonical/description/title metadata, individual lesson title and truthful reference/planned status; avoid indexing incomplete content as complete coursework. |
| 04 | Link integrity and performance: static internal routes/anchors, external link checks with timeout and clear distinction between broken and blocked/unverified; measure actual load metrics before deciding whether modular data loading is justified. |
| 05 | Cross-browser and accessibility QA: retain Chromium suite, add Firefox/WebKit checks (account for unsupported device emulation where relevant), automated accessibility and Lighthouse evidence, keyboard/touch and both languages; do not assert full WCAG compliance. |
| 06 | Controlled release: all required gates pass on a pinned candidate, exact curriculum blob, PR and merge tree verification, post-publication asset parity and QA, documentation closeout and owner-confirmed branch cleanup. |

## Stage 01 — Repository & Code Cleanup

- Audited all 12 public HTML files, active browser scripts, curriculum, CSS and test files for navigation.js references; none found outside the legacy file itself. Removed obsolete navigation.js (superseded by shell.js); historical Git versions remain available.
- Removed the unused training.js card helper (only its declaration existed), with no change to lesson rendering or explorer. Retained shared training-grid styles because homepage uses them. Refreshed training.js cache key; aligned dashboard language.js and training adaptive.js query versions with existing references to the identical assets. No dependencies added.
- Added routine integrity checks for local script/style existence, duplicate loading, shared dependencies, cache-key consistency and orphan top-level browser scripts. Retained original 47 Chromium tests. The release-only exact curriculum comparison now also runs on the v6.2.3 branch/PR, not on future approved study progress in main.
- QA pending; main and website unchanged. No claims of a completed new live visual audit.

## Stage 02 — Data Protection & Backup Reliability

- Stage 01 integrity (50657579947) and Chromium (50657579943; 47/47) passed.
- Complete schema-1 export now refuses malformed JSON, unreadable storage, invalid/duplicate/oversized records and backups exceeding 5 MiB of UTF-8 JSON. Export uses compact JSON and the exact same validation/size limit as restore. Diagnostics name affected record keys (up to five plus total), never values. Current-session values still win over valid stored records, including failed writes, but corrupt or unreadable storage cannot silently produce a partial export. No auto-delete, truncation or mutation of damaged records. An invalid record blocks the normal backup until resolved; this patch does not automatically recover corrupt data or create a forensic raw export.
- Restore validates before confirmation/writes, reads all original records before mutation, rolls back attempted writes on error, distinguishes incomplete rollback, and only updates session memory after success. Tightened last-route backslash/control-character rejection and non-finite value validation. Existing keys, schema, merge semantics and private local storage preserved.
- Bilingual user feedback for corruption, size, invalid format, inaccessible storage and rollback; success indicates validated record count. Unit tests use isolated fault-injected storage, verify multibyte byte limit, preserved existing data, unsaved session values, round trip and rollback. Two additional Chromium regressions cover corrupted exports, EN/RO diagnostics, invalid/oversized imports and oversized records. Existing export/download/restore regression retained.
- No curriculum or production changes; QA pending.

## Stage 03 — SEO & Professional Visibility

- Stage 02 integrity (50658055319) and Chromium (50658055328; 49/49) passed.
- Added description, canonical and Open Graph metadata to training and dashboard landing pages; sitemap now lists all 12 canonical public landing URLs. Added sitemap/robots byte parity to the published gate.
- Training browser title, description, canonical and Open Graph metadata derive from the actual stage/module/lesson and current EN/RO language, not private local data. Canonical URLs normalize query order and remove hash. Invalid routes and unfinished planned/reference-summary lesson pages request noindex,follow after JS rendering; completed theory and substantive reference pages remain discoverable. Sitemap deliberately contains landing pages rather than 192 lesson routes. Client-rendered metadata and indexing directives depend on crawler rendering; no claim of search-engine indexing/rank or guaranteed social previews. No search-console submission performed.
- Added readiness labels to homepage, dashboard and explorer next-lesson links and clearer reference-summary status on lesson pages, without changing status values or the recommendation order. Lesson 04 remains a short reference; full lesson is a separate learning milestone. No practical qualification is implied.
- Added static 12-page metadata/sitemap integrity assertions and two Chromium regressions for language, canonical deep links, incomplete/invalid routes and next-lesson readiness. Existing 49 tests retained. QA pending; main unchanged.

## Stage 04 — Link Integrity & Performance

- Stage 03 integrity (50658723432) and Chromium (50658723424; 51/51) passed.
- Added standalone static link validation for curriculum URLs and literal public HTML href/src attributes, file existence, training hierarchy and known static/dynamic anchors. Routine integrity runs it offline; actual distinct curriculum internal routes also receive a Chromium rendered-destination regression. Existing search-index route validation remains.
- Added Link QA workflow (release branch/main relevant pushes, manual, weekly Monday 06:17 UTC on default branch). External URLs deduplicated across curriculum and HTML, bounded four concurrent GET requests with 12-second timeout, redirects followed, response bodies cancelled. Report distinguishes reachable HTTP 2xx, HTTP 404/410, blocked/rate-limited and unverified responses. External failures are advisory and must be manually reviewed before replacing any source; HTTP reachability does not prove technical validity or detect every soft-404. JSON evidence is retained in Actions artifacts. No automatic replacement or deletion of curriculum references.
- Added performance baseline regression for homepage, dashboard, explorer and lesson 03 at 390/1440 CSS px, fresh browser context for each sample. Records observed ready time, navigation timing, observed LCP when supported, decoded and transfer bytes, resource counts, data requests and DOM size. Logs and attachments are lab measurements, not field Core Web Vitals or Lighthouse scores. No arbitrary timing threshold and no architectural split before evidence review. Retained existing 51 browser tests; now 53. No production or curriculum change. Results pending.
