# v7.0 Stage 00 — Baseline technical audit
Status: partial inventory completed; architecture gate remains open.
Baseline main SHA 233e8b89f07181e8d8bc5df05ef203c92e976727. Before this report architecture-v7 was one documentation commit ahead, zero behind.
## Verified inventory
4 stages, 24 modules, 192 lessons (3 completed, 117 reference, 72 planned); 204 glossary records, 50 programs, 22 skills, 50 exercise plans, 10 project plans, 6 courses. Stage module counts 10/5/4/5; module lesson counts 10 or 6. Seven direct data checks passed: unique lesson IDs, exactly one stage per module, bilingual lesson titles, valid stage references, stage/module/lesson counts.
## Baseline blob IDs
- docs/data/portfolio.json cb722155c2d0e7a03e6779ea8192531f67dcc2ab
- docs/training.js a73ba51826533bf5b554de204e6fb923c94629d6
- docs/study.js 4b3789037468de5c340fe893d7d9b6309b18ef80
- docs/dashboard.js e57aa91230dda0dae56290fcff6e47ae2216e799
- docs/search.js 4f50e41701de7f4b2c932d9c91439ad6f25c80f5
- docs/shell.js 02ed120a45eabb95733efc38b93a1e4bec68d59c
- docs/portfolio.js 04c9d4955e064ae94eca81e62ec9aafcd7b44c84
- docs/sections.js 7d7543aa0ead037d14f609338d8850d11604d87a
- docs/skills.js d32228e36c9dcc768b46701016bf29aa7bed7c31
- docs/language.js 675082d456e91135ac15fc432192da33020945f9
- docs/adaptive.js f21858a68cd73231cd2e7fadc0b05c0cdc12b51e
- docs/interactive.js 148bf499ae988ee2a726f5ab2e7eca530b9ff0d7
- docs/simulation.js 55db7d8f6af5a2032f347cd7f6d528092c9e14c0
- docs/style.css 49995331834cf0b20bbfb80801212d3078fa9a55
- tests/qa.mjs dd6a3972346d8e6848250ad39b085cfe9c9f6ef0
- tests/browser.spec.mjs f1cff678445865e7b75727a4d4df6310ebc1a78a
- tests/link-integrity.mjs 67ef9d52e0e2208e8358cdeebe727912afa5df6f
- .github/workflows/browser-qa.yml 4eceab05fc39376f4aed95e1ee99c112b19f6424
## Findings
A01 Critical: public JSON combines curriculum and personal evidence (assessment, recordedAnswers, assessmentAttempts, journal, skills evidence). Renderers training, portfolio, sections, skills and dashboard consume it. Separate publication readiness from mastery. Do not copy personal values into audit, fixtures or new public assets.
A02 High: public Git history and documentation require privacy review; hiding UI cannot retract previous exposure. No history rewrite in this stage.
A03 High: schema-1 local backup uses cnc-study-v57 namespace, 5 MiB limit, validation and rollback. It excludes official assessments. Local browser storage is not authenticated or encrypted. Preserve migration compatibility; no automatic deletion.
A04 High: search already normalizes bilingual text and diacritics, ranks exact titles and supports topic anchors. Current index covers stages/modules/lessons/topics/vocabulary/glossary only. Extend explicit allowlist to codes, formulas and other approved resources; do not index private data.
A05 High: QA asserts actual historical results and notes/mistake UI. Replace personal fixtures with synthetic equivalents and retain behavioral coverage. Published parity list must include new assets.
A06 Medium: stage module counts and lesson counts vary; fixed three columns cannot fill every grid without fillers. Use divisor-aware layouts or meaningful grouping; verify on real viewports.
A07 Medium: sitemap lists 12 landing routes; preserve existing query routes, record IDs and section anchors. Private pages must not expose data even via direct URL.
A08 Medium: notes/mistakes used by study, interactive and dashboard retention; remove UI only after dependency and backup migration.
## Next gate
Complete full tree/history/workflow inventory and baseline execution; specify private data storage, threat model, route map, publication schema and grid rules in stage 01. Local-only owner-imported private manifest is a candidate, not authenticated cross-device storage. No private data may enter public Git or CI. Existing QA results are documentary evidence only; no browser suite rerun in this audit. No production files modified.
