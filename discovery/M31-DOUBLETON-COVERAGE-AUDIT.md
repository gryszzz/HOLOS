# M3.1 — Doubleton classification and exact coverage null

This retrospective audit uses the unchanged 9,339-law representation library and the original capped finite menu, including its repeated coordinate. It is not new independent experimental evidence.

## Exact classes
Let H(s)=s(s^2-1)(s^2-4). The roots are -2,-1,0,1,2. On every original menu point either y=0 (so x+y=x), or both x and x+y are roots. At (3,0), H(x)=H(x+y)=120, not zero. Therefore Q+kH(x) and Q+kH(x+y) agree on the finite menu for each sign k. Exact rational signatures use a common positive denominator at each point; the origin fixes the additive-intercept equivalence.

The executable audit checks every class, verifies that all doubletons have this form with the same base and sign, and checks set equality of the eligible bases for seven-classes and doubletons. Eligibility is precisely a,b in [-2,2] and at most one nonzero quadratic coefficient in [-2,2]. Each of the 325 bases contributes one seven-class and two doubletons, i.e. 11 laws; 3575 laws in nonsingletons plus 5764 singletons equals 9339 laws, in 6739 classes.

| Probe | Doubletons separated | Exact absolute gap |
|---|---:|---:|
| (2,1) | 650/650 | 120 |
| (3,1) | 650/650 | 600 |
| (4,4) | 650/650 | 29520 |

(2,1) remains inside y in {-1,0,1} but is absent from the original finite menu. This is a finite-menu design limitation, not a channel-wide alias. These proposed separating coordinates were not measured in a new experiment. All gaps exceed 4B <= .88; comparison to the already observed origin establishes free-intercept separation.

## Exact calibrated coverage null
Under the ideal iid continuous uniform model, with m=399 independent reference errors and k observations, normalize to uniform errors on [-1,1]. B=max absolute reference residual has CDF b^m on [0,1]. Conditional on B=b, the normalized observation range is at most 2b with probability k*b^(k-1)-(k-1)*b^k (the uniform sample range CDF). Integrating gives P(true-law exclusion with free intercept)=k(k-1)/((m+k-1)(m+k)). This is not the probability of complete union rejection; the latter can be smaller for represented truths.

| k | Exact probability | 1,000,000-trial simulation | Union bound |
|---:|---:|---:|---:|
| 5 | 0.0001228410682259293 | 0.000129 | 0.0125 |
| 11 | 0.0006559723298944481 | 0.000638 | 0.0275 |
| 12 | 0.0007833363005162898 | 0.000750 | 0.0300 |
| 13 | 0.0009212670965913117 | 0.000908 | 0.0325 |

Simulation uses seed 74103917, sampling B by the inverse CDF and using nested observation streams for the four k values. In 391 independent represented cases at k=11 the expected number of exclusions is 0.256485, and probability of at least one is 0.226299. The observed one false rejection is compatible with this null, not evidence of exact calibration. The empirical generator uses pseudorandom finite precision and a floating feasibility tolerance; the formula is for the ideal continuous model. The fixed-bound fit cannot recover an already excluded truth by adding constraints. Recalibration or an explicitly different noise model can address coverage, at a discrimination cost.

## Four distinct limitations
Finite-menu aliases can be broken by adding eligible coordinates; channel-wide aliases require access outside the restricted channel; missing representation requires a relevant language extension; noise-model coverage failure requires accounting for calibration or noise assumptions. Interventions are not one-to-one: expanded access can also resolve finite-menu aliases. Grammar relevance is generator-relative: sixth degree adds zero correct recoveries on the historical 1760 cases and 77 on the fresh authored 640-case mixture. The fresh generator deliberately contains sixth-degree truths, not independently unknown families.

Reproduce with `node discovery/m31-doubleton-coverage-audit.js`. [Numerical evidence](m31-doubleton-coverage-audit-result.json). The strict verifier now includes this audit. Historical result archives unchanged. No tolerance is added to archive comparison. This does not establish independent original custody, blinded grammar proposal, or physical validation.
