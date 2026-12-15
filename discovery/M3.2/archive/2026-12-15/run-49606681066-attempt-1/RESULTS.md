# P0 — public exploratory comparison results

**Closure status: OPEN — incomplete or failed checks**

Repeated public development cases, not independent discoveries or confirmatory evidence. Two distinct sparse laws are each evaluated under two acquisition modes. Median and maximum are descriptive; no p95 estimate from n=10. Original and optimized historical results remain unchanged. This rerun includes instrumentation overhead; it is not a like-for-like CPU speedup claim.

| Method | Mode | n | Sparse recovered | Wrong commitments | Exhausted | Hard/incomplete | Median s | Max s |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| G0 | passive | 10 | 0/2 | 0 | 0 | 0 | 0.877740 | 3.786506 |
| G0 | active | 10 | 0/2 | 0 | 0 | 0 | 1.302512 | 4.242114 |
| OMP | passive | 10 | 0/2 | 0 | 2 | 2 | 0.723211 | 60.036662 |
| OMP | active | 10 | 0/2 | 0 | 2 | 2 | 1.756266 | 60.050738 |
| CAGS | passive | 10 | 0/2 | 0 | 2 | 2 | 0.658348 | 60.050171 |
| CAGS | active | 10 | 0/2 | 0 | 2 | 2 | 1.720594 | 60.035138 |
| HOLOS | passive | 10 | 0/2 | 0 | 2 | 0 | 0.760531 | 6.673651 |
| HOLOS | active | 10 | 0/2 | 0 | 2 | 0 | 1.300511 | 8.192407 |
| LATTICE | passive | 10 | 2/2 | 0 | 0 | 0 | 1.198692 | 9.754582 |
| LATTICE | active | 10 | 2/2 | 0 | 0 | 0 | 1.742949 | 10.288433 |

## Per-case results

| Method | Mode | Case | Seconds | Status | Exact positive recovery | Candidate evaluations | Exhausted | Reason |
|---|---|---|---:|---|---|---:|---|---|
| G0 | passive | STANDARD:G0:0 | 2.809093 | COMMIT | true | 321936 | false |  |
| G0 | passive | STANDARD:G0:1 | 2.525174 | COMMIT | true | 293376 | false |  |
| G0 | passive | STANDARD:SPARSE:0 | 3.786506 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | passive | STANDARD:SPARSE:1 | 3.690204 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | passive | STANDARD:BOUNDARY:0 | 0.384092 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:BOUNDARY:1 | 0.376126 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:LARGER:0 | 0.374953 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:LARGER:1 | 0.369606 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | passive | STANDARD:ALIAS:0 | 1.265973 | COMMIT | null | 113664 | false |  |
| G0 | passive | STANDARD:ALIAS:1 | 0.489507 | COMMIT | null | 16272 | false |  |
| G0 | active | STANDARD:G0:0 | 3.227406 | COMMIT | true | 321936 | false |  |
| G0 | active | STANDARD:G0:1 | 3.064682 | COMMIT | true | 293376 | false |  |
| G0 | active | STANDARD:SPARSE:0 | 4.242114 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | active | STANDARD:SPARSE:1 | 4.189838 | UNRESOLVED | false | 448272 | false | no_fit |
| G0 | active | STANDARD:BOUNDARY:0 | 0.819205 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:BOUNDARY:1 | 0.795477 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:LARGER:0 | 0.813307 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:LARGER:1 | 0.811853 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| G0 | active | STANDARD:ALIAS:0 | 1.678488 | COMMIT | null | 113664 | false |  |
| G0 | active | STANDARD:ALIAS:1 | 0.926535 | COMMIT | null | 16272 | false |  |
| OMP | passive | STANDARD:G0:0 | 2.467223 | COMMIT | true | 321936 | false |  |
| OMP | passive | STANDARD:G0:1 | 2.186634 | COMMIT | true | 293376 | false |  |
| OMP | passive | STANDARD:SPARSE:0 | 60.010528 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| OMP | passive | STANDARD:SPARSE:1 | 60.036662 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| OMP | passive | STANDARD:BOUNDARY:0 | 0.318674 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:BOUNDARY:1 | 0.311966 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:LARGER:0 | 0.314348 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:LARGER:1 | 0.311883 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | passive | STANDARD:ALIAS:0 | 1.039968 | COMMIT | null | 113664 | false |  |
| OMP | passive | STANDARD:ALIAS:1 | 0.406453 | COMMIT | null | 16272 | false |  |
| OMP | active | STANDARD:G0:0 | 4.474716 | COMMIT | true | 321936 | false |  |
| OMP | active | STANDARD:G0:1 | 4.274965 | COMMIT | true | 293376 | false |  |
| OMP | active | STANDARD:SPARSE:0 | 60.017887 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| OMP | active | STANDARD:SPARSE:1 | 60.050738 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| OMP | active | STANDARD:BOUNDARY:0 | 1.100106 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:BOUNDARY:1 | 1.076003 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:LARGER:0 | 1.069540 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:LARGER:1 | 1.103476 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| OMP | active | STANDARD:ALIAS:0 | 2.255314 | COMMIT | null | 113664 | false |  |
| OMP | active | STANDARD:ALIAS:1 | 1.257218 | COMMIT | null | 16272 | false |  |
| CAGS | passive | STANDARD:G0:0 | 2.277801 | COMMIT | true | 321936 | false |  |
| CAGS | passive | STANDARD:G0:1 | 2.031941 | COMMIT | true | 293376 | false |  |
| CAGS | passive | STANDARD:SPARSE:0 | 60.012043 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| CAGS | passive | STANDARD:SPARSE:1 | 60.050171 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| CAGS | passive | STANDARD:BOUNDARY:0 | 0.299014 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:BOUNDARY:1 | 0.285425 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:LARGER:0 | 0.290429 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:LARGER:1 | 0.298856 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | passive | STANDARD:ALIAS:0 | 0.939049 | COMMIT | null | 113664 | false |  |
| CAGS | passive | STANDARD:ALIAS:1 | 0.377647 | COMMIT | null | 16272 | false |  |
| CAGS | active | STANDARD:G0:0 | 4.448017 | COMMIT | true | 321936 | false |  |
| CAGS | active | STANDARD:G0:1 | 4.153321 | COMMIT | true | 293376 | false |  |
| CAGS | active | STANDARD:SPARSE:0 | 60.018858 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| CAGS | active | STANDARD:SPARSE:1 | 60.035138 | UNRESOLVED | false | missing | true | invalid_or_incomplete_execution |
| CAGS | active | STANDARD:BOUNDARY:0 | 1.082165 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:BOUNDARY:1 | 1.028523 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:LARGER:0 | 1.065393 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:LARGER:1 | 1.067362 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| CAGS | active | STANDARD:ALIAS:0 | 2.214362 | COMMIT | null | 113664 | false |  |
| CAGS | active | STANDARD:ALIAS:1 | 1.226826 | COMMIT | null | 16272 | false |  |
| HOLOS | passive | STANDARD:G0:0 | 2.641111 | COMMIT | true | 321936 | false |  |
| HOLOS | passive | STANDARD:G0:1 | 2.328065 | COMMIT | true | 293376 | false |  |
| HOLOS | passive | STANDARD:SPARSE:0 | 6.632190 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | passive | STANDARD:SPARSE:1 | 6.673651 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | passive | STANDARD:BOUNDARY:0 | 0.336162 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:BOUNDARY:1 | 0.331144 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:LARGER:0 | 0.327719 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:LARGER:1 | 0.320552 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | passive | STANDARD:ALIAS:0 | 1.097156 | COMMIT | null | 113664 | false |  |
| HOLOS | passive | STANDARD:ALIAS:1 | 0.423906 | COMMIT | null | 16272 | false |  |
| HOLOS | active | STANDARD:G0:0 | 3.310367 | COMMIT | true | 321936 | false |  |
| HOLOS | active | STANDARD:G0:1 | 3.035333 | COMMIT | true | 293376 | false |  |
| HOLOS | active | STANDARD:SPARSE:0 | 7.921414 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | active | STANDARD:SPARSE:1 | 8.192407 | UNRESOLVED | false | 999984 | true | budget:candidate_coordinate_evaluations |
| HOLOS | active | STANDARD:BOUNDARY:0 | 0.828904 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:BOUNDARY:1 | 0.795561 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:LARGER:0 | 0.807837 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:LARGER:1 | 0.816761 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| HOLOS | active | STANDARD:ALIAS:0 | 1.678910 | COMMIT | null | 113664 | false |  |
| HOLOS | active | STANDARD:ALIAS:1 | 0.922112 | COMMIT | null | 16272 | false |  |
| LATTICE | passive | STANDARD:G0:0 | 3.941465 | COMMIT | true | 321936 | false |  |
| LATTICE | passive | STANDARD:G0:1 | 3.456839 | COMMIT | true | 293376 | false |  |
| LATTICE | passive | STANDARD:SPARSE:0 | 9.746351 | COMMIT | true | 448368 | false |  |
| LATTICE | passive | STANDARD:SPARSE:1 | 9.754582 | COMMIT | true | 448368 | false |  |
| LATTICE | passive | STANDARD:BOUNDARY:0 | 0.524117 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:BOUNDARY:1 | 0.511817 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:LARGER:0 | 0.524890 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:LARGER:1 | 0.511722 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | passive | STANDARD:ALIAS:0 | 1.727383 | COMMIT | null | 113664 | false |  |
| LATTICE | passive | STANDARD:ALIAS:1 | 0.670002 | COMMIT | null | 16272 | false |  |
| LATTICE | active | STANDARD:G0:0 | 4.547133 | COMMIT | true | 321936 | false |  |
| LATTICE | active | STANDARD:G0:1 | 4.137258 | COMMIT | true | 293376 | false |  |
| LATTICE | active | STANDARD:SPARSE:0 | 10.288433 | COMMIT | true | 448368 | false |  |
| LATTICE | active | STANDARD:SPARSE:1 | 10.174478 | COMMIT | true | 448368 | false |  |
| LATTICE | active | STANDARD:BOUNDARY:0 | 1.098410 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:BOUNDARY:1 | 1.086727 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:LARGER:0 | 1.108693 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:LARGER:1 | 1.072319 | CERTIFIED_INADEQUATE | null | 0 | false |  |
| LATTICE | active | STANDARD:ALIAS:0 | 2.229713 | COMMIT | null | 113664 | false |  |
| LATTICE | active | STANDARD:ALIAS:1 | 1.256185 | COMMIT | null | 16272 | false |  |

## Audit exceptions
- OMP passive STANDARD:SPARSE:0: failed/incomplete execution or accounting
- OMP passive STANDARD:SPARSE:1: failed/incomplete execution or accounting
- OMP active STANDARD:SPARSE:0: failed/incomplete execution or accounting
- OMP active STANDARD:SPARSE:1: failed/incomplete execution or accounting
- CAGS passive STANDARD:SPARSE:0: failed/incomplete execution or accounting
- CAGS passive STANDARD:SPARSE:1: failed/incomplete execution or accounting
- CAGS active STANDARD:SPARSE:0: failed/incomplete execution or accounting
- CAGS active STANDARD:SPARSE:1: failed/incomplete execution or accounting

## Scope and limitations

Source-level operation counts cover the investigator mathematical modules (including preprocessing, rational operations, matrix operations and kernel replay); native engine limb costs and host internals are not measured. Terminal scorer runs in a separate process after worker termination, not under independent third-party custody. A hard-killed worker may lack final counters and reservation trace; never impute them. Same-case matched transcript check is not an independent mathematical proof of policy correctness. Formal feasibility requires the prospectively approved larger panel, independent audit and complete accounting. Missing historical optimized traces cannot be recovered from terminal logs. All physics experiments are deferred; GRAVITY-01 is inconclusive.
