# M3.1 — Structural inference versus candidate elimination

## Abstract

Given an explicitly engineered synthetic refutation instrument sensitive to the specified adjacent alternatives, HOLOS refutes all 42 incorrect historical unique-law claims through 63 selectively assigned per-case null tests. It retains 21 audited and 80 unaudited correct claims. This establishes conditional audit machinery, not discovery of a useful instrument without knowing alternatives. Zero false rejection is a construction property of valid bounded noise and exact in-grammar shared predictions, not a robustness claim.

## Historical outcome denominators

The 600-case objective-agreement test is implementation verification, not structural correctness. Replay all original policies over the same generator truths and potential outcomes, including non-measurement cases. The following outcome categories are exhaustive; rejection is not lumped into ambiguity.

| Policy | Correct unique | Wrong unique | Correct rejection | False rejection | Ambiguous | Cost | Expected truth score | Oracle regret |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| utility | 101 | 42 | 105 | 0 | 352 | 360 | 89.077701274 | 146.176807957 |
| randomPositive | 68 | 22 | 76 | 0 | 434 | 675 | 45.624533839 | 189.629975392 |
| randomEligible | 93 | 23 | 99 | 0 | 385 | 468 | 95.606617218 | 139.647892013 |
| fixedFirst | 43 | 16 | 54 | 0 | 487 | 791 | 20.813946274 | 214.440562957 |
| oldGuaranteed | 98 | 24 | 95 | 0 | 383 | 248 | 134.266578893 | 100.987930338 |

There are 291 in-grammar and 309 outside-grammar truths. Utility selection yields 101 correct and 42 wrong unique claims, versus 98 and 24 for guaranteed-only. Precision declines from 80.33% to 70.63%; this is not merely a fixed error rate with more assertions. It also gains ten correct rejections. Whether the trade is acceptable depends on the loss. The 120 borderline reads eliminated 110 candidates across the batch (0.917/read); 65/120 reads eliminated at least one, 55 none. No claim of within-case batch adaptivity.

The original narrow-prior regime deliberately restricts [-1,1] generation to [-0.25,0.25] in the Bayesian track: 185/240 true intercepts are excluded. Four of those 185 nevertheless retain a unique correct equation. Case-0323 is a correct conditional law selection with incorrect parameter support, not evidence of a calibrated prior.

## Truth-referenced decision oracle

Reference now uses hidden law and intercept and integrates the actual uniform-noise distribution over response partition endpoints. It does NOT optimize candidate elimination or inspect realized future readings. It includes no-read abstention and scores +1 for correct unique law or correct rejection, -3 for incorrect unique law or false rejection, 0 for remaining ambiguity, and -0.02 per cost unit. Penalties 1 and 10 are sensitivity checks. This is an oracle comparator with privileged truth, not deployable knowledge or a unique scientific loss function. Conditional law claims are scored as correct/incorrect against the generating equation without implying unconditional physical identification.

For penalty 3, original elimination policy's expected truth score is 89.077701274, oracle regret 146.176807957; action is truth-optimal (including ties) on 377/600 cases. The earlier 600/600 checks agreement with the elimination objective only.

## Null-test-aware objective

Use a finite explicit alternative set rather than an undefined inadequate likelihood. The original affine response channel cannot distinguish an outside law from in-grammar aliases on a shared-prediction x-only action. Therefore a new measurement operator is required for a genuine shared-prediction null test. For this synthetic replay, define a hypothetical instrument returning q + g*product(b-r) + noise, where b is the coefficient on the previously unobserved axis and r ranges over distinct declared grammar coefficients on that axis. Gains 0,4,48 cost 1,1,2 respectively. All in-grammar laws share response q on these probes. Zero gain is an insensitive control. The alternative set comprises adjacent coefficient values one unit outside the grammar extremes with the common observed-axis coefficient. This is deliberately engineered sensitivity to particular alternatives, not a general detector of inadequate models or a realizable physical instrument claim. Original truths are reused; new potential responses use a fresh deterministic noise seed.

Utility = [lambda * normalized expected candidate elimination + (1-lambda) * expected whole-grammar rejection under feasible explicit alternatives] / cost. Each law is equally weighted within its design group and intercept uniform on its compatible interval. Threshold .06 and lambda sweep are authored design choices. Lambda=0.5 is the designated comparison, not fitted to the outcomes. A test with shared predictions is not intrinsically informative; the alternative must predict a different outcome. A class rejection is not a proof of the alternative law.

| Policy | Correct unique | Wrong unique | Correct rejection | False rejection | Ambiguous | Cost | Expected truth score | Oracle regret |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| lambda0 | 97 | 24 | 285 | 0 | 194 | 964 | 308.946578893 | 109.827930338 |
| lambda0.25 | 97 | 27 | 282 | 0 | 194 | 960 | 302.865257465 | 115.909251765 |
| lambda0.5 | 99 | 32 | 269 | 0 | 200 | 929 | 276.372109096 | 142.402400135 |
| lambda0.75 | 101 | 42 | 236 | 0 | 221 | 849 | 210.971047742 | 207.803461489 |
| lambda1 | 101 | 42 | 105 | 0 | 352 | 360 | 89.077701274 | 329.696807957 |
| randomEligible | 46 | 15 | 248 | 0 | 291 | 1037 | 218.998213251 | 199.77629598 |
| fixedFirst | 43 | 16 | 54 | 0 | 487 | 791 | 20.813946274 | 397.960562957 |

All policies have one read maximum, cost cap 3, not equal realized cost. Augmented and original menus differ, so distinguish objective comparisons within the augmented menu from channel-expansion comparisons. The same-menu pure elimination comparator is lambda=1.

## Follow-up singleton probe

Replay the original utility policy's 143 unique-law outputs, including 42 wrong equations. An additional optional null test selected without truth refutes 42 of the wrong singletons, leaves 0 wrong, retains 101 correct, and produces 0 false rejections at extra cost 126. This is a separate second-stage test, not part of the one-read comparison. The control has zero predicted refutation probability; strong test sensitivity follows from the explicitly constructed alternatives.

## Limits and reproduction

The generator and alternatives are authored and known to repository developers; no independent custody or unknown-family generalization. Loss, design distribution, instrument, threshold and alternatives determine the result. A shared-prediction test cannot reject a law that is genuinely aliased across the enlarged channel. No claim that a catch-all inadequate hypothesis automatically supplies informative likelihoods, nor that better elimination necessarily makes wrong claims in every model.

Run `node discovery/m31-structural-audit.js`. [Evidence](m31-structural-result.json).


## Extended audit

[Structural robustness](M31-STRUCTURAL-ROBUSTNESS.md) reports precision and commitment, penalty sensitivity from 0–100, cost–value Pareto points, selective audit accounting, prior rejection decomposition and fresh false-rejection-eligible controls. This supplements, rather than rewrites, the historical archive.


Audit selection precision is 42/63 (66.67%); perfect sensitivity is conditional on the constructed nearby alternatives. See [allocation audit](M31-ALLOCATION-AUDIT.md) and [grammar expansion](M31-GRAMMAR-EXPANSION.md) for new tests without an alternative-specific measurement operator.
