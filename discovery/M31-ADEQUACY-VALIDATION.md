# M3.1 — Validation-induced certainty and adequacy-sensitive selection

## Abstract

Active discovery produces fewer initially wrong unique extensions than random informative discovery (49 versus 84), yet first validation leaves 12 of the 49 and converts 14 previously ambiguous wrong sets into wrong singletons. Random leaves eight of 84 and converts none. The ordering reverses to 26 versus 8. All 34 surviving wrong equations across both policies agree exactly with the generating response at their selected validation point and true intercept. This is local observational aliasing, not accidental noise agreement. Finding an explanation, distinguishing it from competitors, and establishing confidence are three different computational problems. Representability is insufficient for recoverability. Retrospective challenge-sensitive selection removes all active errors in two reserved reads; simple transverse excitation does so in one. Same-menu replay, not independent validation.

## Case transitions and mechanism

| First validation outcome in cubic stratum | Active | Random |
|---|---:|---:|
| Wrong singleton retained | 12 | 8 |
| Wrong singleton rejected | 37 | 76 |
| Ambiguous wrong set becomes wrong singleton | 14 | 0 |
| Ambiguous wrong set rejected | 48 | 7 |
| No proposal | 9 | 29 |

Initial wrong-singleton survival: 24.49% versus 9.52%; 26/49 is NOT a survival rate. Validation can manufacture certainty when truth is excluded from the proposed set, the same representation failure seen in the discrete grid.

All active surviving equations have a=1 and no x² or xy term. At the selected y=1, x=±3, quadratic q+x+b*y+c*y² and cubic q+x+B*y+C*y³ coincide because b+c=B+C, with the true intercept in the pre-validation feasible interval. All 26 differences are exactly zero. Random survivors also agree exactly. Other coordinates give large differences; single-point alias is not global equivalence.

First additional refutation: active 16 at read 2, 10 at read 3; random 5 and 3 respectively. This is the realized ordered trace, not an independent failure-mode count.

Boundary signature is not enriched: active 16/26 surviving individual candidates vs 148/195 refuted at a coefficient limit, 61.54% vs 75.90%. Mean pre-validation residual range 0.349924135 surviving vs 0.336594975 refuted (allowed .44). No evidence of unusually small residuals in survivors by this descriptive metric; candidate observations are clustered by case. Exact alias explains resistance more directly than a claim of near-optimality or boundary clustering. Archive includes every survivor's law, noise, contrasts and refutation time.

## Fractional versus cubic

The fractional stratum has half-integer affine coefficients, not fractional powers. On the same generic menu, every |y|=2 point rejects the entire dictionary after initial samples in all 120 fractional cases; y=0 never does, and |y|=1 rejects 110–114 depending on coordinate. Active chooses |y|=2 first in all 120 and rejects immediately. Random chooses |y|=1 first, rejects 105 immediately and the remaining 15 later without proposing. Vulnerability is determined by compatibility of wrong signatures under actual measurements, not merely absence from the dictionary. This finite comparison does not isolate functional family independently of coefficients or prove global approximation impossibility.

Weak nonlocal represented cases retain truth but remain unresolved under the tested policy, budget and noise bound. This is honest ambiguity under limited access, not proof that every policy on the menu fails. Restricted x-only cases have a separate algebraic channel certificate. Representability is insufficient for recoverability.

## Adequacy-sensitive validation

Freeze discovery traces and proposal sets; all policies use the same four reserved coordinates and readings. Challenge dictionary: 1944 affine-plus-one-cubic-monomial laws, four degree-three monomials and integer nonzero cubic coefficient [-3,3]. Retrospective, includes archived cubic family; not a genuinely unknown-family benchmark. Investigator receives no hidden law or unread outcome. Condition challenge laws on acquired data. For each available action, integrate expected probability of a reading outside the union of the current proposals' bounded predictive intervals, averaged over compatible challenge laws, uniform intercept and bounded uniform noise. Use exact piecewise-linear quadrature up to floating point. Break ties with internal separation and action ID; no challenge signal is not proof of adequacy.

Compare historical internal pair separation, seeded random validation, coordinate norm, and simple maximum amplitude along the publicly known initially unexcited axis. Internal separation has no signal for singleton proposals; leave-one-out among remaining proposals cannot provide evidence against the whole singleton. No additional sensor or access. Same maximum validation reads; actual reads may differ due to early rejection.

| Discovery/validation/limit | Correct unique | Wrong unique | Rejected | Ambiguous | Actual validation reads | Total reads |
|---|---:|---:|---:|---:|---:|---:|
| active/historical/1 | 360 | 26 | 85 | 0 | 471 | 1731 |
| active/historical/2 | 360 | 10 | 101 | 0 | 857 | 2117 |
| active/historical/3 | 360 | 0 | 111 | 0 | 1227 | 2487 |
| active/adequacy/1 | 360 | 5 | 106 | 0 | 471 | 1731 |
| active/adequacy/2 | 360 | 0 | 111 | 0 | 836 | 2096 |
| active/adequacy/3 | 360 | 0 | 111 | 0 | 1196 | 2456 |
| active/transverse/1 | 360 | 0 | 111 | 0 | 471 | 1731 |
| active/transverse/2 | 360 | 0 | 111 | 0 | 831 | 2091 |
| active/transverse/3 | 360 | 0 | 111 | 0 | 1191 | 2451 |
| active/leverage/1 | 360 | 26 | 85 | 0 | 471 | 1731 |
| active/leverage/2 | 360 | 10 | 101 | 0 | 857 | 2117 |
| active/leverage/3 | 360 | 0 | 111 | 0 | 1227 | 2487 |
| active/random-validation/1 | 360 | 16 | 95 | 0 | 471 | 1731 |
| active/random-validation/2 | 360 | 4 | 107 | 0 | 847 | 2107 |
| active/random-validation/3 | 360 | 0 | 111 | 0 | 1211 | 2471 |
| random/historical/1 | 360 | 8 | 83 | 0 | 451 | 1985 |
| random/historical/2 | 360 | 3 | 88 | 0 | 819 | 2353 |
| random/historical/3 | 360 | 0 | 91 | 0 | 1182 | 2716 |
| random/adequacy/1 | 359 | 0 | 91 | 1 | 451 | 1985 |
| random/adequacy/2 | 360 | 0 | 91 | 0 | 811 | 2345 |
| random/adequacy/3 | 360 | 0 | 91 | 0 | 1171 | 2705 |
| random/transverse/1 | 360 | 0 | 91 | 0 | 451 | 1985 |
| random/transverse/2 | 360 | 0 | 91 | 0 | 811 | 2345 |
| random/transverse/3 | 360 | 0 | 91 | 0 | 1171 | 2705 |
| random/leverage/1 | 354 | 8 | 83 | 6 | 451 | 1985 |
| random/leverage/2 | 360 | 3 | 88 | 0 | 819 | 2353 |
| random/leverage/3 | 360 | 0 | 91 | 0 | 1182 | 2716 |
| random/random-validation/1 | 357 | 13 | 78 | 3 | 451 | 1985 |
| random/random-validation/2 | 358 | 3 | 88 | 2 | 824 | 2358 |
| random/random-validation/3 | 360 | 0 | 91 | 0 | 1187 | 2721 |

Historical active one to three costs 756 additional reads (+43.67%), 29.08 additional batch reads per 26 removed wrong singletons. Challenge-sensitive two matches historical three with 2096 total reads, 391 fewer. Transverse excitation matches with 1731, 756 fewer. It is the best tested control on this fixture, not the more complex objective. Random-validation one leaves 16 active errors. Selection matters on this menu, but the complex objective does not beat elementary excitation. No general adequacy or optimality claim.

Noise and observation assumptions remain part of any rejection; earlier noise stress tests still apply. The same cases remain misclassified throughout the sampled penalties 1–100; zero penalty is separate. Freeze policies and challenge language before custody-controlled generation of unfamiliar functions and menus, including alternative axes and noise-model controls.

Run `node discovery/m31-adequacy-validation.js`. [Evidence](m31-adequacy-result.json).


[Classical design and frozen challenge](M31-DESIGN-CHALLENGE.md) confirms all 14 created wrong singletons excluded truth and that selected aliases tied with stronger transverse actions. Explicit greedy D-opt matches archived one-read results. Fresh authored unfamiliar menus expose complementary failures and missing alias certificates.
