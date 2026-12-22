# Stage 12.01 — Integration audit
Baseline: main 233e8b89f07181e8d8bc5df05ef203c92e976727; architecture-v7 ahead 371, behind 0, 194 changed files before this report; no docs changes. Previous tested commit 1601abc5bdaeb324b257495cc46d3b9ac9acbbb9, six successful workflows. 703 cumulative reported checks, not independently recounted.

## Evidence and blockers
| ID | Severity | Evidence | Acceptance gate | Owner stage |
|---|---|---|---|---|
| I01 | Critical | shell.mjs prototype query navigation and synthetic notices; no production entrypoints | isolated candidate served from deployment-equivalent root; all imports/assets resolve; no synthetic UI | 12.02 |
| I02 | Critical | about.mjs invokes demo renderers; private v5 session not connected | locked default, real encrypted import/export, lock clears derived DOM, no plaintext persistence | 12.03/07 |
| I03 | High | tools-view.mjs imports ../../docs/interactive.js and simulation.js; adaptive-view.mjs imports ../../docs/adaptive.js and rejects CNCStudy | relocate reviewed educational engines and test all existing activities without legacy personal storage | 12.04 |
| I04 | High | training validation report: projections incomplete, PDF visual review outstanding | 192 lesson identity parity, content/asset/interactive parity and print review | 12.04/09 |
| I05 | High | library and search validation reports: incomplete coverage, ordinal anchors | stable IDs, reviewed references, exhaustive destination checks | 12.05/06 |
| I06 | Critical | mastery validation: official mastery false, incomplete schema and activity mapping | authoritative criteria, provenance, conservative aggregation and complete private record reconciliation | 12.07 |
| I07 | Critical | publication validation: memory-only release, boolean approvals, stale topic/document projections | durable revision-bound release workflow, verified approval, coherent index/rendering, rollback rehearsal | 12.08 |
| I08 | High | routes.mjs legacy mapping only maps view, retains source/record but does not guarantee correct destination | explicit route/record/anchor mapping and regression for all legacy URLs | 12.09 |
| I09 | Critical | privacy readiness report: historical mixed personal data, no real migration | owner-controlled backup and verified restore, public allowlist plus manual review, historical exposure remediation decision | 12.10 |
| I10 | High | browser-qa.yml tests docs baseline and published parity only on main; prototype tests separate | candidate-root functional and regression suite; update parity inventory before release | 12.11 |
| I11 | High | conditional training/search reports: manual and cross-browser gaps | EN/RO Chromium Firefox WebKit, responsive and manual device checks | 12.12 |
| I12 | High | search benchmark is Node only; manual accessibility/PDF review pending | measured browser performance, keyboard/screen-reader, zoom and visual review | 12.13 |
| I13 | Critical | no production candidate or verified deployment rollback | reproducible reviewed candidate, deployment rehearsal and explicit release approval | 12.14/15 |

## Integration order and isolation
Use a separate candidate root outside docs until privacy and parity gates are satisfied. Do not copy portfolio.json or actual private records into candidate or CI. Preserve baseline docs for regression; do not delete historical content before verified owner backup. Stage 12.02 establishes candidate shell and deployment-equivalent smoke tests; later stages integrate reviewed modules. Candidate must not be represented as production-ready. Existing public exposure is not resolved by this isolation. Historical remediation may require separate owner decision.

## Decision
Audit checkpoint complete, implementation authorized in isolated branch only. No merge, deployment or cleanup. This is a targeted integration audit based on branch comparison, inspected source files and prior validation reports, not exhaustive static analysis or fresh browser testing. All thirteen blockers remain open until evidence recorded.
