# Navigation & First-Time Visitor UX — v6.2.2

## Stage 01 — UX architecture and navigation audit

Date: 2026-12-20. Baseline: `826eea76a362aa359d289e583ec61ad84f0e8819` (published v6.2.1). Development branch: `navigation-ux-v622`. This patch changes presentation and navigation, not the CNC curriculum, assessments or documentary review scope.

### Evidence and current architecture

The owner supplied a mobile homepage screenshot showing two vertically stacked calls to action and a large gap before the hero. The following findings come from that screenshot and inspection of the pinned repository source, not from a new instrumented browser audit or user study.

| ID | Existing implementation | Observed problem / risk | Target |
| --- | --- | --- | --- |
| UX-01 | index.html places Learning Dashboard and Open CNC Training in separate paragraphs; hero has additional vertical padding. | Repeated vertical whitespace before the page introduction. | Two compact equal-width links in one row at 320 CSS px and above; accent primary CNC Training, outlined Dashboard; icons and short bilingual labels. Reduce excess hero spacing without removing author content. |
| UX-02 | shell.js already provides an accessible native dialog, expandable navigation groups and language selection. | Existing categories separate related learning resources; a new visitor needs clearer entry points. | Reorganise existing routes under Home, CNC Training, Technical Library and Professional Portfolio; preserve About author, language controls, current-page indicator and dialog focus return. |
| UX-03 | training.js renders stage, module and lesson card grids on separate query-string routes. | Navigating multiple levels requires page changes and scrolling. | Expandable stage → module → lesson explorer with concise progress/status and direct links; current path expanded; other branches collapsed by default. Preserve individual routes, stage prerequisites, assessment gates and resources. |
| UX-04 | study.js groups lesson DOM by headings, provides Full reading and Section by section (focus), and a full contents disclosure. New visitors default to Full. | Long initial page; section chooser is visible only in focus mode; repeated headings and tools compete for attention. | Reuse existing grouping and DOM, default new users to Compact, keep Full/Focus, show collapsed section titles and open Overview initially. Preserve existing saved Full/Focus choices, content, controls and notes. |
| UX-05 | Breadcrumb exists but omits the current lesson; previous/next lesson links are at the end. Global header is sticky. | Finding a particular tool or leaving a long lesson requires scrolling. | Complete breadcrumb, adjacent lesson links near top and bottom, persistent quick navigation with labelled jump selector and context-sensitive Notes/Quiz/Sources shortcuts. Avoid a second oversized sticky header. |
| UX-06 | Dashboard already computes curriculum and next lesson from data. No global search in shell. | First-time visitors may confuse training overview with personal progress and struggle to locate a topic among 192 lessons. | Brief bilingual orientation, shared data-derived next link, local search over stage/module/lesson titles, public topic text/titles and vocabulary; result links deep-link only to real targets. No private data indexing. |
| UX-07 | Existing responsive, focus, modal, print, backup and bilingual regression coverage; 23 Chromium tests per target on v6.2.1. | New disclosures, sticky controls, search and mode values can regress accessibility or saved state. | Expand automated checks, visual screenshots and public asset parity; no blanket WCAG claim. |

### Route inventory (all retained)

- Home: index.html and ./; About author anchor.
- Training: training.html, ?stage=STAGE-0N, &module=ID, &lesson=ID; existing topic hashes, prerequisites and previous/next links. Four stages, 24 modules (10/5/4/5), 192 lessons. Stage 01 next reference lesson: intro-04 (Process planning).
- Dashboard: dashboard.html with current study links, Revision Centre, Mistake Notebook and Knowledge Retention Tracking.
- Technical Library: fundamentals.html, programming.html, glossary.html, exercises.html.
- Professional Portfolio: roadmap.html, journal.html, projects.html, skills.html, certificates.html.

### Approved interaction architecture

Homepage: two links, same row, visible short labels (Dashboard / Panou de studiu; CNC Training / Formare CNC). Training is the primary action, not an instruction that prior study must restart. Use decorative inline SVG icons with aria-hidden, text names and touch-friendly target sizes; no external icon dependency.

Training explorer: native disclosure controls and genuine route links, not navigation attached only to a click handler. Show stage/module progress derived from portfolio.json; distinguish completed theory, reference and planned. Expand selected path when visiting a route. Keep descriptions, prerequisites and links accessible without forcing all cards open. On desktop use available width; mobile uses the same hierarchy, not a separate duplicate tree.

Lesson interface: extend existing study.js lessonView rather than create parallel rendering. Maintain stable heading IDs (topic-N, study-section-N, study-personal-N, overview), deep-link handling and textarea/review keys. Compact uses disclosure summaries for actual existing groups; Overview open initially, users can open other groups, and jump links reveal the target. Focus shows one group; Full reveals all. Move between modes without destroying live form state or cloning interactive panels. Full printing must reveal all printable content independent of current mode and restore the screen state afterward; preserve intentional privacy exclusions. Retain expanded illustration modal lifecycle and focus.

Navigation: desktop persistent section index where space permits, mobile compact disclosure or selector; use one shared navigation model, not competing overlays. Keep previous/module/next links available near lesson start and end, with boundary-safe behaviour. Short labelled shortcuts only where a corresponding section exists; no inert Notes/Quiz/Sources control. Use tooltips as supplemental information, accessible on focus and hover, not the sole label or the only mobile explanation. Ensure focus and hash targets are not hidden by sticky UI.

Search: static, bilingual, client-side, based solely on public portfolio data. Normalize case and diacritics, handle empty/no-results states, cap displayed matches and show contextual breadcrumbs; keyboard-operable results and clear close/return focus. Link to existing lesson/topic IDs and glossary route where appropriate; never index local notes, revision answers or backup data. No external search service.

### State and compatibility contracts

- Keep `cnc-study-v57:` and schema-1 backup envelope. Existing Full/Focus saved values remain valid. Extend the current view record validator to accept Compact, keeping the same two-field shape (mode, section); no mass storage rewrite. A fresh visitor defaults to Compact; existing valid preferences take precedence. Legacy v6.2.1 software is not guaranteed to import a new Compact preference on rollback; explicitly test and document this boundary.
- Keep stable lesson, quiz/review, section and local note IDs; do not reorder stored response indices. Existing language-switch and quiz retry behaviour must continue working. Local data remains private.
- Do not edit docs/data/portfolio.json for this UX release. Check its exact baseline blob identity before merge; preserve all 192 lessons, 24 modules, historical scores 6/6, 10/10, 10/10, attempts and journal. No practical qualification inferred.
- Maintain all current public routes, hash anchors and no-script fallback links. No third-party framework or service required.

### Delivery stages and release gates

| Stage | Deliverable | Acceptance checks |
| --- | --- | --- |
| 01 | UX architecture and navigation audit | Pinned baseline, route/state inventory, scope, testable acceptance criteria, isolated branch. |
| 02 | Homepage & Global Menu | Equal row CTAs at 320/390/768/1440 CSS px in EN/RO, correct links and short visible labels; reduce whitespace; all navigation destinations retained; keyboard/dialog focus. |
| 03 | Training Explorer | All stages/modules/lessons reachable, active path expanded, route validation and status/progress parity; preserve prerequisites and stage-specific resource links. |
| 04 | Compact Lesson Interface | Compact default on fresh session; old Full/Focus preserved; disclosure, focus, full, deep links, mode changes and print preserve content/state; backup validator supports Compact. |
| 05 | Quick Navigation & Tooltips | Context-aware section jump, visible labelled shortcuts, complete breadcrumb, adjacent lesson links, keyboard focus and sticky offset without obscured content. |
| 06 | Global Search & Visitor Orientation | EN/RO local search, diacritic normalization, correct links, keyboard, empty/no results, no private indexing, clear first-time entry points. |
| 07 | Responsive, Accessibility & Regression QA | All old tests retained or updated only for intentional defaults; new tests at 320/390/768/1440 EN/RO; no overflow, 44px target where feasible, no focus traps/obscured targets, reduced motion, backup compatibility and exact curriculum comparison. Capture screenshots; record limitations. |
| 08 | Controlled Merge & Publication | Only merge pinned passing head; verify main tree, local/published Chromium, byte equality of all changed deployed assets, Pages deployment, update release documentation, then owner cleanup of branch. |

### Scope control

Stage 01 is documentation only; no production assets or curriculum changes. Design direction approved by owner; exact responsive thresholds and control wording may be refined during implementation and recorded. The screenshot and source review identify plausible usability issues; no quantified scroll reduction or accessibility conformance is claimed until measured. Do not delay the actual CNC study with unrelated feature expansion.

## Stage 02 — Homepage and global menu

- UX-01: replaced the two paragraph-wrapped homepage actions with a two-column grid (equal tracks, 44px minimum targets). Dashboard remains outlined; CNC Training is the filled primary link. Labels use short EN/RO text spans to preserve decorative SVGs during language changes. Reduced hero top padding and mobile grid gap, retaining the author card, introduction and all destinations. No icons depend on hover.
- UX-02: retained the native navigation dialog and reorganised its existing links under Home, CNC Training, Technical Library (including exercises), Professional Portfolio, and About author. Added decorative icons to top-level links/summary labels; text remains visible. Preserve native disclosure, active page and Escape/focus return.
- Updated shared shell.js/style.css cache identifiers across all 12 public HTML pages to prevent mixed cached presentation. No curriculum changes.
- Added four viewport browser regressions (320/390/768/1440), each covering EN/RO, equal width/same row, minimum target height, hero spacing, no page overflow, link destinations, icon persistence, menu grouping/route inventory and keyboard dialog lifecycle. Screenshots are generated by QA for review; quantitative whole-page scroll reduction is not asserted yet.
- Stage 01 integrity and browser QA passed (50642065903, 50642065893). Stage 02 implementation awaits new QA. No merge or public deployment.

## Stage 03 — Training Explorer

- Replaced catalogue grids (overview, stage and module routes) with a single hierarchy of native stage/module disclosures and direct lesson links. All existing routes and lesson rendering remain intact. Stage and module pages retain their heading and scoped progress. The active path opens by default; on the overview the next recommended lesson's stage/module opens. Manual disclosure choices survive language changes on the same page.
- Each stage/module shows completed/total theory counts. Each lesson retains its status and historical score, plus an optional description. A next-recommended link derives from curriculum order rather than a hardcoded lesson. Stage descriptions, assessment gates, prerequisite module links and programming/project resources remain accessible.
- Added responsive CSS scoped to the explorer and updated style cache keys on all 12 pages, training.js cache key on training.html. No curriculum or private storage changes.
- Added four viewport browser tests verifying exact ordered lesson IDs, statuses and hrefs against the data, 4/24/192 hierarchy, initial expansion, EN/RO, no overflow, keyboard disclosure, language retention, stage prerequisites, active route, direct lesson navigation and invalid-route behaviour. Screenshots captured by the test run.
- Stage 02 integrity and browser QA passed (50642484179, 50642484223). Stage 03 QA pending. No merge or public deployment.

## Stage 04 — Compact Lesson Interface

- Extended study.js lessonView with Compact as the default for a fresh lesson, retaining existing Full and Focus preferences. Compact disclosure buttons expose the actual heading groups (no duplicated interactive content). Overview opens initially; saved section and valid deep-link targets are revealed. Multiple sections may be opened. Expansion choices persist through EN/RO re-render within the page; after reload, Overview and the last selected section open. Focus retains single-section navigation, Full retains complete reading.
- The same existing nodes are hidden/revealed with aria-expanded/aria-controls and hidden state, keeping original headings/anchors, quiz and textarea identities, modal lifecycle and live form values. Compact offers the existing section selector; previous/next section controls are shown in Focus. Printing restores printable content and hides compact controls; personal study tools remain excluded.
- Expanded schema-1 view validation to accept compact with the existing two-field shape; no storage namespace change. Existing Full/Focus backups remain supported; a backup containing Compact may be rejected by pre-v6.2.2 software on rollback.
- Updated study.js cache key on training/dashboard and scoped the disclosure styles to training.html. No portfolio.json change.
- Existing browser regressions that require the prior full-page default explicitly select Full reading, preserving their feature assertions. Added fresh-session Compact regressions at 320/390/768/1440 (EN/RO, keyboard, height comparison, focus, deep links, notes, print, reload) and a schema-1 round-trip regression. Actual measured reduction awaits QA; no quantitative claim yet.
- Stage 03 integrity and browser QA passed (50642925163, 50642925084). Stage 04 QA pending; no merge/publication.

## Stage 05 — Quick Navigation & Tooltips

- Stage 04 QA passed: integrity 50643303795; browser 50643303760 (36/36 Chromium tests, including compact height comparison at all four viewports).
- Reused the existing section selector in a single sticky quick-navigation bar, available in Compact, Focus and Full. Desktop uses a horizontal chooser/shortcut layout; narrow screens use two compact rows. On short landscape viewports the bar becomes non-sticky to protect reading space. No competing side drawer or separate desktop section index.
- Added contextual Notes, Quiz and Sources shortcuts only when their actual target group exists, with decorative inline SVG, bilingual visible labels, focus/hover descriptions and Escape dismissal. Touch users do not need hover. Existing section IDs, quiz state and references preserved.
- Complete breadcrumb adds Home and current lesson. Previous / Lessons / Next links at top and bottom follow curriculum order across module/stage boundaries; unavailable first/last links omitted. Links retain existing query-string routes and descriptive destination titles.
- Dynamically measure sticky header/toolbar heights for anchor scrolling; print hides navigation. Cache keys refreshed for study.js and training.js. No curriculum edits.
- Four new viewport regressions cover EN/RO, focus and hover, shortcut targets, sticky offset, Full-mode selector, missing quiz, first lesson and module boundary, print and no horizontal overflow. New QA pending; no public merge.

## Stage 06 — Global Search & Visitor Orientation

- Stage 05 integrity and browser QA passed (50643837466, 50643837495).
- Added a dependency-free client-side search index from public portfolio.json: stage/module/lesson titles and descriptions, actual study topic titles/text, lesson vocabulary and glossary definitions. Normalize both languages and diacritics; rank title matches first, cap display to 25, contextual result labels, loading/empty/error states. Search does not read localStorage, notes, quiz/revision answers or backup records; no external search service.
- Search available from the global menu on every page and directly from homepage/training explorer. A native modal focuses input, closes with Escape, returns focus to launcher, and links to real routes or section anchors. On the same lesson, reveal a hidden hash target and focus it. A vocabulary anchor inside the existing heading preserves the original section ID for saved views.
- First-visit orientation is a compact expandable explanation of training versus dashboard, keeping the two homepage CTAs horizontal and reducing initial clutter. Explorer keeps its data-derived next lesson link.
- Updated 12 pages' shared asset versions and included search.js in published byte-parity gate; added index integrity tests and four browser viewport tests for bilingual search, deep links, empty state, focus return, glossary, and visitor orientation. QA pending. No curriculum modification or public deployment.

## Stage 07 — Responsive, Accessibility & Regression QA

- Stage 06 integrity passed (50644463627); Chromium failed 4/44 (50644463601, job 156271797353). All 40 existing tests passed. Search vocabulary "Process Planning" tied the actual lesson because bilingual titles were concatenated; stable insertion order placed vocabulary first. Reproduced in all four viewport tests. Corrected ranking by exact individual-language title match and deterministic result-type priority; exact dedicated lesson/glossary precedes duplicated vocabulary. Tests assert first result and its actual title/type in EN/RO, not substring context.
- Improved same-page search focus return and nested vocabulary anchor targeting, enabled hoverable tooltip, and ensured keyboard focus in lesson content can scroll clear of the sticky bars. Retained all prior feature assertions.
- Added release regressions for private note exclusion, same-page vocabulary deep-link and focus, nested dialog dismissal, touch landscape and all search destination integrity. Compact/full height comparison logs real measurements for four viewport sizes. Browser artifacts include screenshots; visual human review and non-Chromium devices remain unverified. No full accessibility conformance claimed.
- Exact v6.2.1 curriculum blob cb722155c2d0e7a03e6779ea8192531f67dcc2ab protected by release-only baseline check on the candidate branch/PR; no permanent constraint on future learning progress. Confirm all 4/24/192 and historical 26/26.
- Stage 07 candidate must pass both integrity and all Chromium tests before Stage 08; no public release yet.

## Stage 08 — release gate remediation (RC1)

- Stage 07 integrity passed (50646676344), including the exact curriculum baseline. Browser run 50646676376 (job 156278748729) passed 41/46; five failures all concern Escape dismissal of the search modal or restoring the launcher focus. Ranking, topic/vocabulary navigation and privacy checks reached their assertions before the dismissal failures. The filled native search input can consume Escape; the candidate now handles Escape in the modal capture phase, prevents native search clearing, closes just the search dialog and restores the launcher synchronously. Native cancel/Close use the same dismissal path, and delayed close handling avoids clearing a reopened dialog's origin. Refreshed search asset version on all 12 pages. Added a regression for homepage and drawer launchers, focused result and Close button; retained all 46 prior tests.
- Observed lesson 03 article heights (Compact / Full) from the same run: 320 px: 2929 / 39925 (92.7%); 390 px: 2730 / 37026 (92.6%); 768 px: 2452 / 33102 (92.6%); 1440 px: 2452 / 33090 (92.6%). Measurements apply to that test lesson, not all lessons or real-device performance.
- RC1 must pass integrity and the full 47-test Chromium suite before opening/merging a release PR. No publication while the gate is red or pending.

## Stage 08 — controlled merge and post-publication acceptance

Release date: 2026-12-20. RC1 `38f690b0c9aa04ce275bfb4de429af84349f1bee`, tree `acf64adafa037eed571e32213a1ed5a34a705b96`.

| Gate | Evidence | Result |
| --- | --- | --- |
| RC1 integrity | [50647180287](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647180287) | PASS |
| RC1 Chromium | [50647180277](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647180277), job 156280340243 | 47/47 PASS |
| PR integrity | [50647655089](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647655089) | PASS |
| Controlled merge | [PR #6](https://github.com/ovidiudeica/cnc-machining-portfolio/pull/6), commit `153f08cdac49497b3cdc35f491f9f45744c91193` | Closed, merged; exact RC1 tree |
| Main integrity | [50647884317](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647884317) | PASS |
| Pages deployment | [50647882331](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647882331) | PASS |
| Local Chromium | [50647884391](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647884391), job 156282511019 | 47/47 PASS |
| Published asset byte parity and Chromium | [50647884391](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50647884391), job 156282510735 | PASS; 47/47 PASS |

Published test metrics (Lesson 03 article height): 320 px 2929/39953 px Compact/Full (92.7%); 390 px 2730/37054 (92.6%); 768 px 2452/33102 (92.6%); 1440 px 2452/33090 (92.6%). Measured in Chromium; not an all-lesson or real-device claim. Minor layout-height differences between local and published tests do not change the rounded reduction.

Final curriculum blob `cb722155c2d0e7a03e6779ea8192531f67dcc2ab` is identical to v6.2.1: 4 stages, 24 modules, 192 lessons, three completed theory assessments (26/26). All six functional UX deliverables and automated release gates accepted; no website asset or learning data changes in this documentation closeout. Human visual inspection of screenshots, non-Chromium testing, independent usability research and full WCAG conformance have not been established. This release does not expand the technical documentary review or confer practical CNC competence.

Closeout: README, changelog, maintenance and this record updated. Confirm documentation-only commit checks and branch ancestry before owner deletes `navigation-ux-v622`. No further UX scope expansion required for release acceptance.
