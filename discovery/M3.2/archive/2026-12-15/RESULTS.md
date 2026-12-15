# M3.2 P0 — historical experimental ledger

**Status: OPEN.** This document freezes the completed historical scorer records; the new instrumented comparison has not yet been accepted. No formal feasibility approval, hidden cases, or claim of algorithm superiority.

Original approved-method smoke: run [49331206877](https://github.com/gryszzz/HOLOS/actions/runs/49331206877), source commit `f685ce12fccd3914a83a0e9490db2311f63ec56c`. All 80 emitted records preserved in [original-historical-scorer-records.json](original-historical-scorer-records.json). Eight raw-trace artifacts were listed as unexpired at the time of archival; they are not embedded in the historical scorer JSON.

Optimized exploratory smoke: run [49449846548](https://github.com/gryszzz/HOLOS/actions/runs/49449846548), source commit `485e3536739bf1acf8b02f302ebf7b451334e0a7`. All 100 emitted records preserved in [optimized-historical-scorer-records.json](optimized-historical-scorer-records.json). All ten artifact uploads missed their intended path; GitHub lists no artifacts for this run. Historical traces and unmeasured counters are unavailable, not reconstructed. The earlier partial archive remains unchanged.

Two distinct sparse cases repeated in passive and active modes: this is a **proof of concept, not a comparative statistical result**. Zero incorrect issued commitments is descriptive, not evidence of zero error in a population. The ten observations per arm are summarized by median and maximum (not p95). Historical primitive instrumentation differs between engines and is incomplete. The data are public, not blinded. Hard failures are retained including unavailable counters.

## Historical summaries

| Run | Arm | n | Sparse recovered | Wrong commits | Exhausted | Hard failures | Median s | Max s |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 49331206877 | public-smoke (G0, passive) | 10 | 0/2 | 0 | 0 | 0 | 1.336554 | 10.033073 |
| 49331206877 | public-smoke (CAGS, passive) | 10 | 1/2 | 0 | 0 | 0 | 0.962834 | 32.869392 |
| 49331206877 | public-smoke (OMP, active) | 10 | 0/2 | 0 | 2 | 2 | 19.293591 | 60.017280 |
| 49331206877 | public-smoke (CAGS, active) | 10 | 0/2 | 0 | 2 | 2 | 17.039539 | 60.024781 |
| 49331206877 | public-smoke (G0, active) | 10 | 0/2 | 0 | 1 | 1 | 20.234272 | 60.009748 |
| 49331206877 | public-smoke (HOLOS, active) | 10 | 0/2 | 0 | 2 | 0 | 14.865169 | 47.454689 |
| 49331206877 | public-smoke (HOLOS, passive) | 10 | 0/2 | 0 | 2 | 0 | 1.314268 | 10.308126 |
| 49331206877 | public-smoke (OMP, passive) | 10 | 0/2 | 0 | 0 | 0 | 1.406543 | 33.959945 |
| 49449846548 | public-smoke (OMP, passive) | 10 | 0/2 | 0 | 0 | 0 | 0.102065 | 15.481077 |
| 49449846548 | public-smoke (CAGS, passive) | 10 | 1/2 | 0 | 0 | 0 | 0.141571 | 43.574287 |
| 49449846548 | public-smoke (LATTICE, active) | 10 | 2/2 | 0 | 0 | 0 | 0.157744 | 1.087883 |
| 49449846548 | public-smoke (G0, passive) | 10 | 0/2 | 0 | 0 | 0 | 0.103170 | 0.231655 |
| 49449846548 | public-smoke (HOLOS, passive) | 10 | 0/2 | 0 | 2 | 0 | 0.152194 | 0.664304 |
| 49449846548 | public-smoke (G0, active) | 10 | 0/2 | 0 | 0 | 0 | 0.198679 | 0.377751 |
| 49449846548 | public-smoke (CAGS, active) | 10 | 1/2 | 0 | 0 | 0 | 0.197848 | 34.793995 |
| 49449846548 | public-smoke (OMP, active) | 10 | 0/2 | 0 | 0 | 0 | 0.151865 | 16.090903 |
| 49449846548 | public-smoke (LATTICE, passive) | 10 | 2/2 | 0 | 0 | 0 | 0.119136 | 1.028586 |
| 49449846548 | public-smoke (HOLOS, active) | 10 | 0/2 | 0 | 2 | 0 | 0.164287 | 0.598083 |

## Every historical case-arm outcome

| Run | Arm | Case | Seconds | Status | Exact positive recovery | Candidate evals | Exhausted | Reason |
|---|---|---|---:|---|---|---:|---|---|
| 49331206877 | public-smoke (G0, passive) | STANDARD:G0:0 | 6.752253 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (G0, passive) | STANDARD:G0:1 | 5.430370 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (G0, passive) | STANDARD:SPARSE:0 | 9.906573 | UNRESOLVED | false | 448272 | false | no_fit |
| 49331206877 | public-smoke (G0, passive) | STANDARD:SPARSE:1 | 10.033073 | UNRESOLVED | false | 448272 | false | no_fit |
| 49331206877 | public-smoke (G0, passive) | STANDARD:BOUNDARY:0 | 0.094855 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, passive) | STANDARD:BOUNDARY:1 | 0.098913 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, passive) | STANDARD:LARGER:0 | 0.089390 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, passive) | STANDARD:LARGER:1 | 0.086753 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, passive) | STANDARD:ALIAS:0 | 2.316448 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (G0, passive) | STANDARD:ALIAS:1 | 0.356660 | COMMIT | null | 16272 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:G0:0 | 4.915269 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:G0:1 | 4.053792 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:SPARSE:0 | 32.772785 | UNRESOLVED | false | 898560 | false | no_fit |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:SPARSE:1 | 32.869392 | COMMIT | true | 898560 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:BOUNDARY:0 | 0.070138 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:BOUNDARY:1 | 0.072249 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:LARGER:0 | 0.066346 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:LARGER:1 | 0.064579 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:ALIAS:0 | 1.649411 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (CAGS, passive) | STANDARD:ALIAS:1 | 0.276257 | COMMIT | null | 16272 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:G0:0 | 22.713445 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:G0:1 | 15.873737 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:SPARSE:0 | 60.009207 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| 49331206877 | public-smoke (OMP, active) | STANDARD:SPARSE:1 | 60.017280 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| 49331206877 | public-smoke (OMP, active) | STANDARD:BOUNDARY:0 | 12.414631 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:BOUNDARY:1 | 9.412589 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:LARGER:0 | 41.041768 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:LARGER:1 | 45.263971 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:ALIAS:0 | 11.522683 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (OMP, active) | STANDARD:ALIAS:1 | 12.097201 | COMMIT | null | 16272 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:G0:0 | 19.978915 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:G0:1 | 14.100164 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:SPARSE:0 | 60.018906 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:SPARSE:1 | 60.024781 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:BOUNDARY:0 | 10.834000 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:BOUNDARY:1 | 8.525389 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:LARGER:0 | 33.611419 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:LARGER:1 | 38.758790 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:ALIAS:0 | 10.432160 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (CAGS, active) | STANDARD:ALIAS:1 | 11.436332 | COMMIT | null | 16272 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:G0:0 | 23.675309 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:G0:1 | 16.793235 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:SPARSE:0 | 60.009748 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| 49331206877 | public-smoke (G0, active) | STANDARD:SPARSE:1 | 53.445025 | UNRESOLVED | false | 448272 | false | no_fit |
| 49331206877 | public-smoke (G0, active) | STANDARD:BOUNDARY:0 | 13.323942 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:BOUNDARY:1 | 9.720999 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:LARGER:0 | 41.618054 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:LARGER:1 | 47.599107 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:ALIAS:0 | 12.262366 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (G0, active) | STANDARD:ALIAS:1 | 13.353460 | COMMIT | null | 16272 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:G0:0 | 17.222140 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:G0:1 | 12.508199 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:SPARSE:0 | 47.454689 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:SPARSE:1 | 37.285718 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:BOUNDARY:0 | 9.549595 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:BOUNDARY:1 | 7.133071 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:LARGER:0 | 28.897291 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:LARGER:1 | 33.039679 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:ALIAS:0 | 9.122511 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (HOLOS, active) | STANDARD:ALIAS:1 | 9.713346 | COMMIT | null | 16272 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:G0:0 | 6.561542 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:G0:1 | 5.510472 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:SPARSE:0 | 10.284484 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:SPARSE:1 | 10.308126 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:BOUNDARY:0 | 0.100800 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:BOUNDARY:1 | 0.102300 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:LARGER:0 | 0.099879 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:LARGER:1 | 0.096562 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:ALIAS:0 | 2.260410 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (HOLOS, passive) | STANDARD:ALIAS:1 | 0.368125 | COMMIT | null | 16272 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:G0:0 | 7.091220 | COMMIT | true | 321936 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:G0:1 | 5.941410 | COMMIT | true | 293376 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:SPARSE:0 | 32.797175 | UNRESOLVED | false | 710928 | false | no_fit |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:SPARSE:1 | 33.959945 | UNRESOLVED | false | 710928 | false | no_fit |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:BOUNDARY:0 | 0.097473 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:BOUNDARY:1 | 0.098778 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:LARGER:0 | 0.097253 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:LARGER:1 | 0.094313 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:ALIAS:0 | 2.423373 | COMMIT | null | 113664 | false |  |
| 49331206877 | public-smoke (OMP, passive) | STANDARD:ALIAS:1 | 0.389714 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:G0:0 | 0.202649 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:G0:1 | 0.133515 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:SPARSE:0 | 15.123341 | UNRESOLVED | false | 710928 | false | no_fit |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:SPARSE:1 | 15.481077 | UNRESOLVED | false | 710928 | false | no_fit |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:BOUNDARY:0 | 0.076255 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:BOUNDARY:1 | 0.069301 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:LARGER:0 | 0.072230 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:LARGER:1 | 0.069780 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:ALIAS:0 | 0.118009 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (OMP, passive) | STANDARD:ALIAS:1 | 0.086122 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:G0:0 | 0.225100 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:G0:1 | 0.181236 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:SPARSE:0 | 43.011866 | UNRESOLVED | false | 898560 | false | no_fit |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:SPARSE:1 | 43.574287 | COMMIT | true | 898560 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:BOUNDARY:0 | 0.101406 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:BOUNDARY:1 | 0.099280 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:LARGER:0 | 0.107882 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:LARGER:1 | 0.101568 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:ALIAS:0 | 0.163435 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (CAGS, passive) | STANDARD:ALIAS:1 | 0.119706 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:G0:0 | 0.281103 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:G0:1 | 0.205110 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:SPARSE:0 | 1.078133 | COMMIT | true | 448368 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:SPARSE:1 | 1.087883 | COMMIT | true | 448368 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:BOUNDARY:0 | 0.131655 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:BOUNDARY:1 | 0.126089 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:LARGER:0 | 0.132586 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:LARGER:1 | 0.139639 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:ALIAS:0 | 0.175850 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (LATTICE, active) | STANDARD:ALIAS:1 | 0.136137 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:G0:0 | 0.231655 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:G0:1 | 0.134116 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:SPARSE:0 | 0.188250 | UNRESOLVED | false | 448272 | false | no_fit |
| 49449846548 | public-smoke (G0, passive) | STANDARD:SPARSE:1 | 0.197836 | UNRESOLVED | false | 448272 | false | no_fit |
| 49449846548 | public-smoke (G0, passive) | STANDARD:BOUNDARY:0 | 0.075893 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:BOUNDARY:1 | 0.087031 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:LARGER:0 | 0.067826 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:LARGER:1 | 0.071002 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:ALIAS:0 | 0.115692 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (G0, passive) | STANDARD:ALIAS:1 | 0.090648 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:G0:0 | 0.242351 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:G0:1 | 0.182040 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:SPARSE:0 | 0.645072 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:SPARSE:1 | 0.664304 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:BOUNDARY:0 | 0.110012 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:BOUNDARY:1 | 0.099993 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:LARGER:0 | 0.100469 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:LARGER:1 | 0.100715 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:ALIAS:0 | 0.173296 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (HOLOS, passive) | STANDARD:ALIAS:1 | 0.131093 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:G0:0 | 0.316762 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:G0:1 | 0.262628 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:SPARSE:0 | 0.350678 | UNRESOLVED | false | 448272 | false | no_fit |
| 49449846548 | public-smoke (G0, active) | STANDARD:SPARSE:1 | 0.377751 | UNRESOLVED | false | 448272 | false | no_fit |
| 49449846548 | public-smoke (G0, active) | STANDARD:BOUNDARY:0 | 0.160251 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:BOUNDARY:1 | 0.159487 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:LARGER:0 | 0.155824 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:LARGER:1 | 0.162591 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:ALIAS:0 | 0.224745 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (G0, active) | STANDARD:ALIAS:1 | 0.172613 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:G0:0 | 0.313362 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:G0:1 | 0.269055 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:SPARSE:0 | 34.793995 | UNRESOLVED | false | 898560 | false | no_fit |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:SPARSE:1 | 33.678589 | COMMIT | true | 898560 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:BOUNDARY:0 | 0.159355 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:BOUNDARY:1 | 0.161607 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:LARGER:0 | 0.162889 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:LARGER:1 | 0.164889 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:ALIAS:0 | 0.223333 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (CAGS, active) | STANDARD:ALIAS:1 | 0.172364 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:G0:0 | 0.235018 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:G0:1 | 0.207580 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:SPARSE:0 | 14.727661 | UNRESOLVED | false | 710928 | false | no_fit |
| 49449846548 | public-smoke (OMP, active) | STANDARD:SPARSE:1 | 16.090903 | UNRESOLVED | false | 710928 | false | no_fit |
| 49449846548 | public-smoke (OMP, active) | STANDARD:BOUNDARY:0 | 0.128592 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:BOUNDARY:1 | 0.121211 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:LARGER:0 | 0.127348 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:LARGER:1 | 0.129982 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:ALIAS:0 | 0.168778 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (OMP, active) | STANDARD:ALIAS:1 | 0.134951 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:G0:0 | 0.206438 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:G0:1 | 0.137576 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:SPARSE:0 | 1.028586 | COMMIT | true | 448368 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:SPARSE:1 | 1.007163 | COMMIT | true | 448368 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:BOUNDARY:0 | 0.083700 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:BOUNDARY:1 | 0.081122 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:LARGER:0 | 0.084891 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:LARGER:1 | 0.081614 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:ALIAS:0 | 0.138081 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (LATTICE, passive) | STANDARD:ALIAS:1 | 0.100696 | COMMIT | null | 16272 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:G0:0 | 0.248912 | COMMIT | true | 321936 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:G0:1 | 0.206737 | COMMIT | true | 293376 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:SPARSE:0 | 0.571354 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:SPARSE:1 | 0.598083 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:BOUNDARY:0 | 0.136909 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:BOUNDARY:1 | 0.131623 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:LARGER:0 | 0.136668 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:LARGER:1 | 0.139609 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:ALIAS:0 | 0.188965 | COMMIT | null | 113664 | false |  |
| 49449846548 | public-smoke (HOLOS, active) | STANDARD:ALIAS:1 | 0.138771 | COMMIT | null | 16272 | false |  |

## Closure criteria

- Preserve the exact historical source and results; no imputed traces.
- Preflight artifact upload/download with hash validation before full public panel.
- Re-execute all five methods in both modes under existing 60 s, 2 GiB, 48 reads and STANDARD counters (one million each). Source-level integer/rational operation accounting, operand magnitude bounds, logical reservation ledgers, per-case transcripts and outputs. Record any instrumentation-induced failures as failures.
- Independent terminal process after worker exit, no scoring feedback; not third-party custody. Full public schedule/trace cross-arm audit, scorer isolation and enforcement review.
- Archive actual records and environment/source hashes on a run-specific archive branch. P0 report must be tied to the commit and run. No promotion to formal feasibility from a 10-case-per-arm smoke.
- GRAVITY-01 preserved as inconclusive. No new physics, hidden populations, protocol changes or Lean/M3.3 implementation until ledger acceptance.
