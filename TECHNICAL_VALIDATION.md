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
| AUD-001 | High | Hole Positioning side view has the tool to the right of stock, but its x coordinate is `275-z`: positive Z moves it toward the stock. | Explicit relative-tool convention: positive Z away from stock, negative Z toward stock; test both signs, zero, slider endpoints, and reset. Preserve already-correct HMC explorer. Clarify that all views are conceptual. | Implemented; QA pending |
| AUD-002 | Medium | Lesson 03 revision quiz question 9 does not distinguish change in X coordinate from physical radial movement in diameter mode. | Specify Cartesian linear coordinate (not diameter-mode X) in both languages; retain stable question ID and correct index; explain 30 mm coordinate change vs 15 mm radial travel in diameter mode. | Implemented; QA pending |
| AUD-003 | Medium | Inconsistent accuracy/precision and offset/origin terminology in Romanian; “coaxial” versus “parallel to spindle” may be confused. | Align EN/RO text with VIM measurement concepts; distinguish datum, work zero, work offset and tool offset; clarify hole orientation and typical machine conventions. Keep original assessment records. | Implemented; QA pending |
| AUD-004 | Medium | Some review prompts imply only one permissible machine/process for shafts with flats or complex impellers. | Specify typical candidate, not exclusive solution. Clarify geometry, fixture, equipment and process constraints. Explain routine first-off versus formal FAI where relevant, without assuming a universal release procedure. | Implemented; QA pending |
| AUD-005 | Medium | Existing reference links are broad; traceability to specific chapters is incomplete. | Add verified, relevant, public technical links to each lesson and source-to-claim mapping; mark scope and manufacturer/controller-specific limits. | Open |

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
