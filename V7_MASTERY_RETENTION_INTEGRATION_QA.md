# 12.10.8.5.6 — Integrated Mastery & Retention QA
Baseline 4eb41cfa1457aac0e869b196421c96609a511036: CI 9/9, Privacy 249/249, Candidate Node 24/24 and Chromium 121/121. Synthetic only. New tests MRTI-01–02 pending exact SHA CI.
## Acceptance evidence
| Criteria | Evidence / scope |
|---|---|
| MRT01–04 | MRTF01–05: canonical digest, strict JSON, truth table, 120 retries, four result selectors, history; MRTI01–02 join |
| MRT05–07 | MRTH01–10: 4/24/192 definition inventory, synthetic 192/192 positive coverage, missing mappings unavailable, required failure propagation, no averages; MRTI01 selected vs global |
| MRT08–10 | MRTE01–06: typed provenance, digest and reference validation, authority null only, historical 22 skill registry unavailable; MRTI01 joins theory evidence |
| MRT11–14 | MRTR01–10: baseline, UTC, reset, simultaneous groups, failed review without baseline, deterministic queue, measured original and mixed workloads |
| MRT15 | MRTI01 encrypted v5 roundtrip, v1 selection, truth/hierarchy/evidence/retention join, website allowlist, session lock; MRTI02 explicit digest prevalidation boundary. Existing ASI/LRCI and browser regression cover v2/schema1, historical conservation, pagehide/reload/export; no new browser claim until CI |
| MRT16 | Pending exact SHA CI and independent review of results; no automatic blocker closure |
P05: all required criteria in one complete attempt, no combining or averaging, retries without penalty within bounded input, separate best/latest/current/overall, retention does not revoke candidate, independent authority absent. All official flags false. Actual verified mastery unavailable.
## Residuals
RET-G05: memory snapshots only, no peak or leak proof. RET-G06: 384/4000/4000 tested, maximum valid fixture not established; copyReviewJson caps 150000 nodes, depth 32, 5 MiB and arrays 20000, effective limit depends on shape. RET-G07: new small encrypted integration test is not end-to-end performance benchmark. RET-G08: direct retention contract has no definition digest; MRTI02 tests explicit identity prevalidation and rejection of changed definitions, and demonstrates direct policy still accepts changed structurally valid definitions. No production adapter or authenticated historical binding introduced. This remains an integration limitation, not a resolved authority claim.
Prior measured medians original 75.547264/146.569923 ms, mixed 110.339601/214.158912 ms, Node v22.24.0; standard target <=2000 ms passed. RSS maximum observed 155492352 bytes, not peak.
B25 PARTIAL (actual mapping and digest integration), B26 OPEN (independent authority), B27 PARTIAL (actual records and historical skills unavailable), B28 PARTIAL (peak/capacity/end-to-end/digest limitations). Totals 6R/18P/15O/2U unchanged. v2/v4/v5/schema1/v1, Owner Mode, Journal, Notes, Mistakes and existing tests unchanged by this increment. No personal data, persistence, migration, backup, publication or settings changes. CFP12 reserved .8.7; authentication .8.6 not started.
