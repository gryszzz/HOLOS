# M3.1 — Recursive representation failure and validation power

## Abstract

In the original expansion fixture, active acquisition yields 360 correct and 26 wrong unique extensions (93.26% precision) versus 360 and 8 (97.83%) for random informative acquisition. All wrong unique extensions occur when the cubic truth is outside the quadratic dictionary. This is the same representation failure observed earlier in grammar-level selection, recurring after grammar expansion: discrimination within a misspecified hypothesis space can increase unsupported certainty. This is an empirical mechanism in the tested settings, not a universal theorem about every discrimination policy. A nested validation sweep refutes every erroneous extension by the third reserved read without losing a correct represented law. Fresh difficult but representable laws demonstrate a distinct failure mode, unresolved ambiguity under weak excitation and a finite acquisition budget. The investigator receives a fixed finite proposal language; all results remain authored, bounded-noise tests, not independent custody or arbitrary law invention.

## Partition and proposal accounting

All 26 active and all 8 random one-read wrong unique extensions come from 120 cubic-outside-dictionary cases. Fractional outside-dictionary laws are rejected rather than spuriously fitted in this particular fixture. Represented truths cannot be excluded by the stated correct error bounds; 0 wrong unique represented laws follows from that construction, not general error robustness. The active policy spent 1,731 versus 1,985 total measurements (12.80% fewer), with 3.25 times the wrong unique claims. Compare precision and cost jointly, not just efficiency.

The 668 proposals across 471 attempts are simultaneous compatible sets, not ordered sequential trials: 360 singleton sets, 68 two-law sets and 43 four-law sets. Thus 111/471 (23.57%) are multi-law, not most. The first reserved measurement is applied to every law in the proposed set, retaining all compatible laws. After one validation, active produces 360 correct unique, 26 wrong unique, 85 rejected extensions, zero unresolved nonempty proposals; another 369 cases issue no proposal. Rejection of an extension is not the same as abstaining before proposal. Of 471 attempted sets, 111 lack truth at proposal time; 85 are refuted by the first read. No truth-ordering or first-success acceptance is used.

## Nested validation power

Reuse exactly the original 840 truths and their four pre-generated holdout readings. For each mode, hold discovery traces and proposed sets fixed and extend the validation trace, re-ranking remaining holdout actions by the historical criterion. Stop early if no law survives. Prefix assertions check that each larger validation allowance includes the smaller trace and only removes candidates. This tests a nested adaptive validation budget, not independent replication or an optimized adequacy-specific selector.

| Mode | Max reserved reads | Correct unique | Wrong unique | Ambiguous proposed | Rejected proposed | Actual validation reads | Total reads |
|---|---:|---:|---:|---:|---:|---:|---:|
| active | 0 | 311 | 49 | 111 | 0 | 0 | 1260 |
| active | 1 | 360 | 26 | 0 | 85 | 471 | 1731 |
| active | 2 | 360 | 10 | 0 | 101 | 857 | 2117 |
| active | 3 | 360 | 0 | 0 | 111 | 1227 | 2487 |
| active | 4 | 360 | 0 | 0 | 111 | 1587 | 2847 |
| random | 0 | 330 | 84 | 37 | 0 | 0 | 1534 |
| random | 1 | 360 | 8 | 0 | 83 | 451 | 1985 |
| random | 2 | 360 | 3 | 0 | 88 | 819 | 2353 |
| random | 3 | 360 | 0 | 0 | 91 | 1182 | 2716 |
| random | 4 | 360 | 0 | 0 | 91 | 1542 | 3076 |

For active acquisition the error counts 49 → 26 → 10 → 0 (zero through three reads) and unchanged 360 correct final unique after the first read show validation power, not an unavoidable channel alias, explains the original surviving errors. Three reads suffice on these archived noise realizations, not for all conceivable cubic functions/noise. The finite suite does not certify an optimal validation cost. A fourth read adds cost without benefit here.

## Nonlocal representable laws

Fresh seed 72918341: 360 truths, 120 per stratum. Nonlocal laws change both transverse affine coefficient to ±4 and a mixed or transverse quadratic coefficient to ±3. The x-only initial observations leave these changes hidden. Strong and weak menus use ordinary response measurements, with transverse amplitudes 1–2 vs .125–.25 in discovery; validation points also differ. Boundary weak truths have only transverse coefficient ±4. All belong to the original 1,539-law dictionary; no enlarged dictionary or special probe. Same 3+1 read cap, proposal cap 4 and bound .22. Strata are independently generated, not paired strong/weak realizations.

| Stratum/policy | Attempts | Correct unique | Wrong unique | Unresolved (incl. no proposal) | Original grammar refuted | Actual reads |
|---|---:|---:|---:|---:|---:|---:|
| nonlocal-weak/active | 78 | 39 | 0 | 81 | 120 | 365 |
| nonlocal-weak/random | 52 | 23 | 0 | 97 | 119 | 386 |
| nonlocal-full/active | 120 | 120 | 0 | 0 | 120 | 297 |
| nonlocal-full/random | 120 | 120 | 0 | 0 | 120 | 344 |
| boundary-weak/active | 3 | 1 | 0 | 119 | 120 | 322 |
| boundary-weak/random | 2 | 1 | 0 | 119 | 119 | 357 |

Strong access identifies all nonlocal truths. Weak nonlocal access retains truth but leaves substantial ambiguity, even after original grammar rejection. The boundary weak case is harder still: one correct unique per policy, 119 unresolved. The meaningful general-capability proxy is resolution under access/budget constraints. Exact truth retention makes incorrect uniqueness impossible for represented laws under these assumptions; it cannot be a nontrivial proxy by itself.

## Penalty identity audit

For penalties 1,2,3,5,10,25,100, the same 377 cases are optimal and the same 62 over-commit, 75 under-commit and 86 equal-commit suboptimal cases recur. Zero category transitions among the 600 cases across those tested penalties. This is structural disagreement with the truth-aware loss oracle, not merely a scalar tuning problem for the existing penalty-blind criterion. Commitment means expected probability of a unique or rejected outcome, not whether the policy reads or abstains. It is incorrect to equate 62 over-commit cases with the 92 read/oracle-no-read cases or to say the 75 under-commit cases did not measure: both policies may read and reach different expected outcomes. No theorem excluding all possible redesigned losses or objectives.

The adaptive policy switched weights during 24 cases but did not outperform fixed pure refutation. We have not established an adaptive advantage over the expected-cost chord. Endpoint randomization confirms an achievable expected-cost baseline, not a global frontier.

## Next test

More reserved readings resolve this finite cubic fixture, but incur cost. Adequacy-sensitive acquisition is worth testing as a way to obtain equivalent refutation with fewer reads and to handle unfamiliar alternatives. The utility cannot directly depend on hidden truth; it must use an explicit alternative response model, a broader challenge language or calibrated residual tests. Compare against the three-read nested baseline on equal access/budget and independently controlled truths, with noise/instrument controls. This round does not claim that comparison completed.

Run `node discovery/m31-recursive-audit.js`. [Evidence](m31-recursive-result.json). Historical expansion archive is preserved byte-identically; new validation option defaults to one. Process separation, not custody.


[Validation-induced certainty and adequacy selection](M31-ADEQUACY-VALIDATION.md) resolves case transitions, exact local aliases, residual and boundary controls, and compares same-menu validation selection. Three-read sufficiency is specific to the archived suite; one-read transverse excitation matches its outcomes in retrospective replay.
