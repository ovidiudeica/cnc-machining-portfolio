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

## V7.1.05 — Permanent evidence acceptance (2026-12-26)
Owner explicitly accepted final visual matrix 16/16 (12 original + 4 corrected locked Owner Mode) and native English file chooser localization limitation VE-G02. VE-G01 and scoped VE-G03 passed in prior review; AMR-01–16 acceptance recorded, formal closure conditional on documentary CI. Scoped accessibility only, not comprehensive WCAG certification.
Software SHA 66482580ac290ce0440fdeb49ec67f165bb44968: prior CI PR 9/9 + push 2/2, candidate Playwright 178/178, AMR 10/10, DS/GS/HP 30/30, maintenance 12/12, UPM48 2/2 retained. Candidate tree 75080b48800900b0a85f75fc74872533e9b695c0 unchanged. Original workflow cf06f75c0010ed597c3f5ada09fb444d951f9e1f run 51960109593 job 160651205345; supplemental workflow 7694831d3f20f60007cf26b1e34a46da55a60f34 run 51961656962 job 160656063012.
Permanent Drive folder https://drive.google.com/drive/folders/1CeG1g70XGiBw0jbS3Ye6Q4BuMPrySRbR . Four required archives downloaded from Drive and CRC verified. Artifact 17915594606 (Drive 1qT85TTn8VBMWwn44MjikhmyNc28ez08D), 1764725 bytes, SHA-256 2f68949dc647e831b3b5d1355581e476e835c19ea0308723e123fca79df52278; artifact 17917680929 (Drive 1MhA7xbBzCLeqBbYiFCTk1M1FNw5tPVGf), 123816 bytes, SHA-256 1411b47b6c18fa34dfa9358b9340ab085c53aab506bd3d7492ef451439eef2b1. Both match provider digests; embedded manifests each 133 unique paths, PNG hashes 16/16 and 4/4 match. Loose copies are redundant, not required archival evidence.
QA logs_140461233961.zip (Drive 1SHpo5r7fsA_s7H-e4NJz2eHA4to03PvU), 30136 bytes, SHA-256 1f917ce1fe93a104debf45c33d86acec64f2af54cf093959d871d53f3c77d0e0; logs_140465694932.zip (Drive 1KwcruLCTm_Cbzb65vxBYW-6Sagcavk2M), 32209 bytes, SHA-256 5019f916997c608a2e7fd47c32470f5fa907e6f232bded3a057cb1c0af26993f. Both CRC pass and content matches artifact IDs, sizes, digests and capture counts. Log hashes are local archival fingerprints, not provider digests.
V7.1.01–04 CLOSED; GS-01–08 and HP-01–12 retained; Feature Freeze active, SIM-01–14 conserved; GTH-08 OPEN, B32 PARTIAL, FA-01–03 HOLD, FA-04 NOT GRANTED; historical gates 6 R/18 P/15 O/1 U/1 U-Blocked unchanged; B02/B03 reserved for Codex; 12.10 OPEN, 12.11 NO-GO. V7.1.06 NOT STARTED. No software changes, merge, main, Pages, settings or publication. See V7_1_05_ABOUT_ME.md.
