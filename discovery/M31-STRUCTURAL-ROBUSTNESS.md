# M3.1 — Conditional structural audit, loss robustness and false-rejection controls

## Abstract

Given an explicitly engineered synthetic refutation instrument sensitive to the specified adjacent alternative laws, HOLOS selectively audits 63 of 143 historical unique-law claims. It refutes all 42 incorrect claims and retains all 101 correct claims across the audited and unaudited populations. This establishes conditional audit machinery, not discovery of refutation instruments without prior knowledge of alternatives. The original elimination policy decreases unique-law precision from 80.33% to 70.63% while committing more often. Truth-referenced decision agreement remains incomplete across the tested loss sweep. A matched bounded-error set-membership test has zero structural false rejections by construction; statistical and noise-misspecification controls explicitly permit and measure them. All results are authored computational fixtures, not independent custody or physical validation.

## Precision and commitment

| Policy | Correct unique | Wrong unique | Unique precision | Unique commitment | Unresolved ambiguity |
|---|---:|---:|---:|---:|---:|
| utility | 101 | 42 | 70.63% | 23.83% | 58.67% |
| randomPositive | 68 | 22 | 75.56% | 15.00% | 72.33% |
| randomEligible | 93 | 23 | 80.17% | 19.33% | 64.17% |
| fixedFirst | 43 | 16 | 72.88% | 9.83% | 81.17% |
| oldGuaranteed | 98 | 24 | 80.33% | 20.33% | 63.83% |

Ambiguity is the no-unique/no-rejection outcome, not the entire no-measure population. Correct rejection is distinct. Precision is conditional on unique-law claims, not a total decision score.

## Penalty sensitivity

The oracle maximizes expected truth-referenced value over available actions and abstention, with hidden law/intercept and future noise integrated, not revealed. Correct unique/rejection +1; wrong unique/false rejection minus the specified penalty; ambiguity 0; measurement cost 0.02 per unit.

| Error penalty | Truth-optimal action incl. ties | Agreement | Policy score | Oracle regret |
|---:|---:|---:|---:|---:|
| 0 | 419/600 | 69.83% | 197.75 | 48.27 |
| 0.01 | 419/600 | 69.83% | 197.39 | 48.47 |
| 0.1 | 419/600 | 69.83% | 194.13 | 50.29 |
| 0.25 | 416/600 | 69.33% | 188.69 | 53.37 |
| 0.5 | 411/600 | 68.50% | 179.64 | 58.81 |
| 1 | 377/600 | 62.83% | 161.53 | 73.73 |
| 2 | 377/600 | 62.83% | 125.30 | 109.95 |
| 3 | 377/600 | 62.83% | 89.08 | 146.18 |
| 5 | 377/600 | 62.83% | 16.63 | 218.63 |
| 10 | 377/600 | 62.83% | -164.49 | 399.75 |
| 25 | 377/600 | 62.83% | -707.86 | 943.11 |
| 100 | 377/600 | 62.83% | -3424.69 | 3659.95 |

No tested penalty yields full agreement. This is not a proof over all possible losses or continuous penalty values. Even a zero error penalty leaves opportunity and acquisition costs.

## Selective singleton audit

| Historical claims | Selected for one extra probe | Not selected |
|---|---:|---:|
| Incorrect | 42 | 0 |
| Correct | 21 | 80 |

All 42 wrong claims were audited and refuted, and all 21 audited correct claims were retained. The 80 unaudited correct claims remain correct in generator truth but were not revalidated by another measurement. The 63 reads cost 126 units, one read per selected case, with no sharing across cases. Zero false rejections in the original test follows from exact shared predictions and true errors within the hard support; it is a theorem of that bounded model, not a measure of robust model rejection.

## Cost–value Pareto sweep

| Lambda | Total cost | Expected truth reward before cost | Net score at 0.02/unit | Endpoint mixture expected reward at same expected cost |
|---:|---:|---:|---:|---:|
| 1 | 360 | 96.28 | 89.08 | 96.28 |
| 0.75 | 849 | 227.95 | 210.97 | 284.06 |
| 0.5 | 929 | 294.95 | 276.37 | 314.79 |
| 0.25 | 960 | 322.07 | 302.87 | 326.69 |
| 0 | 964 | 328.23 | 308.95 | 328.23 |

All five deterministic points are nondominated within this tested set. Under a hard total cost cap, choose the best feasible tested policy, not necessarily a globally optimal allocation. The pure refutation endpoint costs 964, not 929 (the latter is lambda=0.5). The last column is a theoretical randomized choice between entire endpoint policies; intermediate deterministic points lie below that expected-cost chord. Such a mixture may violate a realized hard budget and was not run. Endpoint net scores cross at cost price 0.384021321 per unit for the stated error penalty 3. Neither the sweep nor the mixture establishes a universal lambda.

## False-rejection stress: separating grammar from noise assumptions

Fresh authored seed 87196213 generates 4,800 base truths (2,400 inside and 2,400 adjacent outside laws). Six baseline reads have valid errors; their common intercept interval is retained. Two new measurements, a control q+e0 and probe q+g*b*(b-1)*(b-2)+e1, share the same intercept q. Inside coefficients are 0,1,2; outside alternatives -1,3 give shifts of magnitude 6g. Reuse each base truth and paired random draws across gains 4,16,48 and four noise regimes (57,600 evaluations, not 57,600 independent trials). There is no new general instrument search.

Hard rule intersects the historical interval with both new bounded-error constraints. If the actual inside truth satisfies every bound, the intersection contains it. Hence the previous zero false rejections are a construction property (this is not because all truths are outside grammar: 291 original truths are inside). Under a wrong bound, rejection may be a false structural conclusion, even if it correctly detects incompatibility with the joint model and noise assumptions.

A separate statistical rule rejects for |probe-control| > 99.378330, the exact two-sided 5% cutoff for the difference of iid uniform[-64,64] errors, whose distribution is triangular. This makes in-grammar false rejections eligible even under the matched noise model, without pretending a valid bounded-error set can reject its true member. Under equal-variance Gaussian errors the matched normal cutoff is 102.419449; report it separately. Thresholds are declared before evaluation, not selected from outcomes. Power is for the two specified alternatives only. Every rate below has denominator 2,400 for the corresponding inside/outside class. All gains have identical inside predictions; their false-rejection counts share observations, not independent error estimates.

| Actual noise | Gain | Hard false structural rejection | Hard power | Uniform statistical false rejection | Uniform statistical power | Matched Gaussian false rejection |
|---|---:|---:|---:|---:|---:|---:|
| matched-uniform | 4 | 0/2400 (0.00%) | 9.13% | 101/2400 (4.21%) | 9.08% | — |
| matched-uniform | 16 | 0/2400 (0.00%) | 61.88% | 101/2400 (4.21%) | 48.21% | — |
| matched-uniform | 48 | 0/2400 (0.00%) | 100.00% | 101/2400 (4.21%) | 100.00% | — |
| understated-bound-1.25x | 4 | 330/2400 (13.75%) | 21.33% | 311/2400 (12.96%) | 17.29% | — |
| understated-bound-1.25x | 16 | 330/2400 (13.75%) | 63.13% | 311/2400 (12.96%) | 48.79% | — |
| understated-bound-1.25x | 48 | 330/2400 (13.75%) | 100.00% | 311/2400 (12.96%) | 100.00% | — |
| understated-bound-2x | 4 | 1413/2400 (58.88%) | 62.17% | 861/2400 (35.88%) | 40.25% | — |
| understated-bound-2x | 16 | 1413/2400 (58.88%) | 72.79% | 861/2400 (35.88%) | 52.50% | — |
| understated-bound-2x | 48 | 1413/2400 (58.88%) | 100.00% | 861/2400 (35.88%) | 95.67% | — |
| gaussian-same-variance | 4 | 181/2400 (7.54%) | 11.38% | 133/2400 (5.54%) | 7.96% | 4.71% |
| gaussian-same-variance | 16 | 181/2400 (7.54%) | 66.58% | 133/2400 (5.54%) | 48.25% | 4.71% |
| gaussian-same-variance | 48 | 181/2400 (7.54%) | 100.00% | 133/2400 (5.54%) | 100.00% | 4.71% |

No hard rejection of an inside law occurs with valid errors. Statistical rejection is a test of the shared prediction plus instrument/noise assumptions; the type-I error does not certify that the law is outside the grammar. A noisy anomaly should trigger investigation, not unconditional deletion of a structural hypothesis. This stress suite evaluates the rejection rule, not a rerun of the original lambda policy selection under misspecified noise.

## Prior and batch accounting

The narrow prior intentionally excludes 185/240 generated intercepts. Among these 185, the Bayesian track returns 181 empty supports, four correct conditional unique equations, zero wrong unique equations and zero unresolved nonempty sets. Data-only retains the true law and intercept in all 185. Empty Bayesian support indicates prior/likelihood incompatibility, not proof that the structural equation is wrong.

Across the 120 borderline one-read cases, 110 candidate eliminations yield 0.916667 eliminations/read in aggregate; 65/120 reads eliminate something and 55/120 (45.83%) are non-eliminating. These are separate cases in a batch, not multiple interventions on the same truth.

## Reproduction and open problem

Run `node discovery/m31-robustness-audit.js`. [Evidence](m31-robustness-result.json). Historical structural archive replay remains byte-identical. Independent truth custody, physically justified instruments, generation of unknown alternatives, and multi-step budget optimization remain open. Process separation, not custody.


[Commitment and allocation audit](M31-ALLOCATION-AUDIT.md) adds disagreement direction, per-case cost histograms, random mixture and two-step adaptive lambda comparisons, audit selection precision, and the noise-model design constraint. The endpoint chord is an achievable expected-cost lower bound, not a global frontier.
