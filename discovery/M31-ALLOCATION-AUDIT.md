# M3.1 — Commitment and adaptive allocation audit

The elimination objective does not receive the error penalty. Its agreement with a privileged loss oracle never reaches 600/600 in the tested range. At penalty zero, incorrect assertions have zero reward, not positive reward, and measurements still cost something. Zero penalty does not imply every surviving candidate should be asserted. At penalty .25 agreement is 416/600, not 419.

## Direction of disagreement

Commitment is the expected probability of a unique-law or rejection outcome under the actual law/intercept and future noise, not merely whether an observation was acquired. Compare against the oracle's tie-broken optimal action. The three middle disagreement categories partition strictly suboptimal cases.

| Penalty | Optimal | Over-commit | Under-commit | Equal commitment | Policy reads/oracle abstains | Policy abstains/oracle reads |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 419 | 5 | 90 | 86 | 31 | 0 |
| 0.25 | 416 | 8 | 90 | 86 | 33 | 0 |
| 1 | 377 | 62 | 75 | 86 | 92 | 0 |
| 3 | 377 | 62 | 75 | 86 | 92 | 0 |
| 100 | 377 | 62 | 75 | 86 | 92 | 0 |

At high penalties both directions remain present. Cost-blind elimination is not simply a one-direction commitment bias. The aggregate disagreement includes many pairs of different measurements with equal commitment probability.

## Audit targeting

Sensitivity 42/42, selection precision 42/63 (66.67%), 21/101 correct claims targeted (20.79%). Alignment of the nearby alternatives with generator errors and engineered sensitivity explains the perfect recall; unknown distant alternatives may not trigger the vulnerability signal. This is conditional success, not general error detection.

## Cost distribution and endpoint allocation

| Lambda | Cost 0 cases | Cost 1 cases | Cost 2 cases |
|---:|---:|---:|---:|
| 0 | 0 | 236 | 364 |
| 0.25 | 0 | 240 | 360 |
| 0.5 | 0 | 271 | 329 |
| 0.75 | 0 | 351 | 249 |
| 1 | 240 | 360 | 0 |

236/600 cases have equal cost across every lambda and 236/600 use the same action. All five tested deterministic points are nondominated among themselves; the endpoint chord is an achievable lower bound on the best expected reward, not an upper bound or full frontier. A mixture dominates intermediate points in expectation, not under a hard realized total cost cap.

| Refutation endpoint probability | Theoretical expected cost | Simulated mean cost | Theoretical reward | Simulated mean conditional expected reward | Runs above target expected cost |
|---:|---:|---:|---:|---:|---:|
| 0.25 | 511 | 510.21 | 154.26 | 153.96 | 471/1000 |
| 0.5 | 662 | 661.493 | 212.25 | 211.89 | 472/1000 |
| 0.75 | 813 | 813.343 | 270.24 | 270.24 | 497/1000 |

1,000 assignments per mixture use the same 600 truths; independent policy assignments do not make new truth samples. Contextual one-step menu-count cutoffs were also tried; none exceeds the chord. This is a negative result for that crude rule, not a general bound on adaptive allocation.

## Within-case adaptive lambda

A separate two-step test, using the same historical engineered channel and actual noise draws, updates intercept support after each selected observation. Every policy has at most two reads and cost <=3 per case. Adaptive chooses pure discrimination when more than one candidate remains and the best normalized discrimination per cost is at least .75, otherwise pure refutation; thresholds are authored. Fixed 0, .5, 1 use the same available actions, threshold .06 and stopping conditions. Report realized scores, not conditional expected values from the one-step chord; do not compare these as if they were the same estimand or cost cap.

| Policy | Total cost | Second reads | Lambda switches | Correct unique | Wrong unique | Correct reject | Ambiguous | Realized net |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| fixed0 | 1046 | 41 | 0 | 97 | 0 | 309 | 194 | 385.08 |
| fixed0.5 | 1136 | 138 | 0 | 110 | 0 | 309 | 181 | 396.28 |
| fixed1 | 552 | 108 | 0 | 119 | 48 | 110 | 323 | 73.96 |
| adaptive | 1046 | 41 | 24 | 97 | 0 | 309 | 194 | 385.08 |

All false rejections remain zero by the valid bounded-support construction, not a noise-robustness claim. This pilot demonstrates updating the allocation after observations, not a proof of optimality or improvement over the one-step chord at matched expected cost.

## Design constraint

A prediction rejection is jointly about the equation, instrument and noise assumptions. [Noise stress evidence](M31-STRUCTURAL-ROBUSTNESS.md) shows hard support fails sharply when noise support is wrong, and calibrated statistical tests also fail when their distributions are wrong. The 1.25x actual-bound mismatch is actual bound 25% greater than assumed (assumed 20% below actual); the 2x mismatch is assumed 50% below actual. No inference from a small percentage-point difference at 1.25x should be treated as significant without a paired uncertainty analysis. Require independent noise calibration/control measurements before assigning structural blame. The four correct prior-excluded cases preserve equation form despite excluded intercept truth; this is not a general theorem of ancillary parameters.

Run `node discovery/m31-allocation-audit.js`. [Evidence](m31-allocation-result.json). Process separation, not custody.


## Case identity check

[Recursive validation audit](M31-RECURSIVE-VALIDATION.md) verifies that the exact same 62 over-commit, 75 under-commit, 86 equal-commit suboptimal and 377 optimal cases persist at penalties 1,2,3,5,10,25,100. These are expected commitment categories, not measurement decisions. The adaptive policy switched weights during 24 cases but did not outperform fixed pure refutation. We have not established an adaptive advantage over the expected-cost chord.
