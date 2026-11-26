# Validation results — 16 September 2026

| Check | Result |
|---|---|
| Lossless book verifier | Passed: 2,748,621 bytes, 56,239 lines, 97 numbered chapters, 2,792 canonical passages, zero uncovered bytes/lines. |
| Book library and segmentation tests | 8 passed. |
| Engine full suite | 265 passed in 30 files. |
| Updated electional implementation | 7 passed, including one added overnight/full-range test; this rerun covers the subsequent electional changes. |
| Knowledge full suite | 1,765 passed in 62 files. |
| API suite excluding full-report tests | 195 passed in 17 files. |
| Full-report suite | 18 passed, including deterministic output, escaping, section/pointer coverage, and unknown birth time. |
| TypeScript checks | Engine, knowledge, and API passed. |
| Actual local HTTP smoke check | Health, catalog, adoption lookup, complete chapter 11 on the house-indications route, and chapter 83 through `/ai/answer` all passed. No provider key used. |
| Original project integrity | All 314 manifest files unchanged; zero missing originals. All installed workspace package links resolve inside this independent backend. |
| Route audit | All 270 explicit route declarations inventoried with source links and control mentions. |

The engine row and updated electional row overlap; they must not be added as if every test
were distinct. The API and full-report rows are disjoint and total 213 tests.

The source hash is `3f79edfae83b29bcc7f1cb6c03bcf924a5d6792c4bae1d0a29fa78270c75038f`.
There are 300 subject paths and 100 source-order paths, totaling 400 navigation paths.
The children parent contains 539 canonical passages, including cross-chapter references.

This verifies exact preservation and tested retrieval/computation behavior. Topic assignments
are an additive navigation aid; full-text and chapter-order access remain available. No paid
live model request was made. Provider behavior and a clinical/empirical validation of
historical astrological claims are not asserted by these tests.

Reproduce the complete suites with `npm test`, the structural proof with
`npm run book:verify`, static checks with `npm run typecheck`, the inventory with
`npm run api:audit`, original integrity with `node scripts/verify-copy.mjs`, and the HTTP
smoke check with `npx tsx scripts/smoke-backend.ts`.
