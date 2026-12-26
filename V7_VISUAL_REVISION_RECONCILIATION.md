# 12.10.8.3.1 — Visual & Revision Reconciliation
Implementation increment under accepted CFP plan. CI pending at creation. Source SHA 74ade31b2d6ad9a1bafe0430ed0d644ae1b45286; original candidate educational data unchanged since 198eea2d1cbe78178b01673f448e978570be2c71. Nine successful prior push workflows. Only separated D01 educational sources used, no historical mixed dataset or real personal records.
## CFP-01/02
All 16 existing visual placements in 12 lessons, 14 distinct original SVG strings, preserved. Six module JSONs add explicit stable placement IDs and per-SVG text label pairs. No replacement of original SVG geometry, captions, titles, lesson bodies or other fields. Remove only new id/labels metadata and serialize original JSON to reproduce exact prior Git blob (VRC-02). Intentional reuse remains distinct placement identity. Shared projectVisual() applies explicit EN/RO text localization without editing source SVG geometry; selected language printed as well as Visual Lab. Not a general SVG sanitizer. Stable IDs are data/DOM identities, not new deep-link routes; aliases/search integration later .3.4/.7. No invented historical mapping. English terms/symbols and standard technical notation preserved where invariant; decimal commas localized RO, source numeric meaning unchanged. Actual rendered visual inspection and technical verification remain required. The 12 historical diagrams and four illustrations are not independently matched from authorized data, so CFP-01 partial; CFP-02 implemented pending QA.
| Lesson | Stable visual placement ID |
|---|---|
| intro-intro | VIS-intro-intro-machine-types |
| intro-intro | VIS-intro-intro-control-chain |
| intro-02 | VIS-intro-02-digital-chain |
| intro-02 | VIS-intro-02-dimensional-limits |
| intro-03 | VIS-intro-03-machine-types |
| intro-03 | VIS-intro-03-turning-axes |
| intro-03 | VIS-intro-03-origins |
| intro-06 | VIS-intro-06-digital-chain |
| drawings-02 | VIS-drawings-02-orthographic |
| drawings-03 | VIS-drawings-03-tolerance |
| metrology-07 | VIS-metrology-07-uncertainty |
| tools-05 | VIS-tools-05-overhang |
| coordinates-02 | VIS-coordinates-02-positions |
| coordinates-04 | VIS-coordinates-04-cartesian |
| coordinates-08 | VIS-coordinates-08-geometry |
| workholding-02 | VIS-workholding-02-location |
## CFP-03
Revision JSON unchanged at Git blob 9612946437d0f9f25faa6d46f663643af777412b. All 52 cards (8/12/32) preserved byte-for-byte, unique IDs, bilingual nonempty questions/answers; current UI exposes data-card-id on displayed card, retains reveal/next behavior. Prior differences of historical card projections for all three lessons remain unresolved: no original historical card content reconstructed or invented. No scores or personal state persisted. CFP-03 current-source verification only, not historical semantic closure.
## QA
VRC-01 inventory/IDs, VRC-02 exact prior source reconstruction, VRC-03 localized geometry and print projection, VRC-04 fail-closed missing label and escaping, VRC-05 52-card exact blob and IDs. New candidate Node step and four Chromium cases (all 16 visual placements EN/RO with decoded SVG + print DOM stub, all 52 card reveal/navigation EN/RO). Print stub verifies actual generated DOM, not native printing or visual PDF. Previous suites retained. No new authenticated approval, real publication, real backup or owner-local validation. B15/B16/B18/B19/B24 and all other blocker status records unchanged. Production NO-GO.


## V7.1.04 — Permanent evidence acceptance (2026-12-26)
HP-01–11 PASS; owner visual acceptance EN/RO desktop/mobile 4/4 granted. HP-12 evidence and documentation accepted, formal closure conditional on documentary CI. Isolated draft PR #9, branch v7.1-design-system only. Software SHA 3bc8e89dc5f4f519f13c54f796fa6b65979c7f49: PR CI 9/9, push 2/2, Candidate Playwright 168/168 including HP 10/10, GS 10/10, DS 10/10. Evidence workflow SHA 93834ca471798ccf8eb1903da703da654dace8cf, run 51952860903, job 160628444343; candidate tree fb0c014fc51b0f4a23471c38d1312757de9dec65. Visual evidence 4/4, allowlist 133/133, 40 contrast measurements minimum 7.4195, focus and reflow passed, zero page errors; scoped checks only, not comprehensive accessibility certification. No deployment.
Permanent Drive folder: https://drive.google.com/drive/folders/1RW6kdG_avuGt5AVs2LiVRgeP-_4kK4Ye . Artifact 17913846671, 308771 bytes, SHA-256 ceb3b65e71957d8a06a446760b772801d3bbab09cde95891d06fa525c8c67726. Prior recorded binary verification 6/6 (ZIP, four PNGs, manifest) retained without rerun. Newly downloaded QA archive logs_140440194364.zip (Drive ID 16lvz-N-ztSd_dQWiivC-qkJkIRfZnDEF), 29323 bytes, SHA-256 3e5f4f04d41af2d45cde33f61da1960b1ffddb42f496cce4f4e69ba5db40d587; ZIP CRC passed, log content matches workflow and software SHA, 4/4 visual evidence, 133/133 allowlist and artifact ID/size. Log hash is local archival fingerprint, not independent provider digest. Inventory 7/7. See [Homepage acceptance](V7_1_04_HOMEPAGE.md).
GS-01–08 accepted; Feature Freeze active (narrow completed Homepage exception), SIM-01–14 preserved; GTH-08 OPEN, B32 PARTIAL, FA-01–03 HOLD, FA-04 NOT GRANTED; historical gates 6 R/18 P/15 O/1 U/1 U-Blocked unchanged; B02/B03 residuals reserved for Codex; 12.10 OPEN, 12.11 NO-GO. V7.1.05 not started. No software changes, merge, main, Pages, settings or publication authorized.
