# Representation-induced inconsistency and certainty under discretization

**HOLOS research note — computational evidence, not a peer-reviewed publication.**

## Abstract

Restricting a continuous compatible set to a discrete hypothesis support can yield either no compatible candidates or exactly one candidate despite a nonempty continuum of admissible parameters. In an authored metric-scale experiment, all 12,000 continuous truth values are compatible with the stated bounded-error observations, yet a spacing-1/4 grid gives 7,576 empty fits and 4,424 singleton fits. Refinement to 1/8 increases singleton frequency before finer grids reduce it. Applying the classical uniformly shifted lattice count to inverse inference predicts this behavior for this interval model (not a general unimodality theorem); a separate 24,000-trial seed tests the analytical prediction. These are model-specific demonstrations of representation failure, not a claim of priority over established inverse-problem or discretization literature.

## 1. Definition and scope

Let F(y) be the nonempty observation fiber (or bounded-error compatible set) in a declared continuous model, and R_h a restricted candidate support. The representation reports F_h(y)=F(y) intersect R_h. If F(y) has positive width and F_h is empty, the representation has induced inconsistency; if F_h is a singleton, it has induced exact certainty about the parameter within the restricted support. Neither conclusion follows from the unrestricted evidence alone. A target might still be identifiable on F(y) even when the parameter is not.

These failures are about support restriction, not arbitrary coarse partitions or quotient representations. Distinguish structural ambiguity, restricted observation access, and representation sensitivity as diagnostic categories; they can interact and are not asserted to be statistically or mathematically independent.

## 2. Exact one-dimensional model

Truth ell is uniform on [1,3]. For hop counts k=1,2,3, observations y_k=k*ell+e_k have independent uniform errors on [-0.2,0.2]. The data-only set is the intersection of [(y_k-0.2)/k,(y_k+0.2)/k] with positive lengths. The Bayesian posterior is uniform on its intersection with [1,3]. Discrete-support experiments restrict that latter interval. Prior support is deliberately **not** a hard constraint on the data-only set.

In the original fixed-seed 12,000 trials, bounded-error truth retention is 100%, and the nominal 90% Bayesian credible interval covers 90.3083%. At grid spacing 1/4, empty fits are 63.13% and singleton fits 36.87%. At spacing 1/8, the singleton rate increases to 71.625%, with empty fits falling to 26.642%. Across seven nested spacings, **8,058/12,000 (67.15%)** trials change the reported threshold category (above ell=2, not above, unresolved, or empty) at least once. This includes changes out of the empty category, not necessarily reversals of a binary claim. Observations and the continuous reference model are held fixed.

## 3. Analytical prediction — application of a standard lattice-count identity

Let I be a compatible interval of width W>0 and let a lattice have spacing h>0 and independent uniform phase modulo h. Write W/h=m+u, with integer m=floor(W/h) and 0<=u<1. Except for measure-zero endpoints, the number of lattice points in I is m with probability 1-u and m+1 with probability u. Hence

- P(N=0 | W,h) = max(0, 1-W/h).
- P(N=1 | W,h) = max(0, 1-|W/h-1|).

For a single fixed interval width W, the conditional singleton probability is maximal at h/W=1, tending to zero as h tends to zero or infinity. This is not the maximizer of the population average as a function of h/mean(W): averaging the nonlinear triangular function over the width distribution need not preserve the maximizer. For a distribution of positive widths the population probability is the expectation of the second expression. Its two limiting values are zero by bounded convergence; an intermediate maximum exists for a nondegenerate positive-width distribution, but uniqueness or unimodality is not guaranteed. The result assumes a full lattice intersected with I, independent uniform phase, and exact interval endpoints. It is not a universal theorem for adaptive grids, higher-dimensional supports, or arbitrary partitions.

## 4. Numerical check

| Quantity | Peak location |
|---|---:|
| Conditional fixed-width interval | h/W = 1.0 |
| Population average, predicted and observed tested grid | h/mean(W) = 1.356719696 |

The population maximum is the maximum among tested spacings, not a certified continuous optimum.

A separate authored seed (79341721), 24,000 truths, ten spacings and independent random phase per trial test the conditional formula, averaging predictions over the actual compatible widths. The maximum among tested spacings occurs at 1/8 (70.476% predicted, 70.246% observed). Mean compatible width is 0.092133991; both tested population-curve peaks occur at h/mean(W)=1.356719696, not 1.0. The latter value applies only to the conditional fixed-width curve. The reported population maximum is over the tested discrete spacings, not a continuous optimum. The seven finer levels each reuse 24,000 trials (168,000 trial-level evaluations, not independent trials); observed singleton rates fall at every finer level. The continuous population peak is not localized by this spacing sweep. This is a conditional Monte Carlo check of an exact identity, not an independently preregistered discovery or external replication. The original anchored grid is a different design; the additional archive includes an anchored comparison.

| Spacing | Predicted singleton | Observed singleton | Observed empty | Truth within 0.02 of a compatible grid point |
|---|---:|---:|---:|---:|
| 1/2 | 18.427% | 18.021% | 81.979% | 6.667% |
| 1/4 | 36.854% | 36.729% | 63.271% | 13.717% |
| 1/8 | 70.476% | 70.246% | 28.104% | 27.558% |
| 1/16 | 38.897% | 38.871% | 8.463% | 54.704% |
| 1/32 | 12.450% | 12.275% | 2.225% | 93.317% |
| 1/64 | 3.304% | 3.313% | 0.604% | 99.396% |
| 1/128 | 0.895% | 0.904% | 0.150% | 99.850% |
| 1/256 | 0.221% | 0.217% | 0.037% | 99.963% |
| 1/512 | 0.038% | 0.050% | 0.000% | 100.000% |
| 1/1024 | 0.010% | 0.008% | 0.000% | 100.000% |

Exact membership of an absolutely continuous truth in any fixed countable grid has probability zero. That is a measure-zero consequence, not a coverage failure metric. Tolerance coverage here uses a fixed absolute parameter tolerance of 0.02; it is not a generally justified observation-equivalence radius. M3.1 must declare its tolerances relative to its actual target and observation channel.

## 5. Two-track misspecification diagnostic

| Actual / assumed model | Data-only set coverage | Nominal 90% Bayesian coverage (all trials) |
|---|---:|---:|
| Matched | 100% | 90.31% |
| Triangular noise / uniform likelihood, same support | 100% | 99.04% |
| Gaussian / bounded uniform | 77.18% | 73.75% |
| Prior restricted to [1.5,2.5] | 100% | 44.53% |
| Assumed error bound halved | 12.19% | 10.79% |

Same-support likelihood misspecification yields conservative overcoverage in this test, at a cost in interval efficiency. Restricting Bayesian prior support can exclude truth while the data-only set is unchanged. Wrong noise support can exclude truth in both tracks. These are diagnostics, not a per-case oracle for whether uncertainty is calibrated. If a prior is declared a hard physical constraint, the set-membership interpretation must change.

## Related work (initial positioning, not a completed priority audit)

Kaipio and Somersalo, [Statistical inverse problems: Discretization, model reduction and inverse crimes](https://doi.org/10.1016/j.cam.2005.09.027) (2007), address reconstruction errors from discretization and approximation-error modeling. Lassas, Saksman and Siltanen, [Discretization-invariant Bayesian inversion and Besov space priors](https://doi.org/10.3934/ipi.2009.3.87) (2009), develop priors and reconstructions consistent with continuum limits. Stuart, [Inverse problems: A Bayesian perspective](https://doi.org/10.1017/S0962492910000061) (2010), reviews function-space Bayesian regularization. These are antecedents for representation-aware inference, not evidence that HOLOS originated lattice counting or discretization artifacts. The specific empirical diagnostic here is the temporary rise in singleton fits under discrete support restriction; whether this behavior has already been reported requires further targeted literature review.

## 6. Operational consequences

Record compatible sets, exact and tolerance-based targets, model assumptions, representation resolution, and refinement-sensitive conclusions. Nested support refinement cannot remove an existing feasible point, but reported target categories can change. Compare with a continuous reference where available; finite refinement stability alone is not a proof of correctness. Retain uncertainty rather than treating a singleton as physical identification.

## Reproduction

- `node discovery/m0-misspecification.js` — [original evidence](m0-misspecification-result.json).
- `node discovery/certainty-curve.js` — [analytical curve evidence](certainty-curve-result.json).
- `node discovery/m0-calibration.js` — [matched-model calibration](m0-calibration-result.json).
- `node discovery/verify-m3.js` — deterministic archive checks.
- [Evaluation contract](M3.1-EVALUATION.md).

Scope: one scalar continuous interval model and selected misspecifications. Generalization to graph-family discovery, higher-dimensional representations, physical experiments and independent validation remains open. Prior-art review is required before making a novelty or publication-priority claim.
