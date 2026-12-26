# v6.2.3 — Reliability & Quality Assurance (2026-12-20, published and software-validated)

- Remove unused navigation code and validate public asset dependencies.
- Complete schema-1 backup export, shared 5 MiB UTF-8 limit, bilingual diagnostics, preflight and rollback-aware merge restoration; preserve private data and historical results.
- Canonical landing metadata and 12-page sitemap, bilingual lesson metadata and incomplete-material readiness labels.
- Static and rendered link checks, weekly advisory external link QA, measured performance baselines, targeted Firefox/WebKit tests, axe and Lighthouse.
- Published and software-validated on 20 December 2026 via [PR #7](https://github.com/ovidiudeica/cnc-machining-portfolio/pull/7), merge commit `49b05c678a4c2575cc49e15c0f65525eaeabd99a`. [integrity](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50664253545), [local/published Chromium](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50664253370), [cross-browser/axe/Lighthouse](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50664253363), [link QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50664253392) and [Pages deployment](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50664252108) passed, including published-asset byte comparison. Chromium 53/53 on each target, Firefox 3/3 and WebKit 3/3 locally (112/112 browser tests); axe detected no violations in 11 sampled states, with manual checks outstanding. Schema-1 backup validation and safer merge restoration, public metadata and readiness labels, automated link checks, and measured performance baselines. Exact curriculum blob and historical 26/26 theory results unchanged. See [reliability QA and release evidence](RELIABILITY_QA.md). Automated checks do not constitute full WCAG conformance, real-device testing, search-engine indexing verification or independent CNC competence validation.
- Post-merge link inventory: 308 internal occurrences with no static issues; 38 distinct external URLs (25 reachable, 10 blocked/limited, 3 unverified; zero HTTP 404/410). Published curriculum transfer approximately 92.7 KB including transfer overhead, 552867 decoded bytes. No data split warranted on this evidence alone.

# v6.2.2 — Navigation & First-Time Visitor UX (2026-12-20, published and software-validated)

- Compact horizontal homepage actions; grouped global menu; expandable stage/module/lesson explorer with progress and next lesson.
- Compact/Focus/Full reading, contextual Notes/Quiz/Sources, persistent section selector, adjacent lesson links, bilingual tooltips and visitor orientation.
- Client-side bilingual public search (stage/module/lesson, topic, vocabulary and glossary), exact-title ranking, keyboard dismissal and focus restoration; private notes and practice data excluded.
- [PR #6](https://github.com/ovidiudeica/cnc-machining-portfolio/pull/6) merged as `153f08cdac49497b3cdc35f491f9f45744c91193`; [integrity QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647884317), [local/published Chromium QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647884391) (47/47 on each target), [Pages deployment](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647882331) and deployed-asset byte comparison passed.
- Exact v6.2.1 curriculum blob unchanged (`cb722155c2d0e7a03e6779ea8192531f67dcc2ab`): 4 stages, 24 modules, 192 lessons, historical 26/26. Schema-1 backup retained with added Compact preference; older software may reject that new mode value.
- Lesson 03 measured Compact versus Full height reduction 92.6–92.7% at 320/390/768/1440 CSS px in published Chromium. Human visual review, other browser engines and full WCAG conformance are not established. See [navigation UX release evidence](NAVIGATION_UX.md).

# v6.2.1 — Technical Validation Patch (2026-12-20, published and software-validated)

- AUD-001: signed relative Z and axial boring illustration fixes, tested in EN/RO.
- AUD-002–004: clarify Cartesian versus diameter-mode X, metrology, datum/work/tool offsets, typical process routes, first-off versus FAI and conformity decisions.
- AUD-005: 28 targeted lesson-reference entries (22 distinct sources), scoped documentary review metadata and bilingual reference display.
- [PR #5](https://github.com/ovidiudeica/cnc-machining-portfolio/pull/5) merged as `d39931b4e3b7dffe270792ba43c1ff2ae64dde6f`. Pre-merge integrity and browser QA (23/23) passed; main [integrity](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50639440850), [local/published Chromium](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50639440880) (23/23 each), [Pages](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50639439254) and deployed-asset comparison passed.
- All historical scores (26/26), 24 modules, 192 lesson IDs and all other 189 lesson objects unchanged. Schema-1 local backups retained. Documentary and software acceptance only; independent human CNC review and practical validation remain pending.

# v6.2 — Learning Experience (2026-12-20, published and validated)

- Curriculum-derived dashboard and next/last lesson links; historical theory scores separated from private practice evidence.
- Due-based Revision Centre, stable-ID Mistake Notebook with explicit deletion, and Knowledge Retention Tracking.
- Full reading, section navigation, print mode, and per-lesson view preferences with schema-1 backup compatibility.
- Responsive and keyboard improvements, EN/RO regression, deterministic quiz tests and published-asset parity checks.
- [PR #4](https://github.com/ovidiudeica/cnc-machining-portfolio/pull/4) merged as `2e78fae616bda302e61a461dc678962c09ea473f`; [integrity QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630547148), [local/published browser QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630547231) (19 tests passed on each target), and [Pages deployment](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630545952) passed.
- Curriculum and historical assessments unchanged; private data stays in the browser. Independent technical verification and comprehensive accessibility conformance review remain outside automated release acceptance.

## v6.1.1 — Reliability Patch (published)

- Due-based review scheduling, safer backup URL validation and review answer migration.
- Preserve selected exercise inputs during language changes within the page session.
- Branch-aware browser QA, expanded public page smoke tests and synchronized asset cache identifiers.
- Published on 2026-12-20; integrity and local/published browser QA passed. Historical assessments unchanged.

# Version 6.1 — 2026-12-20

- Stable review IDs and explicit repeated practice metadata.
- Conceptual simulator corrections and native modal accessibility.
- Local JSON backup with validated merge restore.
- Expanded regression tests and deployed-file comparison.
- Published-site and local Chromium QA passed (six tests each); integrity QA passed. Historical theory assessments unchanged.

# Version 6.0 — 2026-12-20

- Adaptive bilingual study guides and nine initial learning tools for lessons 01–03.
- Preserved historical theory assessments and existing simulations.
- Automated integrity and desktop/mobile Chromium QA passed on development branch.

# Change history

## 5.8 — Maintenance baseline (2026-12-19)
- Remove unreachable quiz reset code and validate stored quiz permutations.
- Preserve local storage namespace and prefer current in-memory state.
- Refresh README, maintenance guidance and regression checks.
- Preserve all learning data and historical assessments.
- Release candidate pending deployment and browser acceptance.

## 5.7
Local study workspace, randomised quizzes, skill mappings and automated QA.

## 5.6–5.6.2
Reusable simulations, projected 3D geometry and mobile workflow alignment.

## 5.0–5.5
Four-stage curriculum, individual lesson routes, bilingual learning standard, interactive practice, catalogues and partial QA.

## Earlier versions
Initial portfolio, technical library and documented theory assessments. See commit history for details.


## V7.1.04 — Permanent evidence acceptance (2026-12-26)
HP-01–11 PASS; owner visual acceptance EN/RO desktop/mobile 4/4 granted. HP-12 evidence and documentation accepted, formal closure conditional on documentary CI. Isolated draft PR #9, branch v7.1-design-system only. Software SHA 3bc8e89dc5f4f519f13c54f796fa6b65979c7f49: PR CI 9/9, push 2/2, Candidate Playwright 168/168 including HP 10/10, GS 10/10, DS 10/10. Evidence workflow SHA 93834ca471798ccf8eb1903da703da654dace8cf, run 51952860903, job 160628444343; candidate tree fb0c014fc51b0f4a23471c38d1312757de9dec65. Visual evidence 4/4, allowlist 133/133, 40 contrast measurements minimum 7.4195, focus and reflow passed, zero page errors; scoped checks only, not comprehensive accessibility certification. No deployment.
Permanent Drive folder: https://drive.google.com/drive/folders/1RW6kdG_avuGt5AVs2LiVRgeP-_4kK4Ye . Artifact 17913846671, 308771 bytes, SHA-256 ceb3b65e71957d8a06a446760b772801d3bbab09cde95891d06fa525c8c67726. Prior recorded binary verification 6/6 (ZIP, four PNGs, manifest) retained without rerun. Newly downloaded QA archive logs_140440194364.zip (Drive ID 16lvz-N-ztSd_dQWiivC-qkJkIRfZnDEF), 29323 bytes, SHA-256 3e5f4f04d41af2d45cde33f61da1960b1ffddb42f496cce4f4e69ba5db40d587; ZIP CRC passed, log content matches workflow and software SHA, 4/4 visual evidence, 133/133 allowlist and artifact ID/size. Log hash is local archival fingerprint, not independent provider digest. Inventory 7/7. See [Homepage acceptance](V7_1_04_HOMEPAGE.md).
GS-01–08 accepted; Feature Freeze active (narrow completed Homepage exception), SIM-01–14 preserved; GTH-08 OPEN, B32 PARTIAL, FA-01–03 HOLD, FA-04 NOT GRANTED; historical gates 6 R/18 P/15 O/1 U/1 U-Blocked unchanged; B02/B03 residuals reserved for Codex; 12.10 OPEN, 12.11 NO-GO. V7.1.05 not started. No software changes, merge, main, Pages, settings or publication authorized.
