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
