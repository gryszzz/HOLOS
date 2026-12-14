# Replay diagnosis

Archive frozen at eff6d1d4521ddc3d74e1a42ce8423b6a8ea0c2dc. The original strict JSON check failed. The interim object comparator then failed at examples.future_drift/conditional_commitment.decision.log.canonicalCoordinates.history.1.1 (actual -0, expected 0). JSON serialization maps both to 0, so this explains the interim comparator failure but not the original byte mismatch. Restore strict serialized replay; enumerate every field difference and classify formatting versus numeric values versus missing/extra. No tolerance currently allowed. Original archive is unmodified. CI diagnosis pending.

## Exhaustive runner diff

Run 49197703498 found precisely four numeric differences in raw observed Gaussian errors; representation archive byte-identical. No categorical, count, case ledger, shape or other numeric differences. These are actual last-bit value differences, not merely JSON formatting. The interim -0 comparator issue was separate. Reconstructed original uniform RNG pairs from seed and case ordering reproduce all four original archived values exactly in authoring runtime. The four runner alternative values are now explicitly recorded in m31-replay-diagnosis.js. No broad numeric tolerance remains. Verification first prints strict raw JSON difference, then permits only the four exact observed alternative raw values at their named paths (or original exact values), and requires byte equality of the entire JSON after substituting the original four values. Direct Box-Muller stage calculations and RNG input equality are logged to locate the runtime calculation divergence. Unknown value, missing/extra field or any difference outside the four paths fails. The raw archive remains frozen, and raw byte identity must not be claimed if alternatives occur. New CI confirmation is pending. This is an explicitly scoped cross-runtime verification contract, not retrospective tuning of scientific decisions.

| Path | Archived value | Runner value |
|---|---:|---:|
| matched_gaussian/rejection/observed/1/error | -0.00882043746928064 | -0.008820437469280643 |
| matched_gaussian/certified_ambiguity/observed/5/error | -0.08221268212909211 | -0.0822126821290921 |
| matched_gaussian/unresolved_adequacy/observed/0/error | 0.08868253113010562 | 0.0886825311301056 |
| matched_gaussian/unresolved_adequacy/observed/6/error | 0.08012709853320961 | 0.08012709853320962 |

## Frozen-input replacement

The four-value diagnostic waiver passed run 49198423149 but is retired, not extended. All 125,100 matched-Gaussian innovations (300 cases × 417 errors, including calibration and unused future draws) are reconstructed in the original authoring runtime and archived as IEEE-754 binary64 big-endian bit patterns, losslessly base64 encoded in 30 JSON chunks of 4,170 draws. This is a post hoc reconstruction of the original inputs, not independent preservation at the time of first generation. Before committing, full pipeline replay with those frozen inputs reproduced the unchanged original result archive byte-for-byte. Replay consumes exactly the archived draws; the integer RNG advances twice per Gaussian draw to preserve subsequent uniform scenarios. No Box–Muller regeneration during verification, no field exemptions and no numeric tolerance. Earlier diagnostic code remains historical but is no longer invoked. The input archive is pinned by Git content identity. CI must still independently confirm strict replay. This verifies deterministic processing of fixed inputs, not cross-runtime bit-exact transcendental RNG generation or statistical independence.

Absolute differences in order above: 3.469446951953614e-18, 1.3877787807814457e-17, 1.3877787807814457e-17, 1.3877787807814457e-17.

Frozen-input strict replay passed fresh-checkout run 49199563907. The original unified archive is byte-identical without output exceptions on that runner.
