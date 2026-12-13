# M3.1 — Channel limits, calibration and active selection

Predictive adequacy does not establish structural correctness. In the original 240 x-only outside-grammar trials, the generator's law [1,3] is indistinguishable from the in-grammar laws [1,0], [1,1] and [1,2] at the same baseline intercept and noise law. Exact aliasing holds over the entire x-only intervention span, not just the recorded sample: subtract the two linear response functions q + a*x + b*y; at y=0 the difference is identically zero for a=1, with the same intercept and noise law. This is an algebraic certificate, not a numerical grid search. Alarm silence is appropriate, and both tracks make zero unique-law claims in these cases. The reference scorer separates channel-certified inadequacy from other inadequate-but-nonrejected trials; the latter need not be avoidable errors. Neither conditional law uniqueness nor accurate scalar predictions imply identification of latent parameters. Original archive remains unchanged as historical evidence; its aggregate missedAlarm field is superseded in interpretation by the new adequacy report.

## Matched calibration

Fresh 4,800-trial seed 92157341: 4,332 hits (90.25%; Wilson 95% interval 89.38–91.06%). All posterior credible intervals agree with a separately computed true-law reference interval to 1e-8. Width distribution and tail counts are archived: 235 lower and 233 upper misses, symmetric within binomial noise (difference 2 out of 468 misses; null SD about 21.6). No evidence of asymmetric bias at this resolution; symmetry cannot exclude symmetric undercoverage or small biases. Agreement with the reference posterior verifies implementation consistency under the specified model, not correctness of the model itself. This supports sampling variation as explanation of the initial 85.83% in 240 cases; it does not prove general calibration.

## Active selection

Replay the same 240 outside-grammar cases in three menus: x-only, expanded with a strong y-axis intervention, and weak y-axis overlap. Investigator sees only observations, grammar and menu. It ranks queries by disjoint candidate response interval pairs per unit cost, not by the hidden true law. The scorer independently checks pair separation using the shared intercept width and slope differences. Restricted menu: exact equal shifts and equal intercept supports imply no permitted sequence distinguishes the candidate laws under the declared channel; recommend channel expansion. Expanded menu: one strong y measurement separates all candidate response intervals and rejects the true outside-grammar observation. Weak menu: no guaranteed one-read separation, but different shifts exist, so report unresolved overlap rather than a false impossibility certificate. Same-budget-cap fixed first-action comparator uses the same potential outcomes. Zero-elimination reads count realized unchanged candidate cardinality, not zero expected information. The original policy only selects guaranteed-separation reads, explaining its zero count in this fixture. The finite menu is exhaustively checked; equal linear shifts and common intercept support imply equal joint response maps for any sequence from that menu. No claim for undeclared interventions. The original 720 evaluations reuse 240 truths across three menus, and the selector did not receive their regime names. No claim of globally optimal multi-step acquisition. The active fixture reuses authored cases and has no independent custody. Process separation, not custody, applies to the original process pilot; this extension is deterministic in-process replay.

## Reproduction

`node discovery/m31-channel-audit.js`

[Evidence](m31-channel-result.json) · [Original process evidence](m31-process-result.json) · [M3.1 contract](M3.1-EVALUATION.md)


[Shuffled regime decisions](M31-REGIME-DECISIONS.md) add an expected-elimination policy, stronger comparators, and a worked wrong-prior conditional-claim example.
