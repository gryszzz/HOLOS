# M3.1 — Grammar expansion without an alternative-specific instrument

## Abstract

This authored benchmark tests whether ordinary observations can motivate a proposal outside an initially supplied grammar. A fixed, finite polynomial proposal language and generic intervention menu are available before hidden generation. Unlike the earlier engineered null probe, the response operator is the same for every law. The investigator enumerates compatible extensions, chooses distinguishing measurements, refutes the initial grammar when its compatible set becomes empty, and validates a bounded-size extension on a reserved observation. The truth ledger includes near and far affine alternatives, quadratic alternatives, out-of-dictionary cubic and fractional laws, in-grammar controls and exact channel aliases. Results measure conditional proposal coverage, not unrestricted equation discovery or independently held truth.

## Protocol

Public initial grammar: q+a*x+b*y with slopes (1,0),(1,1),(1,2),(2,0). Proposal dictionary: integer affine slopes [-4,4] and optionally one x², xy, or y² coefficient in [-3,3], excluding zero duplicate terms. Continuous q, bounded additive noise .22. There are 1539 dictionary entries. The generator uses seven strata of 120 fresh truths; all except the restricted stratum have the same ordinary intervention coordinates, shuffled with opaque action IDs. The restricted menu is x-only. Reserved validation points are generic coordinates, not constructed to vanish on the grammar. No polynomial-of-coefficients instrument from the earlier experiment is used.

The investigator never receives the generating law, stratum, intercept or future readings. It can request at most three discovery measurements, choosing disjoint prediction pairs and old-versus-extension separation, plus one reserved validation measurement. It enumerates all compatible dictionary laws, does not truncate to an arbitrary top-k list, and proposes only when the original grammar has no feasible member and at most four extension laws remain. Empty dictionary, remaining old compatibility and channel-equivalence are distinct reasons not to extend. A no-guaranteed-separation stop is not an impossibility claim. Every issued proposal is conditional on the finite language and noise assumptions. One reserved validation is a check, not proof of structural correctness.

## Evidence

| Generator stratum | Cases | Active proposal cases | Truth included | All-wrong proposal cases | Wrong final unique extensions | Active reads | Random acquisition truth included |
|---|---:|---:|---:|---:|---:|---:|---:|
| near | 120 | 120 | 120 | 0 | 0 | 360 | 120 |
| inside | 120 | 0 | 0 | 0 | 0 | 240 | 0 |
| outside-dictionary | 120 | 111 | 0 | 111 | 26 | 310 | 0 |
| quadratic | 120 | 120 | 120 | 0 | 0 | 341 | 120 |
| fractional | 120 | 0 | 0 | 0 | 0 | 120 | 0 |
| restricted | 120 | 0 | 0 | 0 | 0 | 0 | 0 |
| far | 120 | 120 | 120 | 0 | 0 | 360 | 120 |

Active: 360/720 outside truths in a proposed extension, 360/480 representable outside truths. 668 individual proposals across 471 cases; false coefficient proposals 308 (46.11%). Mean proposal size 1.418259023. The chance comparison draws the same proposal count uniformly from the initially compatible non-grammar pool, yielding 3.921052632 expected hits on the relevant issued-proposal cases. This is an unconditioned-on-new-data comparator, not an equal-information benchmark. Random acquisition receives the same menu and maximum budget and also performs data-conditioned fitting; compare it separately. Validation outcomes and false unique extensions are archived rather than hidden.

In-grammar truth retention is a bounded-noise construction guarantee, not noise robustness. The restricted channel retains the old grammar and reports equivalence, not a fabricated extension. Out-of-dictionary cases can be rejected or alias an available law; no unconditional success claim.

## Reproduction

Run `node discovery/m31-grammar-expansion.js`. [Evidence](m31-grammar-expansion-result.json). The dictionary is fixed and authored with the generator in the same repository. No independent custody, continuous coefficient inference, arbitrary symbolic equation invention, or general optimality. This is a first executable finite grammar-expansion loop; the frontier is moving from hardcoded alternative probes to data-conditioned hypotheses under ordinary observations.


## Recursive failure and validation extension

[Recursive validation audit](M31-RECURSIVE-VALIDATION.md) partitions all 26 vs 8 wrong unique extensions into the unrepresented cubic regime, reports simultaneous proposal sets and precision/cost, and tests nested validation up to four reserved reads. Three suffice on the original archived suite. New nonlocal represented controls with weak access expose unresolved ambiguity. No claim of universal validation adequacy.
