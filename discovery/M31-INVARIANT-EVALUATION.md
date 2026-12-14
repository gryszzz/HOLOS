# M3.1 — Symmetry-orbit routing, completeness and noise sensitivity

## Abstract
An archive-trained geometry router is extended by a frozen signed-coordinate-permutation wrapper that transports the observation design and polynomial coefficients into a stored frame before running the selected policy. On 300 fresh authored truths, axis exchange, reflection and quarter rotation preserve all paired acquisition action IDs and rejection outcomes at caps 1–3, with no additional measurement cost. Scaling outside the declared group still triggers fallback. A separately verified exhaustive 1,539-law compatibility ledger and a degree/bound sensitivity surface show that finite conditional identification depends on both the audit space and the noise assumptions. Independent known-reference calibration controls demonstrate simultaneous per-case error coverage under exchangeability, not localization of structural blame. No independent custody or unrestricted structural identification.

## Frozen protocol
[Policy freeze](M31-INVARIANT-FREEZE.md) at e51663cfcb88c2d3098c91246cdf649a5933e801. Fresh seed 48329171; first 30 per prior family from a shuffled 600-case generator draw, 300 base truths, five paired coordinate configurations. Signed permutations map public coordinates and law coefficients, preserve action IDs, and run the selected policy in the matched stored frame. Ties use transformed public ordered coordinates; no generator truth or unread observations are supplied. The same authored families, not independent novel-family custody. Scaling by 2 transports the nominal proposal with continuous coefficients for validation comparison only; finite dictionary acceptance is evaluated in identity geometry. The raw policy oracle is retrospective over the four untransported selectors; the augmented oracle includes the invariant wrapper. Exceeding the raw oracle is possible because the policy class changes.

| Domain/cap | Known orbit /300 | Legacy rejections | Invariant rejections | Invariant reads | Raw oracle | Augmented oracle | Action sequence matches /300 |
|---|---:|---:|---:|---:|---:|---:|---:|
| identity/1 | 300 | 150 | 150 | 300 | 150 | 150 | 300 |
| identity/2 | 300 | 196 | 196 | 457 | 196 | 196 | 300 |
| identity/3 | 300 | 218 | 218 | 627 | 218 | 218 | 300 |
| swap/1 | 300 | 80 | 150 | 300 | 117 | 150 | 300 |
| swap/2 | 300 | 173 | 196 | 457 | 182 | 196 | 300 |
| swap/3 | 300 | 202 | 218 | 627 | 211 | 218 | 300 |
| sign/1 | 300 | 80 | 150 | 300 | 150 | 150 | 300 |
| sign/2 | 300 | 173 | 196 | 457 | 196 | 196 | 300 |
| sign/3 | 300 | 202 | 218 | 627 | 218 | 218 | 300 |
| quarter_turn/1 | 300 | 80 | 150 | 300 | 117 | 150 | 300 |
| quarter_turn/2 | 300 | 173 | 196 | 457 | 182 | 196 | 300 |
| quarter_turn/3 | 300 | 202 | 218 | 627 | 211 | 218 | 300 |
| scaled_nonorbit/1 | 0 | 85 | 85 | 300 | 150 | 150 | 189 |
| scaled_nonorbit/2 | 0 | 154 | 154 | 515 | 191 | 191 | 171 |
| scaled_nonorbit/3 | 0 | 194 | 194 | 661 | 218 | 218 | 124 |

All tested signed permutations preserve identity sequences and outcomes, and no conflicting matched policy assignments occur. All caps show zero false rejection under matched noise. The non-orbit scaled cases have zero matches and no improvement over fallback. This is transport within a specified finite group, not a general geometric classifier. The reported cases share truth and noise between configurations and cannot be counted as independent replicates.

## Explicit finite completeness
Original finite law space: affine slopes a,b in integer [-4,4], quadratic coefficients c,d,e in integer [-3,3], at most one nonzero, free intercept. Size 81(1+18)=1539. Independent Cartesian-product enumeration visits every law, stores extrema of the residual vector and the minimum compatible bound (max residual minus min residual)/2. Separate verifier enumerates expected IDs by sparse terms, checks each law exactly once, verifies extrema against the original solver and checks the compatible set. Numerical residual comparison has tolerance 1e-10; unlike integer polynomial kernels, this is not an exact rational noise feasibility certificate. 300/300 ledgers verified; omission and flipped compatibility controls rejected. One complete worked ledger is archived; others regenerate deterministically. This certifies finite enumeration, not inclusion of physical truth.

## Audit language and noise-assumption surface
On fixed three-read identity acquisitions, recompute all original finite compatibility sets over five assumed bound multipliers, then audit their singleton laws in P_d, d=2–5, using exact integer evaluation kernels on the whole public channel. No adaptive reacquisition in this sensitivity test. Candidate space remains the original 1539-law discrete grammar; degree refers to the perturbation audit language, not continuous model fitting or new candidate enumeration. Every conditional count includes its incorrect-equation denominator. Undefined precision when zero identifications is not perfect precision. A broad valid witness on a true control is not a false rejection.

| Assumed bound scale / degree | Rejection | Inside false rejection /30 | Conditional | Wrong conditional / conditional | Ambiguity | Unresolved |
|---|---:|---:|---:|---:|---:|---:|
| 0.75/2 | 287 | 21 | 13 | 4/13 (30.77%) | 0 | 0 |
| 0.75/3 | 287 | 21 | 10 | 1/10 (10.00%) | 3 | 0 |
| 0.75/4 | 287 | 21 | 0 | 0/0 (undefined) | 13 | 0 |
| 0.75/5 | 287 | 21 | 0 | 0/0 (undefined) | 13 | 0 |
| 1/2 | 218 | 0 | 82 | 52/82 (63.41%) | 0 | 0 |
| 1/3 | 218 | 0 | 52 | 22/52 (42.31%) | 30 | 0 |
| 1/4 | 218 | 0 | 0 | 0/0 (undefined) | 82 | 0 |
| 1/5 | 218 | 0 | 0 | 0/0 (undefined) | 82 | 0 |
| 1.25/2 | 206 | 0 | 94 | 64/94 (68.09%) | 0 | 0 |
| 1.25/3 | 206 | 0 | 64 | 34/64 (53.13%) | 30 | 0 |
| 1.25/4 | 206 | 0 | 0 | 0/0 (undefined) | 94 | 0 |
| 1.25/5 | 206 | 0 | 0 | 0/0 (undefined) | 94 | 0 |
| 1.5/2 | 201 | 0 | 99 | 69/99 (69.70%) | 0 | 0 |
| 1.5/3 | 201 | 0 | 69 | 39/69 (56.52%) | 30 | 0 |
| 1.5/4 | 201 | 0 | 0 | 0/0 (undefined) | 99 | 0 |
| 1.5/5 | 201 | 0 | 0 | 0/0 (undefined) | 99 | 0 |
| 2/2 | 200 | 0 | 100 | 70/100 (70.00%) | 0 | 0 |
| 2/3 | 200 | 0 | 70 | 40/70 (57.14%) | 30 | 0 |
| 2/4 | 200 | 0 | 0 | 0/0 (undefined) | 100 | 0 |
| 2/5 | 200 | 0 | 0 | 0/0 (undefined) | 100 | 0 |

At the matched bound and degree 3, 22/52 conditional singleton equations are wrong against generator truth; 30 correctly specified controls are conditionally identified. Degree 4 eliminates conditional commitment in this suite by certifying ambiguity for every survivor, not by finding the true equation. Tightening the assumed bound to .75 times nominal falsely excludes 21/30 in-grammar cases. Increasing it to twice nominal yields 40/70 wrong degree-three conditional identifications. This is a sensitivity surface, not a confidence interval or a justified selection of a function class. The previous familiar-geometry error rate was 57/117 (48.72%), not a majority; the swapped rate 107/167 (64.07%) was a majority. Both must be shown with scope.

## Known-reference simultaneous calibration control
For each of six regimes, generate 1200 independent calibration/evaluation batches. Calibration obtains 399 independent absolute residuals at known reference responses; evaluation uses 18 independent future errors from the same continuous law. Bound is the calibration maximum. Under iid continuous exchangeability the probability that any future error exceeds it is exactly 18/(399+18) = 4.3165%. A bounded-support feasibility test then has at most that per-case probability of falsely excluding the true law due to these errors. Adaptive selection from these 18 pre-generated errors cannot increase that bound. The fixed comparator assumes .22 regardless of true noise scale or family. Exclusion is defined by residual spread >2B with free intercept; this is true-law infeasibility, not necessarily rejection of the entire dictionary. This simulation does not integrate calibration into the routed acquisition pipeline, and assumes known reference responses. Drift, correlation, calibration bias, and global multiple-case control are not covered.

| Noise/scale | Fixed any violation /1200 | Calibrated any violation /1200 | Fixed true law excluded /1200 | Calibrated true law excluded /1200 | Mean calibrated bound |
|---|---:|---:|---:|---:|---:|
| uniform/1 | 0 | 41 | 0 | 3 | 0.21947074 |
| uniform/1.25 | 1173 | 44 | 1085 | 3 | 0.274309406 |
| uniform/2 | 1200 | 61 | 1200 | 4 | 0.438860146 |
| gaussian/1 | 951 | 58 | 704 | 8 | 0.40511355 |
| gaussian/1.25 | 1151 | 62 | 1055 | 10 | 0.505142704 |
| gaussian/2 | 1200 | 43 | 1200 | 7 | 0.809767929 |

Calibrated true-law exclusion ranges from 3 to 10/1200, versus up to 1200/1200 under the fixed bound. Observed simultaneous violation rates fluctuate around the rank guarantee. The calibrated bounds are often wider and may admit more incorrect equations; calibration is not structural adequacy. Per-case simultaneous error control is not global multiplicity adjustment across a research program.

## Reproduction
Run node discovery/m31-invariant-evaluation.js. [Numerical evidence](m31-invariant-evaluation-result.json). Prior archives unchanged. Independent custody remains open. Next test justified model classes, noisy continuous alternatives, calibration with unknown reference response, and invariant features beyond exact orbit matching.


## Calibration accounting follow-up

[Exact calibration replay and unified decision evaluation](M31-UNIFIED-EVALUATION.md) separately count individual residual exceedances, any exceedance in 18 errors, and free-intercept true-law exclusion. The 4.3165% joint rank probability refers to any exceedance; the smaller true-law exclusion rates measure a subset of that event. Historical numerical results are unchanged.
