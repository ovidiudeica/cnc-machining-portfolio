# v7 Stage 02 — Proof of Concept validation
Status: partial PASS; integration gate remains open.
Executed locally in Node.js v22.16.0 with synthetic data only: 23/23 named tests passed.
Crypto 4: AES-256-GCM, PBKDF2 SHA-256 600000 iterations, random 16-byte salt and 12-byte IV; roundtrip, wrong password, ciphertext tamper, independent randomness.
Public schema 4: minimal id/title EN-RO/publicationState allowlist, reject top-level and nested unexpected fields, reject mastery as publication state.
Mastery 6: perfect, partial, missing, empty criteria, duplicate criteria, nonboolean results.
Grid 1 parameterized test: 192 counts x 4 widths (320/390/768/1440), 768 cases; divisor selection and width arithmetic, not rendered browser layout.
Search 4: Romanian diacritics, case-insensitive symbol, exact G01 ranks ahead of G010, empty query.
Publication 4: identical record idempotence, conflicting batch rollback, malformed batch rollback, prototype pollution ID rejection. In-memory only.
Limitations: no persistent encrypted envelope, browser integration, private schema, session locking, migration, full public schema, nested mastery aggregation, attempt history, real content indexing, anchors, rendered grid, disk atomicity or full regression. G01 currently also matches G010 as a lower-ranked partial result; production code lookup should distinguish exact tokens. Public allowlist alone cannot prevent personal information embedded in allowed text. No real data used or copied. Stage 00 full tree/history and fresh QA remain open. Stage 03 production migration blocked pending these gates and owner backup/restore validation. No production code changed.
