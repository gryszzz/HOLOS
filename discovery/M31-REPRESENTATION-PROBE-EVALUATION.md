# M3.1 — Acquisition-conditioned representation adequacy

## Abstract
Across the original 480 cases, union-wide uniqueness preserved 284 correct provisional identifications, withheld 67 cross-representation aliases, and retained four wrong laws outside the union. A frozen confirmation protocol adds two independent errors after the original 5 training + 6 selection observations. Two repeated coordinates leave all historical outcomes unchanged. A single new high-amplitude diagonal point resolves all 67 aliases and refutes all four wrong laws, preserving all 284 previous correct identifications. The union stays fixed. Two new 640-case authored mixture cohorts replicate the direction of this result: expanded probes recover all 942 represented laws, reject all 338 outside truths, and issue zero wrong provisionals. The unchanged union baseline also passes the now-powered 5% conditional-error gate in both fresh cohorts; expanded acquisition improves recovery and empirical error, not the first achievement of the risk threshold. No external validation or universal structural commitment.

## Exact rank and alias structure
The original Q-only zero ambiguity count is not suppression. Exact degree-two feature rank (including intercept) is 6/6 on both original menus. Distinct integer-coefficient sparse quadratic laws differ by a nonconstant integer-valued response profile on the integer coordinates; its range is at least 1, greater than 4B (B <= .22). No two such laws can simultaneously fit a common bounded-noise observation vector with free intercepts. The 67 capped cases each have exactly seven feasible laws, with identical predictions on the whole permitted channel: Q plus both signs of C,R,H along y. All 21 pairs per case are exact aliases. The first expanded point (4,4) produces a response-difference range >4B for every pair, a sufficient certificate of separation under valid bounds. This point is outside the originally permitted capped channel. No original action can break these aliases. At new y=4 the added term shifts are 0, ±60, ±60/17 and ±720; all distinct. Repeated points (0,±1) preserve the aliases. The result is about expanding experimental access, not learning a better selector on an unchanged channel.

All four historical residual wrong laws are weak unrepresented cubic perturbations in x or y. The new point gives deterministic discrepancies ±1.2 relative to their surviving Q laws, while initial observations at the roots pin the intercept; all four refute at the first new read. The two repetitions do not refute any. An intervention can detect inadequacy of the declared union without recovering an absent equation. Do not infer that all outside truths can be detected by this design. For unrestricted complements, finite-channel aliasing remains possible.

## Protocol and data
[Freeze](M31-REPRESENTATION-PROBE-FREEZE.md) at cd7d73f1db434c615655e793179d0a3f6b9abac7, evaluation source at 678bb900f92f4781ee06d17250e5fc46522d8533, before execution. Original 480 cases regenerated and each baseline outcome/compatible-family count verified against archive. Two new independent errors are paired across the two probe designs; previous selection never sees them. Freeze candidate intercept midpoint to record confirmation predictive residuals, then intersect prior feasible intercept sets with new observations. A resulting singleton remains provisional; confirmation observations are used for the update, not independent external validation of the updated choice. Fixed generic points excite x,y,x+y,x-y across the pair. They use knowledge of the declared family and are not designed using hidden per-case truth. Expanded physical access, scale assumptions and ability to measure (4,±4) are explicit. No sixth-degree extension was added: keep acquisition effects isolated from grammar expansion. Nested language saturation and novel independently authored families remain future experiments.

| Seed | Policy | Correct | Wrong | Ambiguous | Rejected | Adjusted upper error bound |
|---|---|---:|---:|---:|---:|---:|
| 82130719 (old) | base | 140 | 2 | 31 | 67 | not primary |
| 82130719 (old) | repeat_two | 140 | 2 | 31 | 67 | not primary |
| 82130719 (old) | expanded_one | 171 | 0 | 0 | 69 | not primary |
| 82130719 (old) | expanded_two | 171 | 0 | 0 | 69 | not primary |
| 97513321 (old) | base | 144 | 2 | 36 | 58 | not primary |
| 97513321 (old) | repeat_two | 144 | 2 | 36 | 58 | not primary |
| 97513321 (old) | expanded_one | 180 | 0 | 0 | 60 | not primary |
| 97513321 (old) | expanded_two | 180 | 0 | 0 | 60 | not primary |
| 18391273 (fresh) | base | 370 | 3 | 83 | 184 | 2.73% |
| 18391273 (fresh) | repeat_two | 370 | 1 | 83 | 186 | 1.83% |
| 18391273 (fresh) | expanded_one | 453 | 0 | 0 | 187 | not primary |
| 18391273 (fresh) | expanded_two | 453 | 0 | 0 | 187 | 1.05% |
| 82713951 (fresh) | base | 377 | 0 | 112 | 151 | 1.26% |
| 82713951 (fresh) | repeat_two | 377 | 0 | 112 | 151 | 1.26% |
| 82713951 (fresh) | expanded_one | 489 | 0 | 0 | 151 | not primary |
| 82713951 (fresh) | expanded_two | 489 | 0 | 0 | 151 | 0.97% |

Both new fixed 640-case cohorts use the same iid authored seven-family mixture and 399 independent uniform reference residuals per case. Same shared envelope now covers 13 total errors; exchangeable risk 13/412. All represented laws retained. No conditional error gate for retrospective data or the exploratory one-read outcomes. Three predeclared fixed primary policies (base, repeat-two, expanded-two), two cohorts; exact one-sided binomial inversion at .05/6 gives simultaneous 95% confidence over six bounds under fixed iid sampling. Every primary policy passes both fresh cohorts. This is risk evidence on this specified population, not FDR control for arbitrary physical systems or validation of individual laws. New expanded-one has same outcomes as expanded-two, but was not separately included in the inferential gate.

## Power
The old gate was possible, but underpowered at the hypothesized actual error .014. At n=142 or 146 it passes with <=1 observed wrong law; with two errors n>=170 needed. Even zero errors need n>=94. Exact binomial pass probability at achieved n: 40.74%,39.23%. The first n achieving at least 80%,90%,95% marginal power are 264,322,378 (discrete nonmonotonic power as critical error count changes); 384 issued at assumed 60% issuance from 640 gives 95.36% marginal power and about 91% joint if independent. No guarantee of achieved issuance or actual error. The original negative result remains unchanged; the fresh baseline passing indicates statistical sample size was important without establishing that power was the only explanation of the original nonpass.

## Four different questions
Completeness: all finite declared laws visited. Coverage: represented truth survives the noise assumptions. Identification: a unique compatible law within the declared covered union. Adequacy: whether the relevant generating law is represented and experimentally discriminable. Adequacy and identifiability are distinct; an adequate union may be ambiguous. Stronger interventions can improve discrimination and expose inadequacy, but cannot establish unrestricted completeness of a representation. These are synthetic same-author results, not independent custody, physical verification, or universal necessary conditions for correctness.

Reproduce: node discovery/m31-representation-probe-evaluation.js; [evidence](m31-representation-probe-result.json).


[Factorial and power follow-up](M31-ACQUISITION-GRAMMAR-EVALUATION.md) states exact one-sided power definition (alpha = 1/120), checks generator comparability, enumerates exact alias classes and isolates acquisition vs sixth-degree and weak-cubic additions. Expanded access detects inadequacy through rejection; only a suitable extension can repair it. Historical data unchanged. Frozen Gaussian input replay replaces the diagnostic waiver and passed CI.
