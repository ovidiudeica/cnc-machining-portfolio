# v7.0 — CNC Learning & Technical Knowledge Platform
Status: consolidated requirements under accepted ADR-V7-001, 2026-12-24 (12.10.8.1). Synthetic implementation of 12.10.7.7.1–.8 accepted; Stage 12.10 overall remains OPEN; production NO-GO.
Baseline V6.2.3, main/docs, native HTML/CSS/JS/JSON, main SHA 233e8b89f07181e8d8bc5df05ef203c92e976727. Validated candidate SHA de449251e37b2c02b2c9058575a9a1fca269e6f8. [ADR-V7-001](V7_ADR_001_AND_BLOCKER_RECONCILIATION.md) is normative for architecture; [final synthetic sign-off](V7_ARCHITECTURE_SIMPLIFICATION_SIGNOFF.md) is evidence only within its scope; [remediation plan and traceability](V7_INTEGRATION_READINESS_REMEDIATION.md) is the active work register. Prior versions of this document and historical sign-offs remain evidence, not current instructions. This record does not authorize future mutations or release.
## Requirements P01–P10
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

## Stages and gates
00 Inventory baseline files, routes, schema, storage, dependencies, CI and historical exposure; snapshot hashes. Full history audit remains pending.
01 Define routes, contracts, threat model, requirements traceability; ADR-V7-001 supersedes conflicting earlier requirements.
02 Synthetic feasibility QA for classification, privacy, mastery, grids, search, import and recovery; no real restricted data in Git public.
03 Classify, conserve and reconcile historical data. Independent full project backup and verified recovery required; actual restricted archive handling conditional on validated protection and separate authorization. If a required secure destination is unavailable, stop that activity. Public-only operation does not require an encrypted disk or private provider.
04 Shared design tokens and cards; 320/390/768/1440 widths, EN/RO, keyboard, long titles, real zoom.
05 Shell and navigation; existing routes, query IDs, anchors, language and history.
06 About Me six primary destinations: Learning Progress & Roadmap; Assessments & Exercises; Revision & Retention; Skills Matrix; Courses & Certificates; CNC Portfolio. Preserve twelve historical IDs including journal compatibility. Owner Mode optional; retain verified import/export/recovery until replacements accepted. Normal public use without unlock; only approved projections, not raw attempts or private records.
07 Training stage/module/lesson matrices; Theory, Visual Lab, Exercises, Assessment, Revision, References. Preserve interactive and print parity.
08 Technical Library: twelve thematic collections, validated resources, no fabricated records.
09 Search ranking, bilingual aliases, codes, formulas, stable semantic anchors, related resources and destination-aware index.
10 Versioned records, mandatory mastery criteria, provenance, revision, retention and skills; separate public review from encryption; no inferred historical mastery.
11 Incremental release contracts and selected evidence, version checks, idempotence, exact source and digest binding, authenticated review and coherent materialization, privacy-safe rollback. Restricted archives outside public Git.
12 Integration and final QA. Prior 12.01–12.09 checkpoints retain their unresolved gates. 12.10 privacy, backup, preservation and ADR implementation:
- 12.10.7.7 Controlled Architecture Simplification accepted in synthetic scope only at de449251e37b2c02b2c9058575a9a1fca269e6f8.
- 12.10.8 Integration Readiness Remediation & Closure approved as plan; .1 documentation, .2 historical exposure/backup, .3 parity, .4 record contracts, .5 mastery/retention, .6 authenticated review/governance, .7 materialization, .8 CI/regression readiness, .9 closure audit. Exact dependencies and acceptance in [work register](V7_INTEGRATION_READINESS_REMEDIATION.md).
- 12.11 Full Regression Testing; 12.12 Cross-Browser & Device Validation; 12.13 Accessibility & Performance Validation; 12.14 Release Candidate Preparation; 12.15 Final Release Approval. Formal 12.11 entry after 12.10 closure; synthetic preparatory work may overlap only with explicit scope. Final release requires all applicable gates and separate approval.
13 Controlled PR review, merge, Pages deployment, published asset parity, smoke tests and privacy-safe rollback; separate authorization.
14 Cleanup and stabilization only after verified replacements, retained backups, reachability and acceptance. Never delete main or rewrite history. Separate post-stabilization rename to cnc only after RN-01–14 assessment and explicit approval; no assumption of Pages redirect.

## QA and release gates
- Preserve four stages, 24 modules, 192 lessons, 12 library collections and 534 inventory records; numerical parity not semantic parity. Resolve documented plan metadata differences and verify diagrams, revision cards, tools, adaptive and print.
- D01–D07 and DP-01–16 / PB-01–16 per ADR. Public approval before first public commit including feature branches, PRs, logs and artifacts; D03 public on GitHub but excluded from Pages and index by default; D06/D07 never public. Secrets never Git/Pages/CI. Actual data classification, historical exposure review and independent full project backup remain outstanding. No promise of erasure from third-party copies.
- Preserve v2/v5 and browser schema1, independent verified recovery; if needed, encrypted restricted copies outside public Git, protected plaintext handling, documented conditional applicability OL-05/06. No mandatory Drive, VeraCrypt, private backend or Owner Mode for normal public use.
- Mastery missing/partial/failed/100%, unlimited retries, best/latest complete/latest attempt distinct, historical versions and provenance, retention independent; official mastery/practical/certification require verified authority and evidence.
- Grid exact counts/divisors, no clipping or filler, keyboard, long bilingual titles. Search exact title/code, accents/aliases, stable section links, D03/D06/D07 excluded from public index, no unapproved evidence.
- Import/reimport duplicate/conflict checks, bounded recursive validation, exact identity, authenticated approval, coherent renderer/index/graph, independent recovery, concurrency/failure/revert and no unintended publication.
- Replace historical assertions on personal values with equivalent synthetic assertions; do not weaken coverage. Candidate-root full node/browser/link tests, Firefox/WebKit, axe, Lighthouse, manual keyboard/screen-reader, zoom/print/PDF and real-device QA; no WCAG claim from automated tests alone. Published parity only in separately authorized deployment stage.
- All 41 historical blockers retain statuses and scoped evidence per ADR. CI success does not close a blocker. No release with unresolved applicable mandatory gates. B29 protection and required checks are currently absent; B40 runtime warnings remain. A conditional N/A requires evidence and documented approval, not assumption.
- Production release, real-data handling, settings changes, history remediation, cleanup and rename remain separately authorized decisions. No rollback target may republish restricted data; V6.2.3 not assumed safe.

## Current decisions
Architecture accepted; synthetic integration accepted only within its exact validated scope. 12.10.8 plan accepted; execution is limited to individually scoped and explicitly authorized increments. This plan grants no additional implementation, data-handling, settings, publication, or release authorization. Stage 12.10 remains open; 12.11 formal entry is NO-GO until closure audit. [Traceability register](V7_INTEGRATION_READINESS_REMEDIATION.md) defines work order and evidence. No additional data storage vendor selected or required.


## 12.10.8.7.5 — Scoped graph acceptance (2026-12-25)
Exact tested source `fa868a1417bbebceb2cdbed12fa31d1ac9d2a7b9`: nine push workflows successful. Privacy 395/395 (run 51792274913/job 160116169163), UPM19–24 TAP 342–347 all pass; ownership/lifecycle TAP 261–269 pass. Candidate Node 24/24 and Playwright 132/132 (run 51792274963/job 160116170052), EN/RO graph navigation tests 131–132 pass. Original CI archives and acceptance report conserved privately in Drive with matching recorded SHA-256. Historical local Node 39/39 and browser harness 40/40 are overlapping evidence, not additive counts. Acceptance is limited to synthetic graph and isolated mount ownership/lifecycle; no universal DOM isolation, heap proof, arbitrary package classification, normal route integration or real authority established. GTH-08 OPEN; CFP12 incomplete; B18/B31/B32 partial, B30/B33/B29/B34/B40 open; EXP-G06/07 and AGR09–11 open. All historical blocker states and totals unchanged. Parent .7 remains in progress, not formally accepted. Stage 12.10 OPEN; 12.11 and production NO-GO. No .7.6–.7.9 reintegration or authorization granted by this record. Documentation commit CI is separate from tested source acceptance.
The .7.5 synthetic technical increment is complete; documentary closure awaits CI on this documentation-only commit. .7.6 remains not started in the reintegrated branch. Existing sequence and gates remain controlling.


## 12.10.8.7.6 — Scoped staging and reimport acceptance (2026-12-25)
Tested source `9ca2a92e7c0c948126324ac310c972dd36ee9458`: CI 9/9; Privacy 401/401, UPM25–30 TAP 358–363 pass (run 51799329986/job 160138608755); Candidate Node 24/24 and Playwright 132/132 (run 51799330020/job 160138608717). Prior local subset 45/45 overlaps CI. Original archives and permanent report conserved privately with matching SHA-256. Scoped synthetic acceptance only: canonical raw bundle, manifest/artifact binding, duplicate-key rejection, roundtrip, predecessor consistency and pure batch validation. Bounds 16 MiB and 16 packages are synthetic design limits. No authenticated provenance, persistent atomicity, real private handover, arbitrary classification or publication authority. GTH-08 OPEN; CFP12 incomplete; B18/B31/B32 partial; B29/B30/B33/B34/B40 open; EXP-G06/07 and AGR09–11 open. Historical totals unchanged: 6 R /18 P /15 O /1 U /1 U-Blocked; OL 4 prior PASS /6 BLOCKED. Stage 12.10 OPEN; 12.11 and production NO-GO. .7.7–.7.9 not started in reintegration. Documentary closure awaits CI on this documentation-only commit.
This dated record supersedes the previous .7.5 status snapshot: .7.5 documentary closure passed CI 9/9 at 814da4c55c138e09558f672f1a8a442692050eee. .7.6 technical increment complete; .7.7 requires separate authorization.


## 12.10.8.7.7 — Scoped synthetic CAS acceptance (2026-12-25)
Tested source `43342106d53a4d73388fbf0fa60842ee42f2fcbb`: nine push workflows successful; previously verified Privacy 407/407, UPM31–36 6/6 (run 51804113742), Candidate Node 24/24 and Playwright 132/132 (run 51804113651), Browser QA 53/53 (run 51804113672). Local UPM31–36 evidence already conserved; counts not additive. Original CI ZIPs conserved privately with verified SHA-256: Privacy `5f640d4dd7af19ff8789afd19c706c0f2ea09e730673b7b38d94146aca1c97e5`; Candidate `413b2745254da811178aabefe40a4d0d185336d13d6c777dea4a11702b30e883`. Permanent acceptance report conserved and read back in private evidence folder. Scoped acceptance only: single-process in-memory synthetic CAS, competing tickets, stale/replay denial, interruption, corrupt bytes, cleanup fault before swap and complete verified reader sets. No durable or interprocess atomicity, physical crash recovery, authenticated authority, real private data or publication guarantee. GTH-08 OPEN; CFP12 incomplete; B18/B31/B32 partial; B29/B30/B33/B34/B40 open; EXP-G06/07 and AGR09–11 open. Historical totals unchanged: 6 R /18 P /15 O /1 U /1 U-Blocked; OL 4 prior PASS /6 BLOCKED. Stage 12.10 OPEN; 12.11 and production NO-GO. Parent .7 not formally accepted. This dated record supersedes the earlier .7.7 planned-only status; .7.8 and .7.9 remain not started in reintegration. Documentary closure requires separate CI on the documentation-only commit. No additional authorization granted.


## 2026-12-25 — 12.10.8.7.8 scoped synthetic rollback acceptance
Software SHA ce6a577a0edda86f150530f019cdf865d310e6f9 and predecessor 5cf75898958d68d04377796a2526c36e183a2342 CI9/9. Final Privacy419/419, UPM37–42 TAP348–353, RBQA01–06 TAP354–359, Candidate Node24/24, Playwright132/132, Browser53/53. Known snapshot registry, explicit current eligibility/revocation, distinct payload restoration with new binding/digest, monotonic generation, failure preserves active identity, capacity 1–64, authority false. In-memory synthetic only; no policy-version migration, durable recovery or actual renderer restoration. Original Privacy and Candidate ZIP CRC and Drive SHA256 verified; permanent report https://docs.google.com/document/d/1BG8eLD_4g6umPCR-V1M6Hcfou0sd6GNV-D7a_8OpN1Q/edit . Documentary CI pending. GTH-08 OPEN, CFP12 incomplete, B32 PARTIAL, all formal blockers unchanged. Parent .7 and 12.10 OPEN; .7.9 not started; 12.11 and production NO-GO.


## 2026-12-25 — 12.10.8.7.9 scoped synthetic E2E acceptance
Software SHA 4c66ec223110478bdba7c592510fd65c61f2ba1e CI9/9; Privacy426/426, Candidate Node24/24, Playwright136/136, Browser53/53, rehearsal19/19. UPM43–47 and EQA01–04 pass; CAS rollback to fixed-fixture DOM/index/graph/print EN/RO with exact active binding. Restored source mapping is not authenticated authority. UPM48 legacy regression pass and readiness assessment records About synthetic demonstration exposure: mandatory exclusion before release, no actual removal or release approval. Original Privacy/Candidate ZIP CRC and Drive SHA256 verified. Permanent report https://docs.google.com/document/d/1jgWuWH4zMU61c-HhTyOeAHW9hx4Ch9VgH9Y9c_yRZfA/edit . Documentary CI pending. GTH-08 OPEN, CFP12 incomplete, B32 PARTIAL, all formal blockers unchanged; parent .7 and 12.10 OPEN; 12.11 and production NO-GO.

## 12.10.8.8 maintenance checkpoint (2026-12-25)
Tested SHA cdaf6c083c2a3cc32f3e0b18f4e8a20f1732b6ad: CI9/9. See [maintenance and RN assessment](V7_INTEGRATION_READINESS_REMEDIATION.md). Scoped synthetic evidence only; permanent original ZIP conservation and final .9 reconciliation pending. All formal blockers unchanged; 12.10 OPEN, 12.11 and production NO-GO.

## 12.10.8.8 — Original evidence conservation (2026-12-25)
Software cdaf6c083c2a3cc32f3e0b18f4e8a20f1732b6ad and documentary 489921f4880953b877a2e24475318dea0b406ed1 both CI9/9. Original ZIP CRC and SHA-256 verified locally and against private Drive metadata: Privacy logs_140078296298.zip (67005 bytes, 426/426), Drive 1sGswcYKjV92BNO5zpncFf7Jwn4ADlCQD, SHA256 1441796f02e33787db2c8b7c9db9d2ed4b5d949ff5e483daef49f71c0ecc231c; Learning logs_140078296309.zip (11250 bytes), Drive 1TTLuYfj_jzyzRt3Hj-aX_Gn6y5ZfbOUk, SHA256 e16875bbd55f02ef4da077bb1438dcc25026e4aae32eaa090f2e3cd6e1226da9; Candidate logs_140078296565.zip (85027 bytes, Node24/24, Chromium136/136, maintenance12/12), Drive 1q8ea3Zvu60pXHUSPB8MwQK7jUgAPo139, SHA256 c6b71f19340868301d25356909fd23a55953ed42a733c5beae348f428981ca26. CIM10 original evidence conservation complete. RN02 scoped inventory 20 matching lines in README, browser QA, robots and sitemap; RN10 no dedicated agent path in complete tree, external references unverified. Neither is exhaustive. .9 individual reconciliation pending; all formal blockers unchanged; 12.10 OPEN; 12.11 and production NO-GO.

## 12.10.8.9 audit disposition (2026-12-25)
See [individual gate reconciliation](V7_FINAL_INTEGRATION_AUDIT.md). HOLD formal 12.11 entry; no blocker promotion; CIM10 complete; current documentary CI pending verification. 12.10 OPEN; production NO-GO.
