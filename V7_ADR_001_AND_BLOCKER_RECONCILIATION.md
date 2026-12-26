# ADR-V7-001 — Data Architecture & Functional Simplification
## 12.10.7.5 approval record and 12.10.7.6 Historical Blocker Reconciliation

Status: **Accepted — architecture only; implementation and production release not approved.**
Decision date: 2026-12-23. Project owner explicitly approved ADR-V7-001 in the project conversation and authorized this documentation-only commit on architecture-v7 and reconciliation of B01–B41. This record documents that decision; it is not authenticated GitHub PR approval, a signature, or authorization to publish actual learning evidence.

Reviewed baseline: main 233e8b89f07181e8d8bc5df05ef203c92e976727 (V6.2.3); architecture-v7 cf3b471252db4777fbaa4463dc8e3620175bc40c. Existing requirements and sign-offs remain historical evidence; this ADR supersedes conflicting architectural requirements prospectively, not their test results. No source code, workflows, Pages files, visibility, branch protection, history rewrite, LinkedIn or rename authorized here. No actual personal data, credentials or backups included.

## Context and decision

The original architecture made most owner learning records private and depended on an encrypted local workflow. Inventory 12.10.7.1–.2 found 19 legacy roots, 33 consolidated functional categories, 24 curriculum files and 192 lesson records; historical public inventory 534 records. Semantic review, actual browser export and full history are not complete. 12.10.7.3 found duplicated render branches across 12 About Me destinations; 12.10.7.4 retained archive/recovery capability while removing mandatory private storage for approved public operation. Windows owner report: OL-01–04 passed, OL-05–10 blocked; administrative BitLocker status C: and D: fully decrypted as reported. No owner-local functional migration rerun.

AD-01 CNC — Learning & Technical Knowledge Platform.
AD-02 One existing public GitHub repository, no second private repository required.
AD-03 Plan rename cnc-machining-portfolio to cnc as separate post-stabilization operation, not now.
AD-04 GitHub Pages.
AD-05 Three centres: About Me, CNC Training, Technical Library.
AD-06 Six About Me destinations.
AD-07 Data minimisation.
AD-08 Single source of truth, generated projections.
AD-09 Public by approval, exact content approval before first public commit (including feature branches, PRs, logs, artifacts).
AD-10 Repository-only by design: public on GitHub, not automatically deployed/indexed.
AD-11 Private by exception; unclassified remains nonpublic.
AD-12 Encrypted backup when required; independent project backup mandatory.
AD-13 No mandatory Google Drive, VeraCrypt, private backend or disk encryption for public-only operation.
AD-14 Owner Mode optional only where justified; preserve import/recovery compatibility before removal.
AD-15 GitHub-first development and Actions; Codex only for necessary local tasks.

Alternatives: mandatory owner-local vault adds friction and remains blocked; encrypted archives in public Git expose ciphertext permanently to offline copying and are rejected for restricted data; separate private repository/backend adds operational and authentication burden without demonstrated need; cloud storage optional, not a dependency. Preferred: approved public Git records and independent project backup; restricted archives outside public Git only if preservation requires them. A private storage destination is not yet chosen or validated. Historical mixed full Git copies are not automatically safe public backups. Encryption at rest does not protect extracted plaintext, paging or hibernation. Two independent encrypted copies and separate passphrase recovery arrangements where private archives are needed; never disclose secrets in chat, arguments or logs. Do not claim recoverability without testing.

## Data classes and destination contract

| Class | Destination and controls |
|---|---|
| D01 Public Educational | Git and Pages, reviewed curriculum, exercises, models, references and tools |
| D02 Public Learning Evidence | Git and approved Pages projection; owner approval, exact provenance and minimal fields |
| D03 Repository Only | Git only by default, explicit approval; not private, excluded from Pages and its index |
| D04 External Professional Profile | LinkedIn as primary source; link rather than duplicate CV, employers, studies, general certifications and transferable skills |
| D05 Local Operational | Nonsensitive browser preferences, temporary state; not mandatory permanent backup |
| D06 Private Restricted | Outside public Git; protected retention, encrypted archival copies if needed |
| D07 Unclassified | Fail closed; no public commit, index, artifact or log until classified |

Secrets are never Git/Pages/CI content. LinkedIn visibility is not blanket permission to republish. Original diplomas, certificates and administrative documents are outside project scope; CNC-relevant credentials may use approved textual title, issuer, date, duration, level/type and verified public reference, no original PDF, credential number by default, signatures or identifiers. No fabricated certificate. Public educational definitions separate from personal status and evidence. Unknown fields and nested free text/URLs require explicit classification and review.

33 functional categories: D04 (5) professional profile, experience, education/equivalence, general certifications, transferable skills; D01 (4) curriculum, lessons, glossary/references, exercises/simulators; D02 (8) roadmap, progress, final results, mastery, CNC skills, retention, completed projects, relevant CNC certifications; D03 (9) assessment history, attempts, detailed answers, technical journal, competency evidence, architecture docs, QA reports, version history, approved technical archives; D05 (3) study preferences, scroll, last lesson; D06 (4) original documents, CV/administrative documents, credentials, confidential notes. D07 catches unknowns. Categories indicate proposed destination, not approval of actual values.
Legacy roots: certificates -> CNC text/LinkedIn; courses -> educational definitions plus approved participation; curriculum/glossary/programs/sections/skillCategories -> public definitions; exercisePlans/projectPlans -> definition separate from personal status; exercises/projects -> approved evidence and selected Pages projection; journal -> reviewed technical record or restricted exclusion; modules/trainingStages -> definitions separate from progress; skills -> definitions separate from verified results and evidence; skillsUpdated/sourceReview -> relevant technical metadata; trainingPhase -> derived progress; transferableSkills -> LinkedIn, conserve/reconcile before removing duplication. Preserve original ambiguous evidence, not inferred criteria or mastery. Review actual nested fields including status, assessment, recordedAnswers, assessmentAttempts, level, certified, evidence, assessmentDate and solution.

## About Me and interface

Six destinations: Learning Progress & Roadmap (dashboard/progress/roadmap); Assessments & Exercises (assessments/exercises distinct subviews); Revision & Retention (revision/retention distinct subviews); Skills Matrix (skills); Courses & Certificates (courses/certificates distinct textual subviews); CNC Portfolio (portfolio). Journal moves to reviewed repository-only evidence; legacy journal destination shows compatibility explanation without private links. Preserve all old query IDs, legacy pages, permitted EX-001–050 and PRJ-001–010 deep links, EN/RO and focus/history behavior. No loss of useful capabilities; public plans are not completed projects/exercises. Uniform six-card grid via exact divisors (3x2, 2x3, 1x6 as space permits), no filler. Website normal use without unlock. Do not remove encrypted session/import/export until compatibility and replacement are verified. Keep four stages, 24 modules, 192 lessons, six lesson sections, 12 library collections and 534 inventory records; no semantic equivalence claim. LinkedIn and GitHub links outside grid.

## Revised P01–P10 (master requirements, distinct from publication sign-off P01–P08)

P01 Three integrated centres as above; preserve curriculum and library, six About Me sections, external profile links.
P02 Uniform responsive cards and complete grids, exact divisors, readable minimum width; test EN/RO and 320/390/768/1440 and real zoom.
P03 Apply D01–07, pre-public approval, no private or unknown content in public surfaces, selective protected archives, independent history review; no mandatory private provider, disk encryption for public use or Owner Mode.
P04 Minimise duplication with LinkedIn; Notes, Mistakes, Journal UI changes only after conservation, replacement and verified recovery; preserve schema-1 compatibility.
P05 All mandatory criteria correct in valid verified attempt, no averaging, unlimited retries, best/latest separate, retention separate, missing/legacy evidence unverified, practical competence and external certification require real evidence; aggregate only if all required children mastered. Publication independent; keep officialMastery false until authority and evidence gate met.
P06 Icons, accessible titles and relevant metrics, no short descriptions or filler; keyboard and manual accessibility validation.
P07 ChatGPT study workspace; CNC durable reference/evidence; GitHub development/QA, Codex as needed.
P08 Incremental approved content and evidence packages, exact digest/source/policy/revision binding, idempotence, coherent renderer/index/anchors/graph, verified approval, atomic/recoverable materialization and rollback. Private archives separate, never public.
P09 Stable IDs, bilingual resources, versioned criteria/attempts/provenance, separate model from encryption and public projection; retain v2/v5/schema1 readers, no invented legacy mapping.
P10 Global search of website-approved allowlisted content, EN/RO synonyms/diacritics/codes/formulas and stable deep links. D03 excluded by default; D06/D07 always excluded from public index.

## Acceptance contracts

DP-01 classified categories; DP-02 reject unknown fields; DP-03 no professional profile duplication; DP-04 approve before first public commit; DP-05 repository-only excluded from Pages; DP-06 index respects destination; DP-07 exclude original personal documents; DP-08 textual certifications; DP-09 derived statistics from versioned records; DP-10 no unverified mastery; DP-11 reconcile/conserve history; DP-12 encrypted private backups; DP-13 preserve archive compatibility; DP-14 exact content approval; DP-15 synthetic sensitive QA; DP-16 operate without Drive.
PB-01 classification; PB-02 manual review; PB-03 exclude D06/D07; PB-04 stable IDs/provenance; PB-05 independent project backup; PB-06 encrypt restricted archives if needed; PB-07 protected environment for sensitive plaintext if needed; PB-08 optional Owner Mode; PB-09 v2/v5 compatibility; PB-10 schema1 compatibility; PB-11 verified recovery; PB-12 incomplete/failure handling; PB-13 historical exposure audit; PB-14 no mandatory Drive/VeraCrypt; PB-15 protect secrets; PB-16 separate approval for destructive actions.
Trace: P01 DP03/05/08; P02/P06 design/accessibility; P03 DP01–04/07/12/16 PB01–03/06–08/13–15; P04 DP03/07/11 PB10–11; P05 DP09–10 PB04; P07 DP09/16; P08 DP04/14–15 PB05/12/16; P09 DP09/11–13 PB04/09–11; P10 DP02/05–06.
No gate is passed merely by recording this contract. Conditional requirements need documented applicability decision and evidence; unresolved restricted data must not enter public Git. Existing historical privacy exposure remains open.

## Historical blocker reconciliation — 12.10.7.6

Source register: 41 entries from owner-local architecture audit reported in conversation, reconciled with V7_INTEGRATION_AUDIT.md, V7_PUBLICATION_INTEGRATION_SIGNOFF.md, V7_CONTENT_PRESERVATION_SIGNOFF.md, V7_ROUTE_PRIVACY_SIGNOFF.md, V7_OWNER_READINESS_QA_VALIDATION.md and owner preflight report. Status is carried forward (not a new test or closure). R=Resolved in previously evidenced scope, P=Partial, O=Open, U=Unverified. B06 U/Blocked. Severity preserved from source register. M=mandatory, C=conditional applicability, A=adapted requirement still mandatory; optional UI does not waive underlying evidence/recovery. Publication sign-off P01–08 are distinct from master P01–10.

| ID | Severity | Status | Applicability / dependencies | Revised acceptance evidence |
|---|---|---|---|---|
| B01 mixed dataset (A01/I09) | Critical | O | M; classification, B04/B12/B34 | Record-level disposition and reviewed D01–03 projection; reconcile nested fields, no restricted/unknown values |
| B02 history (A02) | Critical | P | M; local full clone if needed, B01 | Aggregate history/ref/fork/deployment exposure audit, explicit remediation decision; no promise of erasure |
| B03 historical artifacts | High | P | M; B02 | Review logs, PNG/PDF visual and metadata, artifacts and deployments; no sensitive outputs |
| B04 owner backup | Critical | O | A; B01/B06/B07/B11 | Independent project copy, preserve originals, verify recovery; restricted encrypted backup if required |
| B05 interactive terminal | Critical | R | C for private local CLI | Retain reported OL01–04 pass; revalidate on changed environment; not independent retest |
| B06 private storage/ACL | Critical | U/Blocked | C; only sensitive plaintext/private working storage, B01/B04 | Prove suitable protection, ACL/access, non-sync and temporary/paging risks or validated alternative; N/A only after signed scope decision |
| B07 browser backup | High | P | M; B04/B12 | Preserve schema1 exact recovery and reconcile actual relevant records in protected workflow; synthetic negative and positive tests |
| B08 archive readers | High | R | M regression | Keep canonical/legacy archive compatibility tests |
| B09 independent recover/restore | High | R | M regression (synthetic scope only) | Reproduce recovery against originals and standalone restore; actual owner validation separate |
| B10 set integrity/faults | High | R | M regression (synthetic scope only) | Authenticated set, wrong password/tamper/mixed set/limits/faults tests; no power loss claim |
| B11 incomplete outputs | High | P | M failure handling; B06 if sensitive plaintext | Verify incomplete rejection and recovery; never leave sensitive outputs in unprotected storage |
| B12 historical mapping | Critical | O | A; B01/B04/B07/B26 | Explicit legacy-to-record mapping; preserve unknown evidence; no auto mastery or empty-manifest migration claim |
| B13 shell integration (I01) | Critical | R | M regression | Candidate root resolves all routes/assets; preserve prior scoped evidence |
| B14 private session/records (I02) | Critical | P | A; B04/B07/B12 | Public approved views without unlock; preserve encrypted import/export and lock tests where retained, no private persistence |
| B15 educational engines (I03) | High | P | M | Interactive/simulation/adaptive parity, no legacy private storage dependencies |
| B16 lesson projection (I04/C01) | High | P | M; B15 | Semantic and runtime parity of 192 lessons, 12 diagrams, 52 revision cards, adaptive and print |
| B17 plan differences (C01/C04) | High | P | M | Reconcile canonical EX-004–050 and PRJ-003–010 documented field changes; approve each meaningful difference |
| B18 search/library IDs (I05/C02) | High | P | M; B16/B17/B30 | Stable semantic topic/document IDs, plan search, exact approved targets, D03/D06/D07 exclusion |
| B19 historical routes (I08) | High | P | A; B13/B18 | All legacy paths/query IDs and anchors, six-section aliases, journal explanation, keyboard focus and history |
| B20 route privacy regressions | High | R | M regression, scoped Chromium | Preserve 55/55 historical tests and expand for new aliases |
| B21 residual URL/allowlist | High | P | M; B18/B19 | Deterministic allowlists, initial-request and History API risks, invalid/unavailable source tests |
| B22 responsive grids | Medium | P | A; six sections | Exact divisors, equal cards, real zoom, EN/RO, keyboard and device/browser validation |
| B23 Notes/Mistakes removal | High | O | M; B04/B07/B12/B14 | No removal until data disposition and equivalent replacements demonstrated |
| B24 technical reference quality | Medium | U | M | Independent review of CNC references/applicability, no invented content |
| B25 mastery truth table (R1/R4/R5) | High | P | M; B12/B26 | Versioned criteria, unlimited retries, best/latest and hierarchy; missing evidence not mastered |
| B26 official mastery (I06/R2) | Critical | O | M | Authorized mapping and verified provenance for required activities and 22 skills; theoretical/simulation/practical/certification distinct |
| B27 records coverage (R3) | High | P | A; B01/B12/B14 | Reconcile journal, courses, certificates and evidence; minimal approved fields, retain legacy/unverified distinctions |
| B28 retention/performance | Medium | P | M; B25/B26 | Boundary dates, incomplete states, improvement queue, large fixtures, separate retention |
| B29 authenticated review (I07/P01) | Critical | O | M | Authorized GitHub review on exact SHA, checked-out source binding and required checks/protection; explicit precommit approval separate |
| B30 materialized renderer/index (P02) | Critical | O | M; B16–18/B26 | One reviewed revision feeds content, topics, graph, anchors, search and public projections |
| B31 staging/handover (P04) | High | P | A; B12/B14/B30 | Positive import/export/reimport, idempotence, revision continuity; private session integration only if justified |
| B32 durable release (P05) | Critical | P | M; B29/B30 | Identity binds source/policy/digest, hashes, concurrency, interruption/recovery, reviewed revert; no crash durability assumption |
| B33 lifecycle/provenance (P06) | High | O | M; B25/B26/B30 | Publication independent of results and mastery; enforce authority and version rules end-to-end |
| B34 publication privacy (P03) | Critical | O | M; B01/B02/B29 | Recursive allowlist plus manual review before any public commit; no D06/D07 in Git/Pages/CI; approval exact |
| B35 full regression (I10) | High | P | M; integration gates | Candidate and deployed parity, full content and privacy tests; replace baseline private value assertions with synthetic equivalents |
| B36 cross-browser/device (I11) | High | O | M; B35 | Chromium, Firefox, WebKit, EN/RO, real devices and responsive states |
| B37 performance/accessibility (I12) | High | O | M; B35 | Browser benchmark, axe/Lighthouse, manual keyboard/screen reader/zoom/print/PDF; no WCAG claim from automated checks |
| B38 release candidate (I13/P07) | Critical | O | M; B01–37 applicable gates/B40 disposition | Reproducible SHA, reviewed exact candidate, mandatory checks and separate release approval |
| B39 deployment rollback | Critical | O | M; B38 | Rehearsal, deployed parity and smoke tests, reviewed privacy-safe revert target |
| B40 maintenance (P08) | Low | O | M review/disposition | Assess Actions runtime and punycode warnings; compatible updates/regression or documented risk acceptance |
| B41 final cleanup | Medium | O | M; B23/B39 and rename if approved | Verified replacements, preserved QA evidence, final documentation and safe branch cleanup |

Totals: 6 R (B05,08,09,10,13,20), 18 P, 15 O, 2 U (B06,24). No status change in this reconciliation; B05 is carried forward from the owner-reported interactive test. No new blocker closure. Historical I01–13 map respectively B13; B14; B15; B16; B18; B25/26; B29–33; B19–21; B01–12/34; B35; B36; B37; B38/39. Publication P01–08 map B29,30,34,31,32,33/26,36–39,40. Content C01–07 map B15–17, B18/19, B01/21, B17/18/26, B35–37, B04/07/12/27, B29–34/38/39. Earlier A/R references preserved through source register; not separately closed.

## OL reconciliation (owner report, not rerun)

| ID | Status | Revised gate |
|---|---|---|
| OL-01 TTY/raw mode | PASS | Retain scoped evidence |
| OL-02 hidden input | PASS | Retain scoped evidence |
| OL-03 Unicode | PASS | Retain scoped evidence |
| OL-04 cancel/mismatch | PASS | Retain scoped evidence |
| OL-05 encrypted storage | BLOCKED | Conditional for sensitive plaintext/required private workflow; prove protection or documented N/A |
| OL-06 ACL/access | BLOCKED | Conditional for private workflow; prove appropriate effective access or documented N/A |
| OL-07 migration | BLOCKED | Synthetic approved-scope rehearsal required; real migration only after separate authority and classified inputs |
| OL-08 independent recovery | BLOCKED | Verify integrity and equality; synthetic then actual applicable backups |
| OL-09 standalone restore | BLOCKED | Synthetic isolated test; real plaintext only on validated protected environment |
| OL-10 interrupted outputs | BLOCKED | Test interruption and incomplete results; no power-loss claim |

4 PASS / 6 BLOCKED retained. Authorize synthetic-only work separately in isolated environment using temporary directories restricted to fixture data; no encryption claim or implicit approval for real data. Last historical full migration run 51414540589, code 4f77236ae4659e3a8494406ad5f0bd3d00b28d04, Ubuntu and Windows CI 28/28 each; owner-local Node 24 vs CI 22 not rerun. Existing owner procedure requires protected storage for sensitive plaintext. v5 empty operational bundle is not completed migration. 5 MiB JSON limit and envelope overhead, wrong password, tamper, mixed sets, cancellation and incomplete writes remain test cases. Preserve originals and recovery before any deletion.

## Implementation sequence and dependencies

1. ADR accepted and register documented (this commit); verify exact diff and refs; no implementation authorization inferred.
2. 12.10.7.7 proposed first increment: classification contracts and synthetic tests, separate data model from encryption, publication/website/repository destination allowlists; no actual data. Scope approval required.
3. Six-section About Me and route adapters (B14/B19/B20/B22), no removed legacy capabilities; integrate approved learning records only after actual data classification/authorization (B01/B12/B25–28).
4. Historical privacy and artifact audit B02/B03 and actual disposition review B01/B34; protect sensitive review locally if required; use Codex only if needed. Independent backup and recovery before any destructive action or actual migration; do not copy restricted values into public development branch or CI. These steps can overlap synthetic development but gate real data and release.
5. Resolve content/interactive parity B15–18, stable routes B19/21, references B24, mastery/retention B25–28, publication B29–34; render/index from same revision.
6. Rename readiness assessment (no rename); 12.11 full regression, 12.12 browser/device, 12.13 accessibility/performance, 12.14 reproducible release candidate, 12.15 explicit final approval.
7. Stage 13 controlled PR/merge/Pages parity and smoke tests; separate approval and privacy-safe rollback. Stage 14 cleanup only after verified replacements and stable release. Rename separately after stabilization and explicit approval. No forced history changes.

## Rename gates RN-01–14

RN01 name availability; RN02 full hardcoded reference inventory; RN03 old/new base-path compatibility; RN04 Pages config; RN05 Actions; RN06 canonical/sitemap; RN07 search/deep links; RN08 browser storage (same origin paths can share storage; inspect actual keys and embedded URLs, no assumption of migration); RN09 local origin; RN10 agent references; RN11 external LinkedIn/CV links; RN12 smoke and deployed parity; RN13 historical link continuity (Pages URL redirect not assumed; explicit strategy and approval if additional infrastructure needed); RN14 feasible rollback. Existing README and browser-qa.yml contain old Pages URL. Do not rename before this assessment, V7 stable and separate authorization. No history rewrite.

## Rollback and release conditions

Revert reviewed commits, preserve history, restore validated components and evidence; invalid review/classification blocks publication before any public commit; accidental exposure requires separate remediation, revert does not erase copies. Never use a rollback target that republishes restricted data; V6.2.3 not presumed safe. For rename, assess name availability and restoration of Pages configuration and links before execution; no guaranteed reverse redirect. Retain sources until verified reconciliation and recovery. All applicable DP/PB, historical gates, manual QA and explicit release approval required. GitHub Actions results for this documentation commit not yet evaluated; no fresh tests claimed.

Sources: [Master plan](V7_MASTER_PLAN.md), [architecture requirements](V7_ARCHITECTURE_REQUIREMENTS.md), [inventory](V7_PRIVACY_MIGRATION_INVENTORY.md), [integration](V7_INTEGRATION_AUDIT.md), [content parity](V7_CONTENT_PRESERVATION_SIGNOFF.md), [publication](V7_PUBLICATION_INTEGRATION_SIGNOFF.md), [routes](V7_ROUTE_PRIVACY_SIGNOFF.md), [historical privacy](V7_PRIVACY_EXPOSURE_AUDIT.md), [artifacts](V7_ARTIFACT_HISTORY_INSPECTION.md), [owner procedure](V7_OWNER_MIGRATION_PROCEDURE.md), [owner QA](V7_OWNER_READINESS_QA_VALIDATION.md). Owner audit and ADR decisions supplied in project conversation; no raw records or screenshots reproduced.

Decision: architecture accepted; reconciliation complete at documentation level. GO for proposed next synthetic implementation scope after authorization; NO-GO for real data migration, destructive actions, main merge, deployment, rename and final privacy sign-off. Historical status counts unchanged.


## 12.10.8.1 — Scoped implementation acceptance addendum (2026-12-24)
Original architecture decision and historical status records above are preserved as dated evidence. The project owner has now separately accepted 12.10.7.7.1–.8 synthetic implementation and validation only, at code SHA `de449251e37b2c02b2c9058575a9a1fca269e6f8` (nine successful push workflows; 177/177 Privacy, 83/83 Candidate, Ubuntu 52/52, Windows 50/52 plus two justified POSIX skips). See [final scoped sign-off](V7_ARCHITECTURE_SIMPLIFICATION_SIGNOFF.md). This supersedes only the earlier pending-implementation status in that scope, not the release gates. Owner approved the plan 12.10.8.1–.9; each future execution retains its own authority boundary. Only documentation changes authorized in 12.10.8.1. The consolidated [master plan](V7_MASTER_PLAN.md), [architecture requirements](V7_ARCHITECTURE_REQUIREMENTS.md) and [readiness/traceability register](V7_INTEGRATION_READINESS_REMEDIATION.md) operationalize this ADR; historical reports remain evidence for their own SHAs. ADR decisions AD-01–15, D01–07, DP/PB, OL, RN and B01–41 remain applicable. No blocker closure, real-data handling, settings change, authenticated approval, main merge, Pages activation, history rewrite, LinkedIn change or rename is granted. Stage 12.10 remains open; 12.11 formal acceptance and production remain NO-GO pending their respective gates.


## Single-Owner Governance — proposed ADR amendment (2026-12-25)
Owner reports no independent reviewer and approves analysis of single-owner model, not a waiver or activation. Historical criteria remain normative until explicit risk disposition. Separate repository integration (owner decision plus automated checks) from authenticated publication authority and protected pre-exposure semantic review. ChatGPT audit is not independent human approval. B24 independent CNC technical reference review remains U; B29/I07/P01, B34/P03, GTH-08, EXP-G06/07 remain OPEN; B32/P05 PARTIAL; AGR05–08 provider boundary unchanged, AGR09–11 partial/proposed, AGR12–14 pre-exposure requirements unchanged, AGR16 scoped synthetic only. RIR06–08 and .6/.7/.9 formal acceptance not promoted. No change to provider fail-closed independent-review contract. Any owner-only publication authority requires separate ADR decision, authenticated owner identity, exact-byte protected review and explicit residual risk acceptance; never label it independent. Backup/restore independence is a distinct requirement, not waived.
Proposed revised V7 Integration Gate targets architecture-v7 only, initially Disabled: require PR, zero required approvals, stale dismissal off, latest-push approval off, resolve conversations, strict up-to-date ten verified GitHub Actions check contexts (listed in prior governance checkpoint), block force pushes/deletion, empty bypass list. No automatic PR approval. Compensating controls: owner explicit decision bound to exact head/merge SHA, diff and manifest digest, separate audit pass with recorded findings, trusted app/check identity and successful applicable PR checks, invalidate owner decision after any source/policy/destination change, retain evidence, no protected content in public branches/PR/logs. Confirm plan capability, separately authorize synthetic PR and validate actual contexts and merge feasibility before disabled configuration and activation; verify enforcement and recovery route. No settings changes. Residual risk: same owner can authorize own work; automation cannot establish independent semantic judgment or prevent all owner misuse. Owner must explicitly decide whether independent human review is retained as blocked or replaced for repository integration only; publication authority and B24 require distinct disposition. CI at 4a3e76afc3e20c7dc40e38f710d337b7ea0fdc54 observed 6/9 success, three running, zero failures. Feature Freeze, all formal statuses and restrictions retained; 12.10 OPEN, 12.11 and production NO-GO.


## ADR-001 amendment SOG-01 — ACCEPTED for software integration only (2026-12-25)
Owner explicitly accepts single-owner software integration and residual absence of independent human reviewer in that scope. Supersedes prior independent PR approval requirement ONLY for ordinary software integration: zero required approvals, stale dismissal and latest-push approval off, all other proposed rules retained. Owner decision bound to exact SHA/diff and applicable CI, separate technical audit and retained evidence mandatory; no claim of independent review. This is not authenticated publication approval, protected pre-exposure review or waiver of B24, B29, B34, GTH-08, EXP-G06/07, AGR05–08 or AGR12–14. Backup independence unchanged. Provider contract unchanged. AGR09–11 remain partial/proposed; no blocker promotion.
GOV04 preparation: public repository, connector admin/maintain/push/pull permissions reported, merge and squash enabled. Check-runs API at 4a3e76afc3e20c7dc40e38f710d337b7ea0fdc54 confirms all ten previously listed names from github-actions app ID 15368 (nine success, candidate pending); push evidence only. Proposed synthetic PR: separately authorize temporary topic branch from exact green architecture-v7 HEAD, one fictional documentation marker only, no protected data, target architecture-v7, inspect PR head and test merge SHA, applicable event and all ten successful check contexts/app IDs; audit diff, no merge until explicit owner decision, close without merge if rehearsal only. No settings activation or branch/PR creation in preparation. Confirm plan and recovery before GOV05/06. CI observation 4a3e76a 8/9, 1e41ccf 4/9, no failures. Feature Freeze active, 12.10 OPEN, 12.11 and production NO-GO.


## GOV04 synthetic PR closure (2026-12-25)
Baselines 4a3e76a, 1e41ccf and 7c9a628 each CI9/9. PR #8 closed without merge, base 7c9a62856129db5eb88869aa9136d5b96283b874, head 1f3d1fe1abf0cb77870bdfd86256355e7f90244c, test merge f21f64b4e45fb46f38a2bc36f27004c0e7f6b7a5. One fictional marker +2/-0; nine PR workflows success, ten distinct check contexts success from github-actions app 15368; two extra push contexts not counted. All ten job logs confirm exact test merge checkout (git log -1 --format=%H); check runs associated with PR head, merge SHA check query empty. Derived evidence report privately conserved Drive 1_s3PhCYlOhon3N2tgFFD27cadCJpYa3Y, 1472 bytes, SHA256 52b4081bb6e4aadd918c794d34cc38739a3514ff769a59a80fea44ee3b7e5c3d verified. Original ZIP archives not conserved in this operation. GOV04 scoped technical PASS; no enforcement proof, no settings activation, no authenticated publication authority. Temporary branch retained pending separate deletion decision. AGR09–11 residual effective governance/plan/recovery and enforcement remain; B29/B34/GTH-08 OPEN. Feature Freeze active; 12.10 OPEN, 12.11 and production NO-GO.


## OD-02/03 owner decision and OD-04 preparation (2026-12-25)
Owner selects personal laptop for independent backup and protected processing, and accepts the proposed infrastructure. OD-02/03 OWNER ACCEPTED (selection only); OD-01 CLOSED per original archive finalization. B04 OPEN: actual independent project copy, manifest and recovery not verified. B06 U/BLOCKED: owner assurance is not technical evidence of encryption, access controls, non-sync or temporary/paging protection. No waiver or N/A decision. No additional machine inspection authorized here. OD-04 PREPARED/HOLD: separate explicit authorization and applicable protection evidence required before protected source access or actual backup. See V7_OD04_PROTECTED_INVENTORY_PLAN.md. Feature Freeze active; all formal blocker states unchanged; 12.10 OPEN, 12.11 and production NO-GO.


## V7-F01 — Owner-approved scope rebaseline (2026-12-25)
Owner approves SIM-01–14: educational website; ChatGPT-led learning and assessment; retain Home/About/Training/Library, bilingual interface and validated software; suspend OD-04 Phase B; proportionate verified backup; selective rather than exhaustive migration; explicit owner publication approval; defer Ruleset/GOV07 and rename/RN01–14; no mandatory external reviewer for website release, retain technical accuracy review; Feature Freeze; manual pre-publication content review; conserve advanced work for V7.1 or later.
This amendment supersedes conflicting release-scope requirements only; prior requirements and evidence remain archived in this document and immutable baseline 7b251901f4eedde32c979abd379cbcee0abf0efe. No historical blocker is declared technically resolved by scope change.
Applicability: essential (19): B01 B04 B15 B16 B17 B18 B19 B21 B22 B23 B24 B27 B30 B34 B35 B36 B37 B38 B39. Retain existing scoped regression evidence (6): B05 B08 B09 B10 B13 B20. Conditional (7): B02 B03 B06 B07 B11 B12 B14. Deferred advanced scope (9): B25 B26 B28 B29 B31 B32 B33 B40 B41. Conditional history/artifact review remains required for known or suspected exposure; deferral never permits leakage or loss. B04 actual independent backup and restore remain required before replacement; B06 remains unverified and applies if sensitive plaintext is processed. No automatic mastery or certification. B29 advanced authority deferred, not owner approval or exact candidate review. B32 advanced automation deferred, not release integrity or rollback. B40 noncritical maintenance only; critical security defects remain mandatory. No destructive cleanup or protected migration authorized.
New delivery sequence: F01 documentary rebaseline; F02 visual/function acceptance EN/RO desktop/mobile; F03 educational content acceptance and selective approved integration with originals preserved; F04 final applicable QA, exact candidate privacy review, verified backup and rollback preparation; F05 separately authorized controlled publication and deployed smoke checks. Legacy 12.10/12.11 and governance gates retained as historical statuses, not automatically passed; new release scope uses F01–05. No publication until F04 acceptance and explicit owner approval. F02 not started; F01 CI pending at commit creation. Feature Freeze active; no software/settings/main/Pages changes.


## V7-F02 — Owner-approved technical acceptance and visual gate transfer (2026-12-25)
Owner accepts option B: F02 technical acceptance based on existing CI 9/9 and reported Candidate browser evidence (152/152, baseline 8c83b77127d80f34c0caffa9e36a42885ef4b7f0); manual visual review not performed. Transfer all 16 Home/About/Training/Library × EN/RO × desktop/mobile visual checks to F04 as mandatory pre-publication acceptance, not waived or passed. F02 closed in revised technical scope; F03 not started. F04 must review exact release candidate and correct demonstrated blocking defects before owner publication approval. SIM-01–14 and Feature Freeze remain active. No software, settings, main, Pages or publication changes.


## V7-F04 — Owner-approved visual gate relocation (2026-12-25)
Owner approves mandatory visual review of Home/About/Training/Library in EN/RO desktop/mobile in Opera immediately after controlled F05 publication, before definitive V7 acceptance. This supersedes the earlier pre-publication visual gate only; 0/16 manual checks performed. Critical defects require rollback; minor defects require controlled correction and retest. No publication authorized by this decision.
Baseline c562cfbec454cd97b48b11347c58d87c3a511d98: previously verified CI 9/9, Candidate browser 152/152, synthetic privacy 434/434, release rehearsal 26/26. UPM48 manifest inspected; scoped source review of About, registry, shell, activities and revision found no demonstrated privacy defect; exhaustive exact-distribution manual review remains pending. Only allowlisted distribution may be deployed, not the entire branch. Independent backup and actual restoration remain unverified. Read-only main rollback reference verified: 233e8b89f07181e8d8bc5df05ef203c92e976727; preserve prior deployed payload and verify restoration before publication; Git reference alone is not independent backup or proof of deployed parity. F04 PARTIAL / HOLD until privacy and backup/restore and deployment rollback readiness are verified. F05 requires separate explicit owner approval. SIM-01–14 and Feature Freeze active; no software/settings/main/Pages changes, no protected data access.


## V7-F04 — Scoped final acceptance and owner backup decision (2026-12-26)
Owner confirms local Git backup exists and explicitly waives further laptop checks for simplified V7 delivery. Backup existence owner-confirmed; integrity and actual restoration NOT technically verified; residual risk accepted for this delivery, not historical B04/B06 technical closure. CI baseline 0b436204833f94593aaa2626fe7084e843eadc28: 9/9 success. Exact UPM48 allowlist: 133 unique regular tracked files, complete tree, 32 JSON, 14 HTML, 87 code/style files retrieved and screened for personal-name/email, credential indicators and prohibited dataset references; no matching personal data indicators identified. External technical references and SVG namespace indicators observed; scoped screening is not exhaustive semantic review or proof of absence of all sensitive data. Existing synthetic privacy 434/434 and isolated distribution EN/RO evidence reused. No demonstrated defect requiring software change. F04 scoped technical acceptance with residual limitations documented; F05 authorization pending owner decision and exact allowlisted deployment review, no whole-branch publication. Prior main rollback reference 233e8b89f07181e8d8bc5df05ef203c92e976727; synthetic rollback 26/26, actual deployment restoration unverified. Mandatory Opera visual review immediately after controlled publication, before definitive V7 acceptance. SIM-01–14 and Feature Freeze active; historical formal blockers unchanged. No publication authorized.
