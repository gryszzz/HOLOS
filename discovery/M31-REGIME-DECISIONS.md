# M3.1 — Shuffled regime decisions with overlapping response sets

## Decision procedure

A fresh authored generator produces 600 truths in five menu-design strata, shuffles case order and menu order, swaps axes and changes signs. The investigator receives samples, candidate grammar, opaque action IDs, bounds, costs and a declared utility threshold, not the generator's design label, law, intercept or future outcomes. The old experiment also withheld menu labels; its limitation was easy, repeated menus, not explicit label input.

For each action, predict bounded response intervals from every compatible law/intercept interval. An expansion certificate requires exact common intercept support and equal linear shifts over the entire finite menu. Because the same intercept can be used across all observations and the noise channel is shared, any repeated or adaptive sequence in the menu preserves these equivalences. This is not a claim for arbitrary continuous or unlisted interventions.

When maps differ, the investigator integrates expected candidate eliminations under an explicit design distribution (equal law weights, uniform intercept on each compatible interval, iid uniform noise). Score = expected eliminations divided by unit cost. Measure if best score >= 0.12; otherwise retain uncertainty. This threshold is an authored decision convention, not a theorem that measurements below it are useless. A pair with disjoint response intervals guarantees that at least one of those candidates is excluded by a read; an overlapping pair may still yield elimination with positive probability. No posterior probability of truth outside the grammar is modeled.

Reference scorer independently reconstructs intercept intervals using min/max residuals, then integrates a piecewise-linear conditional probability by trapezoids. The investigator uses an analytical antiderivative. Reference action, decision and reason are defined from this declared utility rule, not an omniscient human label or a universal optimum. Correctness is agreement with that reference, not proof of scientific adequacy. The generator records true law and potential outcomes separately; the policy does not use them.

## Results

600 cases, 1800 independent action-utility comparisons, 600 correct decisions, 600 correct reasons, 600 correct action/abstention decisions. 120 cases had no guaranteed pairwise separation on any menu action but justified a read by expected elimination. The original guaranteed-only policy abstained on all of these. The new policy made 120 reads, eliminated 110 candidates in total, and 55 reads eliminated none. The latter is a measured cost of probabilistic action, not a failure of the threshold definition.

All policies share a one-read limit and maximum cost 3. They need not spend equal realized cost. Random-positive samples all positive-utility actions; random-eligible samples the same threshold-qualified set as the proposed policy. Fixed-first uses shuffled order. Compare expected and realized eliminations per spent cost, raw cost, zero-elimination counts and wrong unique-law claims; outside-grammar cases can produce incorrect conditional singletons and are not erased. Expected values refer to the model design distribution, realized values to the generator distribution. They are not interchangeable.

## Conditional law claim worked example

Case-0323 from original process generator, reconstructed deterministically: true law [1,0], true q=-0.272182495566085, prior [-0.25,0.25]. Data-only compatible interval [-0.3094727192,-0.2309728465]; Bayesian support [-0.25,-0.2309728465]. Both retain only the correct law, but Bayesian support excludes true q. Correct conditional equation selection is distinct from incorrect parameter support and from proof of physical truth. Neither track identifies latent parameters. Four original prior-inadequate cases have this pattern.

## Limitations

Authored shared-code benchmark, no independent custody; the new extension is in-process, not a structurally isolated run. The one-step design utility can miss multi-read complementarity and does not guarantee structural truth. No claim of held-out family performance. A future custody-controlled experiment must freeze threshold, loss function, grammar and source before hidden generation, and test multi-step policies against matched-cost baselines.

Run `node discovery/m31-regime-audit.js` and inspect [evidence](m31-regime-result.json).


## Structural scoring addendum

[Truth-referenced audit](M31-STRUCTURAL-OBJECTIVE.md) reports all denominators, conditional unique precision, correct/false rejection, and ambiguity. The 600/600 result verifies the declared utility computation, not the objective's appropriateness. Original utility policy has 101 correct and 42 wrong unique claims versus 98 and 24 under guaranteed-only. Its precision is lower, but it gains ten correct rejections. The 55 zero-elimination reads are part of a 120-read batch across separate cases (110 total eliminations). Narrow prior excludes 185/240 true intercepts; four is the count of correct conditional singleton claims despite exclusion, not the count of prior exclusions.
