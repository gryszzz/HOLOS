# P0 — public exploratory comparison results

**Closure status: complete recorded smoke ledger; formal feasibility and independent custody still outstanding**

Repeated public development cases, not independent discoveries or confirmatory evidence. Two distinct sparse laws are each evaluated under two acquisition modes. Median and maximum are descriptive; no p95 estimate from n=10. Original and optimized historical results remain unchanged. This rerun includes instrumentation overhead; it is not a like-for-like CPU speedup claim.

| Method | Mode | n | Sparse recovered | Wrong commitments | Exhausted | Hard/incomplete | Median s | Max s |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| G0 | passive | 10 | 0/2 | 0 | 0 | 0 | 0.374773 | 1.375562 |
| G0 | active | 10 | 0/2 | 0 | 0 | 0 | 0.409290 | 1.131456 |
| OMP | passive | 10 | 0/2 | 0 | 0 | 0 | 0.242356 | 2.461014 |
| OMP | active | 10 | 0/2 | 0 | 0 | 0 | 0.402628 | 3.364109 |
| CAGS | passive | 10 | 1/2 | 0 | 0 | 0 | 0.302983 | 1.714397 |
| CAGS | active | 10 | 1/2 | 0 | 0 | 0 | 0.334269 | 1.690843 |
| HOLOS | passive | 10 | 0/2 | 0 | 2 | 0 | 0.304376 | 1.462807 |
| HOLOS | active | 10 | 0/2 | 0 | 2 | 0 | 0.603000 | 2.212507 |
| LATTICE | passive | 10 | 2/2 | 0 | 0 | 0 | 0.422835 | 3.396487 |
| LATTICE | active | 10 | 2/2 | 0 | 0 | 0 | 0.351144 | 1.925776 |

## Per-case results

| Method | Mode | Case | Seconds | Status | Exact positive recovery | Candidate evaluations | Exhausted | Reason |
|---|---|---|---:|---|---|---:|---|---|
| G0 | passive | STANDARD:G0:0 | 1.125997 | COMMIT | true | 321936 | false |  |
| G0 | passive | STANDARD:G0:1 | 0.856938 | COMMIT | true | 293376 | false |  |
| G0 | passive | STANDARD:SPARSE:0 | 1.375562 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | passive | STANDARD:SPARSE:1 | 1.357134 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | passive | STANDARD:BOUNDARY:0 | 0.189114 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:BOUNDARY:1 | 0.187948 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:LARGER:0 | 0.191656 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:LARGER:1 | 0.200104 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:ALIAS:0 | 0.509350 | COMMIT | null | 113664 | false |  |
| G0 | passive | STANDARD:ALIAS:1 | 0.240196 | COMMIT | null | 16272 | false |  |
| G0 | active | STANDARD:G0:0 | 0.911846 | COMMIT | true | 321936 | false |  |
| G0 | active | STANDARD:G0:1 | 0.855641 | COMMIT | true | 293376 | false |  |
| G0 | active | STANDARD:SPARSE:0 | 1.131456 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | active | STANDARD:SPARSE:1 | 1.119972 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | active | STANDARD:BOUNDARY:0 | 0.271587 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:BOUNDARY:1 | 0.270719 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:LARGER:0 | 0.282153 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:LARGER:1 | 0.283922 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:ALIAS:0 | 0.505570 | COMMIT | null | 113664 | false |  |
| G0 | active | STANDARD:ALIAS:1 | 0.313010 | COMMIT | null | 16272 | false |  |
| OMP | passive | STANDARD:G0:0 | 0.646363 | COMMIT | true | 321936 | false |  |
| OMP | passive | STANDARD:G0:1 | 0.541955 | COMMIT | true | 293376 | false |  |
| OMP | passive | STANDARD:SPARSE:0 | 2.461014 | UNRESOLVED | false | 710928 | false | no_fit |
| OMP | passive | STANDARD:SPARSE:1 | 2.289331 | UNRESOLVED | false | 710928 | false | no_fit |
| OMP | passive | STANDARD:BOUNDARY:0 | 0.127582 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:BOUNDARY:1 | 0.121564 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:LARGER:0 | 0.136550 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:LARGER:1 | 0.121910 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:ALIAS:0 | 0.313750 | COMMIT | null | 113664 | false |  |
| OMP | passive | STANDARD:ALIAS:1 | 0.170962 | COMMIT | null | 16272 | false |  |
| OMP | active | STANDARD:G0:0 | 0.975028 | COMMIT | true | 321936 | false |  |
| OMP | active | STANDARD:G0:1 | 0.852508 | COMMIT | true | 293376 | false |  |
| OMP | active | STANDARD:SPARSE:0 | 2.961172 | UNRESOLVED | false | 710928 | false | no_fit |
| OMP | active | STANDARD:SPARSE:1 | 3.364109 | UNRESOLVED | false | 710928 | false | no_fit |
| OMP | active | STANDARD:BOUNDARY:0 | 0.261585 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:BOUNDARY:1 | 0.277099 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:LARGER:0 | 0.280097 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:LARGER:1 | 0.278049 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:ALIAS:0 | 0.504918 | COMMIT | null | 113664 | false |  |
| OMP | active | STANDARD:ALIAS:1 | 0.300338 | COMMIT | null | 16272 | false |  |
| CAGS | passive | STANDARD:G0:0 | 0.705644 | COMMIT | true | 321936 | false |  |
| CAGS | passive | STANDARD:G0:1 | 0.563335 | COMMIT | true | 293376 | false |  |
| CAGS | passive | STANDARD:SPARSE:0 | 1.714397 | UNRESOLVED | false | 898560 | false | no_fit |
| CAGS | passive | STANDARD:SPARSE:1 | 1.671561 | COMMIT | true | 898560 | false |  |
| CAGS | passive | STANDARD:BOUNDARY:0 | 0.158342 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:BOUNDARY:1 | 0.152105 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:LARGER:0 | 0.156027 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:LARGER:1 | 0.160196 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:ALIAS:0 | 0.414154 | COMMIT | null | 113664 | false |  |
| CAGS | passive | STANDARD:ALIAS:1 | 0.191811 | COMMIT | null | 16272 | false |  |
| CAGS | active | STANDARD:G0:0 | 0.762428 | COMMIT | true | 321936 | false |  |
| CAGS | active | STANDARD:G0:1 | 0.669968 | COMMIT | true | 293376 | false |  |
| CAGS | active | STANDARD:SPARSE:0 | 1.690843 | UNRESOLVED | false | 898560 | false | no_fit |
| CAGS | active | STANDARD:SPARSE:1 | 1.679417 | COMMIT | true | 898560 | false |  |
| CAGS | active | STANDARD:BOUNDARY:0 | 0.220582 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:BOUNDARY:1 | 0.218616 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:LARGER:0 | 0.228974 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:LARGER:1 | 0.246061 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:ALIAS:0 | 0.403179 | COMMIT | null | 113664 | false |  |
| CAGS | active | STANDARD:ALIAS:1 | 0.265360 | COMMIT | null | 16272 | false |  |
| HOLOS | passive | STANDARD:G0:0 | 0.889564 | COMMIT | true | 321936 | false |  |
| HOLOS | passive | STANDARD:G0:1 | 0.692608 | COMMIT | true | 293376 | false |  |
| HOLOS | passive | STANDARD:SPARSE:0 | 1.418660 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | passive | STANDARD:SPARSE:1 | 1.462807 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | passive | STANDARD:BOUNDARY:0 | 0.162827 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:BOUNDARY:1 | 0.163129 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:LARGER:0 | 0.164935 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:LARGER:1 | 0.164680 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:ALIAS:0 | 0.408775 | COMMIT | null | 113664 | false |  |
| HOLOS | passive | STANDARD:ALIAS:1 | 0.199978 | COMMIT | null | 16272 | false |  |
| HOLOS | active | STANDARD:G0:0 | 1.483660 | COMMIT | true | 321936 | false |  |
| HOLOS | active | STANDARD:G0:1 | 1.301380 | COMMIT | true | 293376 | false |  |
| HOLOS | active | STANDARD:SPARSE:0 | 2.212507 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | active | STANDARD:SPARSE:1 | 2.156683 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | active | STANDARD:BOUNDARY:0 | 0.396280 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:BOUNDARY:1 | 0.393531 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:LARGER:0 | 0.397445 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:LARGER:1 | 0.410640 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:ALIAS:0 | 0.748214 | COMMIT | null | 113664 | false |  |
| HOLOS | active | STANDARD:ALIAS:1 | 0.457787 | COMMIT | null | 16272 | false |  |
| LATTICE | passive | STANDARD:G0:0 | 1.242309 | COMMIT | true | 321936 | false |  |
| LATTICE | passive | STANDARD:G0:1 | 0.941582 | COMMIT | true | 293376 | false |  |
| LATTICE | passive | STANDARD:SPARSE:0 | 3.396487 | COMMIT | true | 448368 | false |  |
| LATTICE | passive | STANDARD:SPARSE:1 | 3.374990 | COMMIT | true | 448368 | false |  |
| LATTICE | passive | STANDARD:BOUNDARY:0 | 0.267866 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:BOUNDARY:1 | 0.251939 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:LARGER:0 | 0.259376 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:LARGER:1 | 0.261551 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:ALIAS:0 | 0.562255 | COMMIT | null | 113664 | false |  |
| LATTICE | passive | STANDARD:ALIAS:1 | 0.283415 | COMMIT | null | 16272 | false |  |
| LATTICE | active | STANDARD:G0:0 | 0.758118 | COMMIT | true | 321936 | false |  |
| LATTICE | active | STANDARD:G0:1 | 0.694091 | COMMIT | true | 293376 | false |  |
| LATTICE | active | STANDARD:SPARSE:0 | 1.901073 | COMMIT | true | 448368 | false |  |
| LATTICE | active | STANDARD:SPARSE:1 | 1.925776 | COMMIT | true | 448368 | false |  |
| LATTICE | active | STANDARD:BOUNDARY:0 | 0.263982 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:BOUNDARY:1 | 0.223360 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:LARGER:0 | 0.246192 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:LARGER:1 | 0.241944 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:ALIAS:0 | 0.427780 | COMMIT | null | 113664 | false |  |
| LATTICE | active | STANDARD:ALIAS:1 | 0.274508 | COMMIT | null | 16272 | false |  |

## Audit exceptions
- No exceptions in the recorded structural/ledger/cross-arm checks.

## Scope and limitations

Source-level operation counts cover the investigator mathematical modules (including preprocessing, rational operations, matrix operations and kernel replay); native engine limb costs and host internals are not measured. Terminal scorer runs in a separate process after worker termination, not under independent third-party custody. A hard-killed worker may lack final counters and reservation trace; never impute them. Completed executions are checked against historical outcome and logical-work counters, exact checkpoint ledgers and applied resource settings. Same-case matched transcript check is not an independent mathematical proof of policy correctness. Formal feasibility requires the prospectively approved larger panel, independent audit and complete accounting. Missing historical optimized traces cannot be recovered from terminal logs. All physics experiments are deferred; GRAVITY-01 is inconclusive.
