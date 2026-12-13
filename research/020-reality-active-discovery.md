# REALITY 015–016 — Active discovery and observation design

## Goal
Choose the next experiment to constrain a particular unknown quantity, here spectral dimension at normalized diffusion time T=8. This is related to established goal-oriented optimal experimental design; see the 2024 Acta Numerica review https://www.cambridge.org/core/journals/acta-numerica/article/optimal-experimental-design-formulations-and-computations/38BBD0DC1A0386FDF306B6C0167DF7D9 and https://arxiv.org/abs/1802.06517. No novelty claim.

## 015: active spectral queries
Run python experiments/reality_active.py. The inference routine gets normalized resolvent readings, a deterministic absolute error bound, spectral support [0,12], and the target time. It does not receive graph size or topology. The six evaluation examples include periodic cycle, square and cubic lattices, anisotropic square lattice, a random-weight nonperiodic path, and a mixed spectrum (disjoint union). Seeds 15015 for path and bounded independent uniform noise; the same errors are reused at both amplitudes and across schedules. No independent hidden test cohort; this is an exploratory six-example comparison.

Use the 501-point spectral grid and analytic interpolation error bounds. Four linear programs bound the heat trace P and the weighted derivative Q, then bound dimension Q/P. Dual residual corrections and ordinary floating-point slack are used; not machine-certified interval arithmetic. Select the next of 25 candidate resolvent parameters by maximum spread of predictions from the four extreme LP witnesses divided by error plus interpolation slack. This is a heuristic, not minimax optimality. Both schedules start with four identical observations and use up to 12 scalar observations. The fixed schedule is a predetermined space-filling baseline, not an optimized fixed design. All 216 intermediate intervals enclosed ground truth in the executed run.

Mean dimension interval width across six examples:
| error | samples | active | fixed |
|---|---:|---:|---:|
| 1e-5 | 4 | 5.47909 | 5.47909 |
| 1e-5 | 6 | 2.66404 | 3.33872 |
| 1e-5 | 8 | 2.02816 | 2.34156 |
| 1e-5 | 11 | 1.76561 | 1.96957 |
| 1e-5 | 12 | 1.75572 | 1.84423 |
| 1e-4 | 4 | 7.29824 | 7.29824 |
| 1e-4 | 6 | 4.41097 | 4.31046 |
| 1e-4 | 8 | 3.81871 | 3.33988 |
| 1e-4 | 11 | 3.08954 | 2.99003 |
| 1e-4 | 12 | 3.02417 | 2.92487 |

Active scheduling helps modestly at low noise, loses at high noise. Do not claim a general advantage.

## 016: alternative observation modality
Run python experiments/reality_heat_bounds.py. Direct normalized global heat trace P(t)=integral exp(-t lambda) dmu(lambda) is assumed accessible. For any probability spectral measure supported on [0,12], log P is convex because its second derivative is the variance of lambda under the exponentially tilted measure. Thus the derivative of log P(T) lies between its left and right secant slopes. Multiply by -2T to obtain lower and upper dimension bounds. With known additive reading error, use lower and upper heat trace limits in each slope in the conservative direction, intersect across offsets h=.25,.5,1,2,4. Upper bound 2T*12 is available if the positive heat trace cannot be resolved.

11 scalar readings (T and five symmetric time pairs); noise seed 16015; same worlds as 015. All 12 intervals enclosed the true value. Mean interval widths .23031336 and .88722285 at errors 1e-5 and 1e-4. At equal count of 11 scalar samples, compare active resolvent widths 1.76561479 and 3.08954005: roughly 87% and 71% narrower. This compares different idealized observation modalities with the same absolute error bound, not equal physical acquisition time, cost or instrumentation. Raw global heat trace access can require many internal observations; for a vertex-transitive graph it equals a single local return probability, but not in general. Neither modality is acquired from an actual black-box boundary in this experiment. The direct heat method is elementary convexity, not a new physical principle.

[Per-world rounded summaries](results/reality-015-016.csv). Scripts emit complete unrounded JSON and histories. The fixed spectral and heat schedules are exploratory. No physical test or external replication. Next: obtain time-domain heat observations through a physically specified port, compare global versus local return with non-transitive controls, and evaluate a randomized held-out suite, cost-aware designs and unknown dynamics. A new research claim requires prior-art review and independent validation.
