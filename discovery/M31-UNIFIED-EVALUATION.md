# M3.1 — Unified decision policy: prospective integration and calibration accounting

## Abstract
A frozen unified procedure combines exact signed-permutation orbit matching, known-reference max-rank calibration, verified enumeration of a 1,539-law finite dictionary, and a predeclared robustness rule across noise bounds and audit degrees. On a fresh authored seed with 300 base truths, stability across the tested bounds does not reduce the incorrect conditional identification counts at the primary audit degrees 2–3: matched uniform noise gives 22/52 wrong conditional commitments, matched Gaussian gives 39/69. Expanding the declared audit family to degrees 2–5 removes all commitments, correct and incorrect, by withholding structural commitment. Nonexchangeable drift, heteroscedasticity and a grouped offset degrade noise coverage. These results separate simultaneous residual-envelope coverage, true-law exclusion, structural ambiguity and conditional commitment. No independent custody, physical justification of the grammar, or calibration of structural correctness.

## Calibration discrepancy resolved before the new evaluation
The prior calibration seed is replayed exactly in m31-calibration-replay.js. Three different events:
- Individual error exceeds the maximum of 399 independent absolute calibration residuals: probability 1/400 under continuous exchangeability.
- Any of 18 predesignated future errors exceeds that maximum: probability 18/417 under the same assumption.
- True law excluded by bounded free-intercept compatibility: residual spread exceeds twice the bound, a subset of the second event. An intercept shift can absorb one or more exceedances. This is not per-observation exclusion or necessarily rejection of the whole dictionary.

| Regime | Individual exceedance | Any exceedance | True law excluded | Batches with exceedance but no exclusion |
|---|---:|---:|---:|---:|
| uniform/1 | 43/21600 (0.20%) | 41/1200 (3.42%) | 3/1200 (0.25%) | 38 |
| uniform/1.25 | 47/21600 (0.22%) | 44/1200 (3.67%) | 3/1200 (0.25%) | 41 |
| uniform/2 | 64/21600 (0.30%) | 61/1200 (5.08%) | 4/1200 (0.33%) | 57 |
| gaussian/1 | 64/21600 (0.30%) | 58/1200 (4.83%) | 8/1200 (0.67%) | 50 |
| gaussian/1.25 | 67/21600 (0.31%) | 62/1200 (5.17%) | 10/1200 (0.83%) | 52 |
| gaussian/2 | 47/21600 (0.22%) | 43/1200 (3.58%) | 7/1200 (0.58%) | 36 |

The latter two columns match the historical archive exactly. The denominators are 21,600 individual errors and 1,200 batches per regime. Within-batch exceedances need not be independent; calibration is shared. These are marginal probabilities over calibration and future draws, not conditional guarantees for every observed calibration maximum.

## Predeclared integrated rule
[Rule freeze](M31-UNIFIED-FREEZE.md), commit 7a35c0265dd4f94729dbf3521bcc84e97a4a17f3. [Evaluation source commit](https://github.com/gryszzz/HOLOS/commit/13531d9ea5a267bee50841a749444a2d29b7777c), before numerical execution. Same-author freeze, not independent external preregistration. Public routing logs D4 (eight signed coordinate permutations), matched stored orbit, selected coordinate transformation and canonical coordinates, fallback flag and policy. Exact matching; no snapping. Initial and final exhaustive grammar scans checked by independent enumeration and residual-extrema verification, numerical tolerance 1e-10. At most 18 acquired errors including the initial history and three new reads. Calibration uses 399 known-reference residuals per case; one shared bound. Acquisition uses that base bound. On fixed acquired data recompute feasible finite sets at multipliers 1,1.25,1.5, and exact polynomial kernels over public history plus menu. Primary degrees 2–3, extended stress degrees 2–5; both predeclared, neither physically justified.

A unique base law must remain the same unique law at every sensitivity bound and every declared audit kernel must be certified zero before conditional commitment. An empty base set is rejection only if it is empty across all sensitivity bounds, otherwise unresolved. Two distinct feasible base laws or a verified nonzero exact perturbation certify ambiguity. Unsupported rank, unstable uniqueness or uncertified witnesses leave adequacy unresolved. All are conditional on the declared grammar, instrument and noise assumptions. No unconditional acceptance. The finite dictionary is always the same 1,539 integer-coefficient sparse quadratic laws with free intercept; degree sensitivity changes the ambiguity audit language, not the finite fitting dictionary.

The rank guarantee controls simultaneous true-law exclusion from noise under exchangeability: if every evaluation error is within the common envelope then every genuinely represented true response law has a feasible true intercept. The number of candidate laws, tested audit degrees and larger sensitivity bounds does not multiply the error probability of this shared event. This is not control of false inclusion, confidence in correctness, post-selection structural claims, or family-wise error across cases. For 300 cases, a Bonferroni upper bound using separate per-case max-rank calibration with 18 errors would require at least 107,982 reference residuals per case to reach 0.05 (not implemented). This is an example sufficient design, not a minimum over all valid multiple-case procedures. No unadjusted claim of global multiple-testing control.

## Fresh evaluation
Seed 61283917; 30 per each of the ten previous authored families, 300 base truths. Independent noise draws within each scenario, same underlying truths reused across five scenarios; not 1,500 independent truths. Calibration and history/future innovations are independent in matched uniform and Gaussian scenarios. The full 18-error stream is fixed in advance; acquisition uses successive innovations, not unobserved action-specific outcomes. Nonexchangeable stresses: future-only doubling of uniform noise, coordinate-dependent multiplicative heteroscedasticity, and exploratory grouped future offset ±0.5 shared within a case and absent from the reference batch. The grouped offset was added in the committed evaluation source before execution, not in the primary rule freeze; interpret as exploratory. Original declared finite grammar, three-read cap, and all thresholds unchanged.

| Noise / rule | Commitments | Wrong/commitments | Certified ambiguity | Unresolved | Rejection | Inside false rejection |
|---|---:|---:|---:|---:|---:|---:|
| matched_uniform / primary | 52 | 22/52 (42.31%) | 30 | 19 | 199 | 0/30 |
| matched_uniform / extended | 0 | 0/0 (undefined) | 82 | 19 | 199 | 0/30 |
| matched_gaussian / primary | 69 | 39/69 (56.52%) | 30 | 5 | 196 | 0/30 |
| matched_gaussian / extended | 0 | 0/0 (undefined) | 99 | 5 | 196 | 0/30 |
| future_drift / primary | 11 | 6/11 (54.55%) | 7 | 128 | 154 | 0/30 |
| future_drift / extended | 0 | 0/0 (undefined) | 18 | 128 | 154 | 0/30 |
| heteroscedastic / primary | 0 | 0/0 (undefined) | 0 | 142 | 158 | 11/30 |
| heteroscedastic / extended | 0 | 0/0 (undefined) | 0 | 142 | 158 | 11/30 |
| group_shift / primary | 0 | 0/0 (undefined) | 0 | 82 | 218 | 16/30 |
| group_shift / extended | 0 | 0/0 (undefined) | 0 | 82 | 218 | 16/30 |

Zero commitments make conditional error rate undefined, not zero measured error among claims. Stable-uniqueness sensitivity does not reduce wrong primary commitments relative to the base degree-3 conditional rule in any scenario. It does change rejection into unresolved when a larger bound restores a feasible explanation. At extended degrees every surviving base candidate has an ambiguity witness in this suite; every correct conditional commitment is also lost. This is not increased correctness.

| Noise | Base empty | Base singleton | Wrong base singleton | Base degree-3 conditional | Wrong base degree-3 conditional | Unstable singleton | Final primary wrong commitment | Reserved reads |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| matched_uniform | 218 | 82 | 52/82 (63.41%) | 52 | 22 | 0 | 22 | 622 |
| matched_gaussian | 201 | 99 | 69/99 (69.70%) | 69 | 39 | 9 | 39 | 649 |
| future_drift | 282 | 18 | 13/18 (72.22%) | 11 | 6 | 0 | 6 | 446 |
| heteroscedastic | 300 | 0 | 0/0 (undefined) | 0 | 0 | 0 | 0 | 15 |
| group_shift | 300 | 0 | 0/0 (undefined) | 0 | 0 | 0 | 0 | 304 |

## Integrated noise coverage and rejection
Full-stream coverage is separately scored from the adaptively stopped acquired subset. For nonexchangeable stress the 18 iid reference-scale innovations are not the actual 18 potential errors; full-stream coverage is not reported. Observed individual exceedances and any acquired exceedance are descriptive, because acquired length is adaptive. No exchangeability guarantee applies under stress.

| Noise | Acquired individual exceedances | Any acquired exceedance | Full18 individual exceedances | Any full18 exceedance | True law excluded / inside controls | Robust rule false rejection |
|---|---:|---:|---:|---:|---:|---:|
| matched_uniform | 8/3502 (0.23%) | 8/300 | 12/5400 (0.22%) | 12/300 | 0/30 | 0/30 |
| matched_gaussian | 11/3529 (0.31%) | 10/300 | 13/5400 (0.24%) | 12/300 | 0/30 | 0/30 |
| future_drift | 232/3326 (6.98%) | 215/300 | not applicable | not applicable | 25/30 | 0/30 |
| heteroscedastic | 1141/2895 (39.41%) | 300/300 | not applicable | not applicable | 30/30 | 11/30 |
| group_shift | 319/3184 (10.02%) | 300/300 | not applicable | not applicable | 30/30 | 16/30 |

The theoretical 4.3165% max-rank risk applies to the full matched 18-error stream; both matched scenarios observe 12/300 (4%). The integrated procedure has zero false rejections in 30 inside controls per matched scenario, but this small pilot cannot establish a zero error probability. Drift excludes the true law at base in 25/30 and the sensitivity rule withholds rejection in all 25. Heteroscedasticity and group shift exclude all 30 true laws at base; the robust decision still rejects 11 and 16 correct laws, respectively. Greater robustness is not proof of noise adequacy. A noise model with heterogeneity, reference drift or grouped effects needs its own calibration design.

## Geometry boundary controls
Every exact group transform of every fresh case matches its stored orbit (2,400/2,400) and returns identical logged canonical coordinates. A 1.001 uniform scale factor gives 300/300 fallbacks. Perturb a single reported menu coordinate, without silently rounding:

| Perturbation | Matched /300 | Fallback /300 | Unsupported exact lattice kernel /300 |
|---:|---:|---:|---:|
| 0 | 300 | 0 | 0 |
| 1e-12 | 0 | 300 | 300 |
| 0.000001 | 0 | 300 | 300 |
| 0.01 | 0 | 300 | 300 |

These detector-only controls show strict sensitivity of matching and exact lattice eligibility, not robustness of inference with noisy coordinates. Actual coordinate-error inference would require a measurement model; the rule must not imply that exact polynomial evaluation is certified for an uncertain physical location.

## Reproduction and remaining limitations
3,000 initial/final grammar ledgers checked, zero invalid emitted witnesses in the numerical run. The evaluation independently rechecks finite-pair feasibility or the exact kernel certificate; sample examples and per-case decisions archived. Reproduce with node discovery/m31-calibration-replay.js and node discovery/m31-unified-evaluation.js. [Calibration accounting](m31-calibration-replay-result.json), [unified evidence](m31-unified-evaluation-result.json). No tuning after evaluation. The earlier invariant archive remains byte-for-byte unchanged; its CI passed. Independent custody, global across-case multiplicity adjustment, justification of the model class, uncertain-coordinate inference and calibration under nonexchangeability remain open. Structural commitment is warranted only relative to a declared grammar, symmetry group, noise assumptions, and decision rule; stable conditional commitment remains potentially wrong outside that scope.


[Representation selection follow-up](M31-REPRESENTATION-EVALUATION.md): historical conditional_commitment labels are provisional identifications, not validated structural commitments. Prior CI failed strict unified archive comparison; new verification preserves exact decision/metric/ledger comparison and explicitly tolerates only raw illustrative noninteger numeric leaves at 1e-12. New CI must confirm the scope of the discrepancy. No historical numerical archive modified.
