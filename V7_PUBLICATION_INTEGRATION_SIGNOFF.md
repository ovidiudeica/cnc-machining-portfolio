# V7 publication integration sign-off — 12.08.5
Decision: conditional acceptance for continued integration only. Production NO-GO.
Evidence: commit 0419bc5400db5b4d5ef2ac019bc34b456b108dc6; eight successful workflows. Release rehearsal run 51268607829, job 158367698799, log confirms 9 tests, 9 passed, 0 failed/skipped. Candidate QA 51268607922, privacy 51268607822, foundation 51268607861, synthetic browser privacy 51268607909, learning 51268607735, design browser 51268607815, Browser QA 51268607779. Reported cumulative 742 is not an independently deduplicated count.
Verified scope: synthetic activation/rollback, altered package and forged status rejection, exact digest/declared source commit review matching, missing review rejection, persistent snapshot readback, duplicate destination rejection, no snapshot on invalid review. Browser staging negative tests and empty export guard previously passed.
Open release blockers:
- P01 critical: authenticated GitHub approval, actual checked-out commit binding, required checks and protected branch policy; flags and digest are not authentication.
- P02 critical: materialized snapshot is not consumed by lesson renderer; preserve all existing interactive content, rubrics, print and legacy anchors. Search projection updates lesson body only; rebuild topics, documents and graph from same revision.
- P03 critical: privacy scan is advisory, public repository must never receive unreviewed packages or private records. Owner backup/migration and historical exposure review pending.
- P04 high: browser positive import/export and reimport history continuity; staging is volatile and starts empty. Handover engine not wired to private session.
- P05 critical: filesystem rename is not crash-durable transaction or Git deployment. Bind snapshot identity to source and policy as well as package digest; verify generated file hashes, concurrent writers, recovery and reviewed revert.
- P06 high: authoritative mastery criteria/provenance and lifecycle gates not enforced end-to-end.
- P07 high: cross-browser/manual accessibility, full regression, actual deployment/rollback and independent release approval.
- P08 maintenance: Actions checkout/setup-node v4 runtime deprecation warning; evaluate upgrade before release.
Compare main to architecture-v7 before this report: ahead 508, behind 0, baseline 233e8b89f07181e8d8bc5df05ef203c92e976727; API returned 300 files (possible truncation), none under docs in returned subset. Do not infer exhaustive file inventory from capped compare.
Next: 12.09 Legacy Routes & Content Preservation. Carry all blockers into final integration gate. No merge, deployment, private data migration or cleanup authorized by this sign-off.
