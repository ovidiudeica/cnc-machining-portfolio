# v7.0 — Architecture & Requirements (consolidated Stage 01 specification)
Status: consolidated 2026-12-24 under [ADR-V7-001](V7_ADR_001_AND_BLOCKER_RECONCILIATION.md). Accepted architecture and scoped synthetic implementation; production NO-GO. Historic original Stage 01 evidence remains in Git history; main baseline 233e8b89f07181e8d8bc5df05ef203c92e976727; validated code de449251e37b2c02b2c9058575a9a1fca269e6f8. Earlier runs 50930746885, 50930746952 and 50664768810 were baseline evidence, not current V7 QA. Stage 00 historical audit remains partially open. [Final scoped sign-off](V7_ARCHITECTURE_SIMPLIFICATION_SIGNOFF.md).
## Routes and information architecture
Home index.html, about.html, library.html and training.html; query routing retains stage/module/lesson and stable anchors. Existing dashboard, roadmap, journal, fundamentals, programming, projects, exercises, glossary, certificates, skills and other legacy routes remain compatible. Six About Me primary sections and historical identifiers:
| Primary section | Historical subviews / IDs |
|---|---|
| Learning Progress & Roadmap | dashboard, progress, roadmap |
| Assessments & Exercises | assessments, exercises |
| Revision & Retention | revision, retention |
| Skills Matrix | skills |
| Courses & Certificates | courses, certificates |
| CNC Portfolio | portfolio |
Journal remains a compatibility destination with explanatory UI; reviewed technical journal evidence is repository-only, no private link. All twelve historical IDs retained; preserve EX-001–050 and PRJ-001–010 links, EN/RO, Back/Forward and focus. Public plans are definitions, not completed evidence. LinkedIn/GitHub links outside grid. Training six sections Theory, Visual Lab, Exercises, Assessment, Revision, References; preserve interactive/print. Four stages, 24 modules, 192 lessons; Technical Library twelve collections. Header search visible. Preserve numeric inventory and reconcile semantic parity separately.
## Data contracts and privacy
ADR D01–D07 and DP/PB are authoritative. D01 reviewed education; D02 minimal approved learning evidence; D03 approved repository-only details, public on GitHub but not Pages/index; D04 professional profile external LinkedIn; D05 nonsensitive local preferences; D06 restricted outside public Git, encrypted if retained; D07 fail closed. No secrets in public Git, CI or logs. Unknown fields and nested values require classification; structural validation and advisory scan are not semantic clearance.
Educational lesson package v1, Learning Records v4 (stable IDs, versioned mandatory criteria, attempts and provenance), Private Bundle v5, Public Learning Records review contract v1 and classified review v1 are separate contracts. Website review projections derived from explicitly selected validated source, not arbitrary imported projections. Exact destination, source, policy, revision, content and selection digest required; current matching is not authenticated approval. No official mastery, practical verification or certification inferred. Preserve v2 archive, v5 and browser schema1 readers. Unknown and legacy evidence unverified. Actual mapping, complete course/certificate/project/journal metadata and progress aggregation remain pending. Original personal documents excluded; credential metadata only if verified and approved. One source of truth; no unnecessary profile duplication.
Normal public operation does not require unlock, Drive, VeraCrypt, private backend or private storage. Optional Owner Mode keeps encrypted local import/export, memory-only session, lock/pagehide and no plaintext persistence; compromised origin/device can read unlocked data. Not server authentication or sync. Preserve original records and independent project backup before destructive changes; if restricted data requires retention, independently verified encrypted copies outside public Git and protected environment for plaintext/paging risks. Conditional applicability needs owner decision and evidence. No promise of recoverability without testing. Historical exposure separate; no destructive action or history rewrite authorized.
## Mastery, design and search
All mandatory criteria correct in a valid verified attempt; no averaging, unlimited retries, best/latest complete/latest attempt separate, retention distinct. Aggregate only when all required children mastered; practical/certification need verified evidence. Publication independent. Current candidates explicitly unverified.
Navigation cards icon/title/relevant metadata only, no filler or short descriptions. Uniform six-card grid uses divisors 1/2/3 according to space; other families exact divisors constrained by readable width, filtered lists exempt. Test 320/390/768/1440, EN/RO, zoom and keyboard; manual accessibility outstanding.
Public search only from website-approved allowlist, bilingual synonyms/diacritics, CNC codes/formulas, stable semantic anchors/crosslinks. D03 excluded by default, D06/D07 always excluded, synthetic preview and Owner Mode excluded. No approved evidence materialization yet. Publication: incremental exact source/revision/digest, pre-public semantic approval, authenticated review/required checks, version conflicts/idempotence, consistent renderer/index/graph, durable/recoverable materialization and privacy-safe revert. Current gate is review-only; no production writer or authority. ChatGPT study workspace, website durable reference/evidence, GitHub-first development, Codex only if needed.
## Acceptance and dependencies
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

See [consolidated master plan](V7_MASTER_PLAN.md), [traceability and remediation](V7_INTEGRATION_READINESS_REMEDIATION.md), and original ADR for DP-01–16, PB-01–16, OL-01–10, B01–41 and RN-01–14. Existing synthetic QA demonstrates implemented scope only; cross-browser, performance, manual accessibility, parity, actual classification, backup, historical audit, authenticated approval, materialization and release gates remain. No status is changed by this specification. Real-data, repository settings, merge/deployment, cleanup and rename require separate approval.
