# M3.1 — Predictive representation selection and provisional risk

## Abstract

A frozen finite representation family and held-out intervention protocol compare quadratic-only inference, predictive selection of one representation, and uniqueness across the full representation union. Across two fresh 240-case iid authored mixture cohorts, predictive representation selection recovers 284 correct laws versus 59 for the quadratic baseline, but both make 71 wrong provisional identifications. Union-wide uniqueness preserves all 284 correct identifications and replaces 67 wrong identifications with ambiguity, leaving four wrong identifications of weak unrepresented laws. The observed error among union provisionals is 4/288 (1.39%), but neither cohort passes the predeclared multiplicity-adjusted upper risk threshold of 5%. This is evidence of a useful provisional procedure, not externally validated structural commitment or general false-discovery control.

## Frozen model classes and procedure

[Protocol freeze](M31-REPRESENTATION-FREEZE.md), commit 8b009381ecfbf7288497b2e519da91b2ea092d1a. Evaluation designs/seeds committed at daede494260e8e238916e4c025d9162057042d3e before numerical execution. A counter-mutability coding error was corrected at 8be028732c8d400d05e0c6a639d3baf00d19d7de without changing policy or seeds. No outcome-based tuning.

Q is the original sparse quadratic language (1539 laws). C, R and H each add a single directional term to one of 325 nominal sparse quadratic laws, along x, y, x+y, or x-y, coefficient ±1: s(s²-1), s(s²-1)/(1+s²), or s(s²-1)(s²-4). Each has 2600 laws; union 9339 unique encoded IDs. Exhaustively visit each candidate, check training intercept compatibility, freeze its training interval midpoint for held-out squared prediction loss, and require a common intercept compatible with both training and held-out observations. Compare (1) Q alone; (2) select feasible family by best held-out predictive loss, numerical score ordering and fixed family tie order, and report a singleton in that family; (3) report a singleton only across the entire feasible union. All validation observations are used in family selection, so they are held out from training, not an additional independent confirmation test. No physical justification of these authored classes, no unrestricted symbolic search, no external custody.

Five training and six fixed reserved intervention observations per case. Two cohorts of 240, independently drawn from an equal-probability seven-family authored mixture, not fixed stratum counts: represented Q,C,R,H; weak unrepresented cubic (.02 amplitude); unrepresented sinusoid; represented capped cubic on an exactly aliased channel. All cases use iid uniform ±.22 noise, independent 399-reference residual calibration, common observations per policy. Exact law encoding, rather than prediction error tolerance, defines correctness. In the capped stratum, all allowed y coordinates are -1,0,1, so Q and directional cubic y can agree exactly. The validation menu is deliberately chosen to discriminate these modeled families outside the capped case; generalization to other designs is untested.

## Results and the preregistered risk gate

| Cohort | Policy | Correct | Wrong | Ambiguous | Rejected | Observed conditional error | Simultaneous upper bound | Pass <=5% |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | quadratic_only | 33 | 33 | 0 | 174 | 50.00% | 65.08% | no |
| 1 | selected_family | 140 | 33 | 0 | 67 | 19.08% | 27.23% | no |
| 1 | union_guard | 140 | 2 | 31 | 67 | 1.41% | 5.94% | no |
| 2 | quadratic_only | 26 | 38 | 0 | 176 | 59.38% | 73.80% | no |
| 2 | selected_family | 144 | 38 | 0 | 58 | 20.88% | 29.00% | no |
| 2 | union_guard | 144 | 2 | 36 | 58 | 1.37% | 5.78% | no |

Each cohort separately estimates conditional error among provisional identifications under the fixed iid authored mixture. Invert the exact binomial lower tail for one-sided upper confidence bounds at alpha=.05/6, Bonferroni across three fixed policies and two cohorts. Conditional on issued count, wrong count has a binomial distribution under iid cases and the fixed procedure; this is a population conditional-risk interval, not a bound on individual claim probabilities or FDR for arbitrary future distributions. The family confidence level is at least 95% under these assumptions. Zero issued gives upper bound 1. Require both cohort bounds <=5%. No policy passes. Do not pool or change the threshold after observing near misses. The pooled 1.39% union error is descriptive only. Selected-family policy corrects representation coverage but ignores cross-family ambiguity; capped cases account for 67/71 errors, weak outside laws for four. All 67 capped cases are ambiguous under union; all four residual errors occur in weak outside laws. The predicted winner in every capped case is Q because its observational signatures match richer models and the declared tie ordering favors Q; this is not evidence of true structural simplicity. All 284 represented noncapped cases are recovered by selected-family and union policies. Union-wide stability is not adequacy outside the union.

| Cohort | Regime | Cases | Union correct | Union wrong | Union ambiguous | Union rejected |
|---:|---|---:|---:|---:|---:|---:|
| 1 | capped | 31 | 0 | 0 | 31 | 0 |
| 1 | R | 42 | 42 | 0 | 0 | 0 |
| 1 | sinusoid | 32 | 0 | 0 | 0 | 32 |
| 1 | C | 34 | 34 | 0 | 0 | 0 |
| 1 | Q | 33 | 33 | 0 | 0 | 0 |
| 1 | weak | 37 | 0 | 2 | 0 | 35 |
| 1 | H | 31 | 31 | 0 | 0 | 0 |
| 2 | capped | 36 | 0 | 0 | 36 | 0 |
| 2 | C | 45 | 45 | 0 | 0 | 0 |
| 2 | Q | 26 | 26 | 0 | 0 | 0 |
| 2 | R | 37 | 37 | 0 | 0 | 0 |
| 2 | weak | 25 | 0 | 2 | 0 | 23 |
| 2 | H | 36 | 36 | 0 | 0 | 0 |
| 2 | sinusoid | 35 | 0 | 0 | 0 | 35 |

## Coverage and multiplicity scope

For 11 evaluation errors and 399 independent reference residuals, the probability of any exceedance of the reference maximum is 11/410 (2.68%) under continuous exchangeability. This common event protects feasibility of the represented true law across the union without a per-candidate Bonferroni factor; it does not control false inclusion or wrong provisional identification. Cohort 1: 5/2640 individual exceedances and 5/240 batch exceedances; cohort 2: 12/2640 and 12/240. Union true-law retention is 171/171 and 180/180 represented cases, including capped aliases. The narrower Q baseline rejects 107 and 118 cases represented elsewhere in the union; these are not false rejection of Q itself. All 125 unrepresented rejected cases are joint incompatibility with the declared model/noise assumptions; four weak unrepresented cases survive as wrong provisionals. No independent validation of a physical structural law.

## Terminology and verification

Historical unified outputs called conditional_commitment are preserved as archive labels; scientifically interpret them as provisional identifications under the frozen procedure. The previous unified run failed strict byte comparison, with earlier archives and calibration replay passing. The archive contains raw floating-point diagnostic examples, so verification now requires exact agreement of all metrics, case-ledger fields and nonnumeric example fields, with a 1e-12 relative/absolute tolerance only for noninteger numeric leaves of illustrative examples. The verifier reports difference counts and maximum drift; actual discrepancy localization is pending the new CI run, so do not assert a proven cause or byte-identical replay. Historical archive remains unchanged. The new representation archive uses the same explicit scope: exact metrics and records, tolerant raw illustrative numeric diagnostics. No numerical threshold or decision is relaxed. Run node discovery/m31-representation-evaluation.js. [Numerical evidence](m31-representation-evaluation-result.json). Independent external custody, independent physical validation, nonexchangeable noise calibration, and risk guarantees outside the authored mixture remain open.


[Independent confirmation probes and power audit](M31-REPRESENTATION-PROBE-EVALUATION.md) distinguish the six selection observations from two untouched confirmation reads, prove original Q-only zero ambiguity, expose all four residual errors with expanded access and recover all 67 original alias cases. Two fresh powered cohorts pass the declared risk gate even for the baseline; no historical result revised. [Replay diagnosis](M31-REPLAY-DIAGNOSIS.md) isolates four raw Gaussian last-bit differences and preserves strict verification elsewhere.
