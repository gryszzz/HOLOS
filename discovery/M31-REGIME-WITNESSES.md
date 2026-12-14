# M3.1 — Regime opportunity and constructive ambiguity witnesses

## Abstract

On the frozen 1,200-case validation suite, the best fixed one-read selector achieves 296 correct rejections against 572 from a retrospective regime-conditioned oracle over four policies (51.75%). The gap narrows with more reads. A new adequacy-sensitive tie-break preserves every historical primary discrimination maximum and reduces wrong one-read extensions from 26 to 8, resolving 8 of 14 original certainty creations. The 65 previously unwitnessed exact aliases arise precisely in quadratic nominal laws that the affine-plus-one-cubic challenge language cannot express. A degree-three full polynomial observation kernel supplies independently checkable ambiguity witnesses for all 120 exact capped aliases. Higher-degree kernels expose genuine additional nonidentifiability even for true nominal laws. Witnessing ambiguity is not detecting a false equation, and failure to find a witness is not a certificate of unrestricted identifiability. This is retrospective same-author research, not independent custody.

## Regime-conditioned comparison

| Read cap | Best fixed | Rejections | Regime oracle | Public geometry-group oracle | Gap |
|---:|---|---:|---:|---:|---:|
| 1 | historical | 296 | 572 | 572 | 276 |
| 2 | challenge | 640 | 744 | 744 | 104 |
| 3 | challenge | 770 | 870 | 870 | 100 |

The denominator is 1,200 cases; only 907 are realized full-menu rejectable. The oracle is a post-hoc maximum over four tested policies, not a universal upper bound on fixed selectors or a deployable regime identifier. Public unordered coordinate sets form seven groups, with axis, rational, weak-contrast and inside-control sharing a group. A geometry-conditioned retrospective policy lookup attains the same maxima on this fixture; this suggests routing by observable design geometry, but does not demonstrate learned generalization. Those four regimes even share an initial observation distribution conditional on the same nominal law, so geometry cannot identify their hidden generating family. Challenge's net three-read gain over historical is 68; interior +22, axis +18, rational +18, boundary +7, weak +4, high degree -1, others zero.

Safety controls have different objectives: capped aliases must not be rejected (0/120 rejected); honest abstention initially 55/120, 65/120 conditional wrong singleton claims. Inside controls 0/120 false rejections, all 120 raw correct singletons. The latter is guaranteed under valid bounds and exact truth retention, not general noise robustness.

## Tie-break and D-design

The tie-break maximizes original internal discrimination first, then expected whole-set refutation under compatible challenge models, then public coordinate ordering and ID. All 471 cases preserve the primary maximum. 360 correct, 8 wrong, 103 rejected, 0 ambiguous; 350 actions change. Eight of 14 original certainty creations are rejected, six remain wrong; all 12 initial wrong singletons surviving historical first validation are rejected. This is a retrospective repair, not a new frozen test. The 14 original creations all excluded truth before validation. No true law was eliminated.

D-design selects robust non-aliased coordinates in 120/120 interior cases (two of six available), and exact alias coordinates in 120/120 each of axis, diagonal, boundary, sum, rational and high-degree regimes. This demonstrates alignment of one-step parameter information with refutation in the interior fixture, not inherent adequacy sensitivity. Challenge first-read interior performance 44/120: 49 cases have no compatible challenge and all scores tie (13 reject, 36 select aliases); of 71 with challenges, 31 select robust contrast and 40 select aliases. Thus empty challenge pool accounts for only part of its failure. The finite alternatives can assign poor priorities even when nonempty.

## Expressiveness failure and exact kernel sampling

All 55 original witnessed capped aliases have affine nominal laws; all 65 missed have nonzero quadratic terms. The hidden discrepancy adds a cubic and linear term to the nominal law, so the existing affine-plus-one-cubic challenge class excludes the quadratic-plus-cubic witnesses. This is an exact architecture limitation, not a sampling miss. Other representation failures may also involve expressiveness; the taxonomy is not a disjoint partition into selection versus language errors.

For public coordinates u=(x,y), use integer coordinates X=2x, Y=2y. P_d contains all real bivariate polynomials of total degree <=d. Build integer observation matrix A from evaluations of monomials, including constant. Exact BigInt row elimination and primitive integer null basis establish rank and nullity over the rationals (same rank over reals). Sample up to eight small integer combinations of basis vectors using a fixed seed; verify nonzero coefficients, A g=0 exactly on all history and allowed menu points, and g(v)≠0 at a separate grid point. If c is feasible then c+epsilon*g is distinct for any nonzero epsilon and fits identical observation means under the same intercept and noise. Coefficients unbounded within P_d; no physical admissibility guarantee. This is randomized sampling conditioned on an exactly computed kernel, not blind prior sampling or a search across all functions. A single explicit witness suffices. Zero nullity excludes only this class of perturbations, not unknown classes, nuisance or noise ambiguities. Sampling failure is not proof of absence. For unrestricted functions finite point samples always permit alternatives; indiscriminate language enlargement sacrifices structural specificity.

| Degree | Valid full-channel witnesses / 1200 | Capped aliases witnessed /120 | Inside controls witnessed /120 | Zero kernel | Invalid witness |
|---:|---:|---:|---:|---:|---:|
| 3 | 120 | 120 | 0 | 1080 | 0 |
| 4 | 1080 | 120 | 120 | 120 | 0 |
| 5 | 1200 | 120 | 120 | 0 | 0 |

Degree 3 has rank 9, nullity 1 on capped cases; all other regimes have full rank 10. Example nonzero perturbation in physical coordinates is 8y-8y³, vanishes at y=-1,0,1, changes response at y=.5. It can be added to any feasible nominal polynomial, including a quadratic, without needing to represent the precise true hidden coefficient. All 120 previously capped cases receive full-channel witnesses. Post-hoc common guard applied to all original frozen selectors yields 120 witnessed abstentions, zero unwitnessed conditional singletons in capped stratum, and retains all 120 inside raw unique claims at degree 3. This is class-relative recognition, not truth recovery.

Degree 4 witnesses 1,080/1,200 and degree 5 witnesses all 1,200, including inside controls. Those witnesses are valid nonidentifiability certificates in their declared broad classes, not false positives for ambiguity; treating them as model rejection would be incorrect. A current true nominal law may be empirically indistinguishable from another function. Do not penalize honest abstention without a witness; distinguish certified ambiguity, unresolved adequacy, conditional within-class identification, and invalid claimed witness. No-witness claims cannot be unconditional.

## Controls

Full-rank tensor grids at d=3,4,5 give ranks 10,15,21 and nullity zero. All 120 archived degree-three capped witnesses pass full-channel verification and are broken at their explicit separating external coordinate. These are valid for original channel, not false because an expanded channel distinguishes them. Zero-vector mutations rejected 120/120. An observed-only polynomial y(y²-1) fails full-menu verification when y=2 is allowed. Degree-three history-only samples fail full-menu verification in 1,200/1,200 cases, showing why witness scope must be checked. Blind unconditioned coefficient sampling yields 0/4,096 exact hits in the separate finite toy control; conditioning is substantive. No claim that blind sampling will reliably find exact aliases.

## Status

Reproduce with node discovery/m31-design-ties.js, node discovery/m31-kernel-audit.js and node discovery/m31-regime-witness-audit.js. Numerical archives checked by discovery verifier. Source freeze precedes the prior fresh generation, not these retrospective extensions. Independent truth custody and independently frozen regime router remain open. Next evaluate geometry routing and witness-informed acquisition on independently authored menus, including physical admissibility and noise assumptions. Keep safety, class-relative witness coverage and refutation efficiency separate.

The initial integration check caught a filename and verifier identifier collision with the historical regime benchmark. The historical source and archive were restored byte-for-byte; the new audit uses distinct names. No historical results were changed.
