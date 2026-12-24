# V7 Repository Governance Readiness — AGR09–11
2026-12-24 — read-only inventory, not enforcement or approval.
Repository ID 1503244814; public; individual owner; default main; owner admin; connector reports admin/maintain/push/pull/triage. Auto merge false; merge commit, squash, rebase true; update branch false. Open PR search returned zero. Combined legacy commit status for 683f529dcd87cd3e169208814469fb1eae2b09d4 returned empty; nine push workflows independently verified successful, not proof of required checks or PR enforcement.
AGR09 PARTIAL: effective branch protection for main and architecture-v7, inherited rulesets, bypass actors, full collaborator inventory, plan limits and Actions permissions unavailable through current connector. Unknown is not absent. Obtain read-only settings evidence separately; do not change settings.
AGR10 PARTIAL: proposed policy requires exact PR head/merge SHA, expected check identity and trusted app ID, successful completed result, applicable event, no stale/skipped/cancelled/missing checks. Push CI alone insufficient. Trusted app IDs and effective required checks unavailable. No authority.
AGR11 PROPOSED ONLY: require independent PR review, stale dismissal and latest push approval, required checks bound to trusted app, restrict bypass and force push/deletion, review owner lockout and recovery before activation. Record current settings and recovery path before separately authorized changes; verify effective rules afterward. No settings changes, no PR creation, no real provider enrollment. B29/B34 remain OPEN; production NO-GO.

## 12.10.8.6.4.1 — Effective evidence reconciliation
Both 976573a45a6560c1e81765a85ee2dfb85897f8b2 and cb832dc5f5868d3343e0513ae9bff50f813cb4e7: push CI 9/9. Branch GET for main and architecture-v7 reports protected=false, protection.enabled=false, enforcement_level=off, contexts=[], checks=[]. Rulesets GET includes_parents=true returns []. This supersedes earlier unknown summary for these exposed fields only. Detailed protection GET both branches returns 403 integration access; effective rules/branches endpoint rejected by connector. Full bypass, inherited effective rules, plan, Actions settings and collaborator inventory remain unverified.
### Workflow source inventory (architecture-v7, 11 files)
| File | Job IDs | Events | Explicit permissions |
|---|---|---|---|
| browser-qa.yml | chromium (local/published matrix) | push, dispatch | contents read |
| link-qa.yml | links | main/reliability push with paths, dispatch, schedule | contents read |
| qa.yml | integrity | push, pull_request | unspecified |
| quality-audit.yml | compatibility, accessibility, lighthouse | main/reliability push, dispatch | contents read |
| v7-browser-privacy.yml | browser | architecture-v7 push | contents read |
| v7-candidate-qa.yml | candidate | architecture-v7 push | contents read |
| v7-design-browser.yml | browser | architecture-v7 push | contents read |
| v7-design-qa.yml | grid | architecture-v7 push | contents read |
| v7-full-migration.yml | rehearsal (OS matrix) | architecture-v7 push | contents read |
| v7-privacy-qa.yml | synthetic-privacy | architecture-v7 push, dispatch | contents read |
| v7-release-rehearsal.yml | rehearsal | architecture-v7 push, dispatch | contents read |
Only qa.yml declares pull_request. All seven V7 workflows lack PR triggers. Duplicate job IDs browser and rehearsal require actual check-run context/app mapping before selecting required checks. All checkout/setup actions use version tags, not immutable SHA; only release rehearsal explicitly disables checkout credential persistence. Artifact upload exists in browser, link, quality and design-browser workflows; public evidence must remain synthetic. No workflow changes made. Inventory is architecture-v7 source only, not main workflow parity or enabled-state proof.
### AGR09–11 matrix
AGR09 PARTIAL: branch summary and ruleset list confirmed; need owner-authorized read-only detailed branch protection, effective rules, bypass actors, collaborator roles, plan and Actions settings. AGR10 PARTIAL: push CI verified, PR trigger gap confirmed; need exact PR/merge check-run names, app IDs and enabled workflow state; no PR created. AGR11 PROPOSED: plan unique check contexts, PR triggers and least privilege, immutable action pinning and credential minimization; require independent reviewer, stale dismissal, no bypass/force push, recovery and lockout assessment. Before activation obtain owner settings evidence and separately authorize changes. No authority promotion; B29/B34 OPEN; production NO-GO.
