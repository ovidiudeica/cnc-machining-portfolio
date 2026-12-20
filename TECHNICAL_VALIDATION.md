# Technical Validation Patch — v6.2.1

## Stage 01 — Audit record and delivery plan

Date: 2026-12-20. Baseline: `c85e8c15e17cac95c1b49c4cd43b37ec69dd970d` (published v6.2). Development branch: `technical-validation-v621`.

Scope: introduction lessons `intro-intro`, `intro-02`, `intro-03` in [portfolio.json](docs/data/portfolio.json), plus their rendered learning tools in [simulation.js](docs/simulation.js), [interactive.js](docs/interactive.js) and [adaptive.js](docs/adaptive.js). Audit inventory: 35 study sections, 26 revision-quiz questions, 52 review questions, 24 exercises, 10 simulations, three adaptive guides. This is AI-assisted documentary review, not independent human engineering certification, a machining test, a full standards conformity review or authorisation to operate machinery.

### Baseline findings

- Lesson 01: introductory control, material removal, conventional milling and turning, professional boundaries and repeatability concepts are suitable at theory level; clarify metrological terminology.
- Lesson 02: simplified manufacturing chain, inspection, traceability and escalation are suitable at theory level. Numerical checks: 100 ± 0.05 mm gives [99.95, 100.05]; 100.08 is 0.03 above the upper limit. 25 ± 0.02 gives [24.98,25.02]; 40 ± 0.03 gives [39.97,40.03]. Distinguish numerical interval checks from conformity decisions and routine first-off from formal first article inspection.
- Lesson 03: standard introductory axis conventions and straight turning operation distinctions are suitable, subject to the corrections below. Confirmed arithmetic: OD 70→60 removes 5 mm radially; ID 24→38 removes 7 mm radially; OD 54→42 gives signed radial change −6 mm; ID 30→36 gives +3 mm; concentric OD 60/ID 30 gives 15 mm wall. These are geometrical examples, not machine settings.

### Corrective action register

| ID | Priority | Finding | Acceptance criterion | Status |
| --- | --- | --- | --- | --- |
| AUD-001 | High | Hole Positioning side view has the tool to the right of stock, but its x coordinate is `275-z`: positive Z moves it toward the stock. | Explicit relative-tool convention: positive Z away from stock, negative Z toward stock; test both signs, zero, slider endpoints, and reset. Preserve already-correct HMC explorer. Clarify that all views are conceptual. | Closed within documentary/software scope — stage 06 QA passed |
| AUD-002 | Medium | Lesson 03 revision quiz question 9 does not distinguish change in X coordinate from physical radial movement in diameter mode. | Specify Cartesian linear coordinate (not diameter-mode X) in both languages; retain stable question ID and correct index; explain 30 mm coordinate change vs 15 mm radial travel in diameter mode. | Closed within documentary/software scope — stage 06 QA passed |
| AUD-003 | Medium | Inconsistent accuracy/precision and offset/origin terminology in Romanian; “coaxial” versus “parallel to spindle” may be confused. | Align EN/RO text with VIM measurement concepts; distinguish datum, work zero, work offset and tool offset; clarify hole orientation and typical machine conventions. Keep original assessment records. | Closed within documentary/software scope — stage 06 QA passed |
| AUD-004 | Medium | Some review prompts imply only one permissible machine/process for shafts with flats or complex impellers. | Specify typical candidate, not exclusive solution. Clarify geometry, fixture, equipment and process constraints. Explain routine first-off versus formal FAI where relevant, without assuming a universal release procedure. | Closed within documentary/software scope — stage 06 QA passed |
| AUD-005 | Medium | Existing reference links are broad; traceability to specific chapters is incomplete. | Add verified, relevant, public technical links to each lesson and source-to-claim mapping; mark scope and manufacturer/controller-specific limits. | Closed within documentary/software scope — stage 06 QA passed |

### Documentary reference register

Sources checked on 2026-12-20 for this closeout plan:

- [LinuxCNC stable G-code reference, G7/G8](https://www.linuxcnc.org/docs/stable/html/gcode/g-code.html): diameter and radius modes; supports AUD-002. Controller-specific example, not universal command syntax.
- [Haas lathe part setup](https://haascnc.com/service/online-operator-s-manuals/lathe-operator-s-manual/lathe---part-setup.html): part zero and tool offsets; supports AUD-003. Manufacturer-specific documentation.
- [JCGM VIM 2.13 measurement accuracy](https://jcgm.bipm.org/vim/en/2.13.html) and [2.15 measurement precision](https://jcgm.bipm.org/vim/en/2.15.html): distinct metrological concepts; supports AUD-003.
- [Sandvik Coromant boring knowledge](https://www.sandvik.coromant.com/en-gb/knowledge/boring): selection depends on hole and application; supports context for AUD-004.
- [HSE PUWER overview](https://www.hse.gov.uk/work-equipment-machinery/puwer-overview.htm) and [training and competence](https://www.hse.gov.uk/work-equipment-machinery/training-competence.htm): guarding, training and safe use boundaries.

Further chapter-specific source verification (including milling axes, rotary axes, conformity decision rules and formal FAI) belongs to stage 04. AUD-001 is a code/geometry finding, not a claim that an actual machine was tested.

## Delivery stages

1. Archive audit, pin baseline, create corrective action register and branch.
2. Correct simulator geometry/conventions; add targeted regression checks.
3. Clarify bilingual terminology, quiz/review wording and process-selection limitations.
4. Verify and link specific technical references; document claim-to-source mapping.
5. Run technical checks, complete issue register and validate EN/RO, old backups and regression tests; confirm historical data unchanged.
6. Controlled PR, merge only after pre-release QA; verify GitHub Pages, local/published Chromium and asset equality; update release documentation and prepare temporary branch cleanup.

## Release gates

Preserve all 192 lesson IDs, 24 modules, three completed theory assessments (6/6, 10/10, 10/10), historical attempts, journal evidence, stable quiz/review IDs, and local storage prefix/schema-1 backup compatibility. Do not infer practical competence. Do not change lesson 04 status or content in this patch. Keep main untouched until stage 06. Mark findings closed only with specific implementation and test evidence. No claim of comprehensive WCAG or independent human CNC validation. Lesson 04 continuation follows completion of the corrective patch and review of outstanding limitations.

Stage 01 archives the findings; it does not implement or close the corrective actions.

## Stage 02 — Simulator and axis corrections

- AUD-001: the side view now has an explicit illustrative surface Z = 0 at x = 260 SVG units. The tool's left tip is x = 260 + Z; positive values increase separation, negative values represent penetration relative to the surface. At Z = −20 and +40 the tip positions are 240 and 300, and the tool stays inside the viewBox. X/Y remain independent in the front view.
- The boring illustration now draws a longitudinal feed at a constant radial position after X adjustment, instead of a misleading diagonal line. Facing and external turning retain their conceptual feed directions. No collision, cutting, travel-limit or controller validation is implied.
- Added targeted geometry assertions using the actual rendered SVG attributes (not only an arithmetic helper), bilingual browser tests for both signs, zero, endpoints, independence of X/Y, reset and boring trace. The existing HMC positive-Z regression is unchanged. Cache key updated for simulation.js.
- Supporting convention: [Haas mill basic programming, absolute positioning example](https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---basic-programming.html) uses the part surface as Z zero; [LinuxCNC machining centre overview](https://www.linuxcnc.org/docs/html/gcode/machining-center.html) describes relative axes and right-handed coordinates. These are reference conventions, not proof of a specific machine's safe travel.
- No curriculum, assessment, quiz ID or private study-storage changes in this stage. AUD-001 remains pending QA; AUD-002 to AUD-005 remain open.

## Stage 03 — Bilingual technical content corrections

- AUD-002: clarified the Cartesian context of revision quiz 9 and explicitly contrasted +30 mm coordinate change with +15 mm radial travel in lathe diameter mode. Retained quiz ID, correct index, options and stored selection semantics.
- AUD-003: distinguish measurement accuracy, precision, trueness and repeatability from part-to-part process consistency; distinguish datum, work zero, work offset and tool offset; clarify parallel versus coaxial holes, signed relative Z and Romanian terminology. Updated the adaptive session title alongside the existing study section title.
- AUD-004: typical rather than exclusive process routes for impellers and shafts with flats; added planning constraints, routine first-off versus formal FAI, and numerical tolerance interval versus formal conformity decision.
- Kept all changes to the first three lesson objects; compared the full curriculum with the baseline after masking these objects. Verified all original assessment/attempt records, stable quiz IDs and indices, review IDs and repeated-practice links; lesson 04 and all other data unchanged. Added integrity and bilingual browser regressions.
- Source basis: JCGM VIM 2.13–2.15 and 2.21; Haas Mill Part Setup/Control Display; LinuxCNC diameter/radius modes; IAQG 9102 overview. Full chapter-level reference verification remains stage 04. No human engineering sign-off or practical qualification implied.

## Stage 04 — Technical reference validation

Verified public web pages/search extracts on 2026-12-20; chapter/article URLs are included in each audited lesson (12 + 7 + 9 = 28 lesson-reference entries; 22 distinct sources). The following traceability matrix records the supported claim and source boundary. The full proprietary standards, actual machine behaviour and independent human sign-off were not assessed. ILAC G8 was checked via its official description, not the full PDF. Links are external and may change. Automated tests validate link metadata and display, not remote availability or technical correctness.

| Source | Claim / scope |
| --- | --- |
| [JCGM VIM 2.13 — Measurement accuracy](https://jcgm.bipm.org/vim/en/2.13.html) | L01: measurement accuracy; distinction from precision and trueness. |
| [JCGM VIM 2.14 — Measurement trueness](https://jcgm.bipm.org/vim/en/2.14.html) | L01: agreement of long-run mean with a reference value. |
| [JCGM VIM 2.15 — Measurement precision](https://jcgm.bipm.org/vim/en/2.15.html) | L01: agreement under specified conditions. |
| [JCGM VIM 2.21 — Measurement repeatability](https://jcgm.bipm.org/vim/en/2.21.html) | L01: repeatability as precision under repeatability conditions. |
| [JCGM VIM 2.20 — Repeatability conditions](https://jcgm.bipm.org/vim/en/2.20.html) | L01: measurement conditions and short time interval. |
| [HSE — PUWER overview](https://www.hse.gov.uk/work-equipment-machinery/puwer-overview.htm) | L01/L02: safe work equipment, training and guarding; UK guidance. |
| [HSE — Training and competence](https://www.hse.gov.uk/work-equipment-machinery/training-competence.htm) | L01: adequate training and supervision; no operational authorisation. |
| [Skills England — Machining technician occupational map (ST1305)](https://occupational-maps.skillsengland.education.gov.uk/maps/occupation/OCC1305) | L01/L02: occupational duties, setup, quality, documentation and safety; not proof of qualification. |
| [Sandvik Coromant — What is successful milling?](https://www.sandvik.coromant.com/en-gb/knowledge/milling) | L01: milling operations and geometry/material/machine selection constraints. |
| [Sandvik Coromant — External turning](https://www.sandvik.coromant.com/en-us/knowledge/general-turning/external-turning) | L01/L03: longitudinal turning and radial facing; tooling examples not universal settings. |
| [Sandvik Coromant — Boring](https://www.sandvik.coromant.com/en-gb/knowledge/boring) | L03: internal-hole machining and process selection constraints. |
| [Haas Mill — Basic programming](https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---basic-programming.html) | L01/L03: programmed motion, work/tool offsets, auxiliary functions; Haas examples only. |
| [Haas Mill — Part setup](https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---part-setup.html) | L02/L03: part zero and tool offsets; Haas-specific procedure, not authorisation. |
| [Haas Lathe — Part setup](https://haascnc.com/service/online-operator-s-manuals/lathe-operator-s-manual/lathe---part-setup.html) | L03: tool geometry and work offsets; controller-specific. |
| [LinuxCNC — CNC machine overview](https://www.linuxcnc.org/docs/html/gcode/machining-center.html) | L01/L03: relative tool coordinates, Cartesian axes and rotary conventions; implementation-specific. |
| [LinuxCNC — G7/G8 diameter and radius modes](https://www.linuxcnc.org/docs/stable/html/gcode/g-code.html) | L03: coordinate change versus physical radial motion; G7/G8 are LinuxCNC examples. |
| [Politecnico di Milano (PoliMill) — Types of machining centres](https://www.polimill.polimi.it/en/digital-machining/l1-001/) | L03: typical VMC/HMC and multiaxis configurations; actual kinematics depend on machine. |
| [Autodesk — 3-axis versus 5-axis machining](https://www.autodesk.com/products/fusion-360/blog/3-axis-vs-5-axis-machining/) | L03: indexed 3+2 versus simultaneous motion; geometry/access-dependent choices. |
| [Autodesk Fusion — Milling workflow](https://help.autodesk.com/cloudhelp/ENU/Fusion-CAM/files/MFG-OVERVIEW-MILLING-WORKFLOW.htm) | L02: setup, toolpaths, simulation and NC output; software-specific example. |
| [Autodesk Fusion — Post processing](https://help.autodesk.com/cloudhelp/ENU/Fusion-CAM/files/MFG-POST-PROCESSING-OVERVIEW.htm) | L02: postprocessing converts CAM operations into machine-readable NC code. |
| [IAQG — 9102 First Article Inspection Requirement](https://iaqg.org/standard/9102-first-article-inspection-requirement/) | L02: official public scope/overview of standardised FAI, especially aerospace; not a full standard audit. |
| [ILAC G8:09/2019 — Decision rules and statements of conformity (official index)](https://ilac.org/publications-and-resources/ilac-guidance-series/) | L02: official G8 description for laboratories and decision rules; not a universal shop-floor procedure or a review of the full PDF. |

- Replaced broad references with the targeted references above and added date/status only to the three audited lessons. The renderer distinguishes completed AI-assisted documentary review from pending human and practical validation; future lessons retain the pending label. Updated training.js cache identifier.
- Stage 03 integrity QA passed (50633793821); Browser QA 50633793872 had 21 passes and one failed assertion targeting the hidden contents link. Corrected to select the visible section heading. No regression assertion removed. Stage 02 Browser QA 50633449380 and integrity 50633449384 passed. Stage 03/04 closure remains conditional on the next full run.
- Preserved all lesson content except reference metadata and the stale reference-pending suffix of studyVersion; historical assessment data, stable IDs, lesson 04 and all other curriculum data unchanged. Added offline metadata and bilingual rendered-link tests.

## Stage 05 — Technical and software regression QA

Stage 04 candidate `a568004e447f3cb33152309bc988accfec28ee36` passed [Learning Platform QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50634275391) and [Browser QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50634275410) (23/23 Chromium local; job 156239882805). The earlier hidden-contents selector failure was resolved. Integrity job 156239882667 confirmed all AUD-001–005 checks, local backup migration, stable review IDs, revision scheduling, retention evidence and historical assessments.

Compared the entire current JSON to the published v6.2 baseline after masking the three audited lesson objects; identical everywhere else, including lesson 04, all other 189 lessons, journal, modules and curriculum metadata. Each audited lesson retains original assessment, attempts, recorded answers, status, quiz IDs/correct indices, review IDs, objectives and simulator assignments. The release-specific comparison is reproducible with `node tests/technical-patch-baseline.mjs` in a full-history checkout; the comparison was also executed against fetched baseline and candidate objects during this stage. This is a release-only gate, not a permanent constraint on subsequent learning.

Rechecked selected public source pages (Sandvik, Skills England, HSE, Autodesk, IAQG, LinuxCNC, PoliMill). Replaced the Silent Tools-specific milling reference with Sandvik's general milling knowledge article and the partially rendered Skills England standards page with its occupational map containing duties and KSBs. Updated exact URL assertions and traceability matrix; still 28 entries and 22 distinct sources. No lesson text or assessment changes in stage 05; the only JSON differences from stage 04 are these three reference entries.

AUD-001–005 implemented and the stage 04 candidate passed QA. Final stage 05 commit must also pass both workflows before controlled merge. No publication at this stage. Human engineering review, full proprietary-standard conformance and practical machining validation remain outside this documentary/software acceptance.

## Stage 06 — Controlled merge, publication and closeout

Released on 2026-12-20 via [PR #5](https://github.com/ovidiudeica/cnc-machining-portfolio/pull/5). Development head `64ef2a8b94a66bd1cf96f3f96f1fda040efaa70a` merged into main as `d39931b4e3b7dffe270792ba43c1ff2ae64dde6f`; both have identical Git tree `37fc467d19b1ab48e6aa733a440dfe4c53884334`.

| Evidence | Result |
| --- | --- |
| [Final pre-merge integrity QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50634667841) | PASS |
| [Final pre-merge browser QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50634667719) | 23/23 local |
| [Pull request integrity QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50639382389) | PASS |
| [Main integrity QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50639440850) | PASS |
| [Main browser QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50639440880) — local job 156256057523 | 23/23 |
| Main browser QA — published job 156256057228 | 23/23 |
| Published asset byte comparison | PASS |
| [Pages deployment](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50639439254) | PASS |

All five audit findings are closed within documentary/software scope. Independent human engineering review, practical operation and comprehensive standards conformance remain pending. The 26/26 historical theory scores are unchanged. Lesson 04 remains a reference lesson pending actual study. The temporary branch has zero unmerged commits and identical content to the release merge. Documentation-only closeout updates do not change website assets; confirm their workflows and then the repository owner may delete the branch. No history rewrite.
