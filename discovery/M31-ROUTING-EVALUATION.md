# M3.1 — Prospective geometry routing and scoped acceptance

## Abstract
A frozen exact-geometry lookup learned from the existing 1,200-case archive matches the retrospective best-per-regime oracle on 600 fresh authored truths at read caps 1, 2 and 3. Its one-read rejections rise from 151 for the best fixed selector to 273 at equal cost. A paired coordinate-swap stress gives zero lookup coverage, forcing the declared challenge fallback and exposing that the router has learned coordinate keys, not geometric invariance. An explicit four-outcome acceptance policy verifies full-channel ambiguity witnesses for every capped exact alias in both configurations, but still conditionally identifies wrong equations in other outside-dictionary cases. Complete finite search plus zero exact evaluation kernel does not imply noisy continuous or unrestricted structural identification. Understated error bounds cause large false structural rejection rates. Same-author source freeze is not independent preregistration, external custody or external replication.

## Protocol and results
[Policy freeze](M31-ROUTING-FREEZE.md) at 999bc404cf14447a21d69b9144678e7f6bd11dbd, before evaluating seed 92317631. Sixty fresh truths per previous family, 600 total, and a paired axis swap on those same truths and noise draws. Geometry keys contain unordered public history and menu point sets. The router selects an initial fixed policy by read allowance, not a dynamically learned regime; unknown keys fall back to challenge. No hidden family, truth or unread outcomes enter the router. The best-regime oracle is retrospective and confined to the four frozen policies. Agreement with a regime's best-performing policy (including ties) is a policy-agreement score, not classifier accuracy on hidden families. No independent new-family test.

| Geometry/read cap | Lookup coverage | Best fixed | Fixed rejections | Router rejections | Regime oracle | Gap | Policy agreement | Router reads |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| same_geometry/1 | 600/600 | historical | 151 | 273 | 273 | 0 | 600/600 | 600 |
| same_geometry/2 | 600/600 | challenge | 306 | 362 | 362 | 0 | 600/600 | 940 |
| same_geometry/3 | 600/600 | challenge | 373 | 423 | 423 | 0 | 600/600 | 1289 |
| swapped/1 | 0/600 | historical | 151 | 134 | 206 | 72 | 240/600 | 600 |
| swapped/2 | 0/600 | challenge | 306 | 306 | 326 | 20 | 360/600 | 1066 |
| swapped/3 | 0/600 | challenge | 373 | 373 | 401 | 28 | 300/600 | 1360 |

The 600/600 agreement on familiar geometry is due to stable policy choices for these authored geometries. It is not evidence of hidden-family classification. Axis, weak, rational and inside-control share geometry. On swapped coordinates lookup coverage is zero, including when the physical response and observation system are related by a simple coordinate relabeling. All policies keep their frozen feature and score definitions; the transverse diagnostic is explicitly coordinate-dependent.

### Paired comparisons
Differences in rejection proportion (percentage points) use the same cases for router and the comparator selected from prior training: historical at 1 read, challenge at 2–3. Intervals are approximate pooled paired normal intervals, descriptive only (fixed stratified mixture; not adjusted for multiple comparisons or selection of families). Domains share base truths and noise and must not be counted as independent replication.

| Domain/cap | Comparator | Difference (pp) | Approximate 95% interval (pp) | Router-only rejection | Comparator-only rejection |
|---|---|---:|---:|---:|---:|
| same_geometry/1 | historical | 20.33 | 17.11 to 23.56 | 122 | 0 |
| same_geometry/2 | challenge | 9.33 | 7.00 to 11.66 | 56 | 0 |
| same_geometry/3 | challenge | 8.33 | 6.12 to 10.55 | 50 | 0 |
| swapped/1 | historical | -2.83 | -5.46 to -0.21 | 24 | 41 |
| swapped/2 | challenge | 0.00 | 0.00 to 0.00 | 0 | 0 |
| swapped/3 | challenge | 0.00 | 0.00 to 0.00 | 0 | 0 |

### Per-regime results
Each stratum has 60 cases. Rejection counts in capped and inside rows are zero because rejection is not the appropriate positive outcome there; inspect acceptance outcomes separately.

| Domain/cap | Regime | Historical | Challenge | D-opt | Transverse | Router | Oracle | Router reads |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| same_geometry/1 | axis | 25 | 33 | 0 | 60 | 60 | 60 | 60 |
| same_geometry/1 | high-degree | 16 | 9 | 0 | 0 | 16 | 16 | 60 |
| same_geometry/1 | capped-exact | 0 | 0 | 0 | 0 | 0 | 0 | 60 |
| same_geometry/1 | weak-contrast | 10 | 9 | 0 | 19 | 19 | 19 | 60 |
| same_geometry/1 | diagonal | 15 | 7 | 0 | 0 | 15 | 15 | 60 |
| same_geometry/1 | interior-alias | 19 | 25 | 60 | 0 | 60 | 60 | 60 |
| same_geometry/1 | sum-direction | 20 | 12 | 0 | 0 | 20 | 20 | 60 |
| same_geometry/1 | rational | 23 | 29 | 0 | 60 | 60 | 60 | 60 |
| same_geometry/1 | boundary-alias | 23 | 10 | 0 | 0 | 23 | 23 | 60 |
| same_geometry/1 | inside-control | 0 | 0 | 0 | 0 | 0 | 0 | 60 |
| same_geometry/2 | axis | 40 | 46 | 0 | 60 | 60 | 60 | 60 |
| same_geometry/2 | high-degree | 37 | 31 | 0 | 0 | 37 | 37 | 104 |
| same_geometry/2 | capped-exact | 0 | 0 | 0 | 0 | 0 | 0 | 120 |
| same_geometry/2 | weak-contrast | 15 | 17 | 0 | 28 | 28 | 28 | 101 |
| same_geometry/2 | diagonal | 34 | 33 | 0 | 0 | 34 | 34 | 105 |
| same_geometry/2 | interior-alias | 34 | 49 | 60 | 35 | 60 | 60 | 60 |
| same_geometry/2 | sum-direction | 35 | 33 | 0 | 0 | 35 | 35 | 100 |
| same_geometry/2 | rational | 37 | 49 | 0 | 60 | 60 | 60 | 60 |
| same_geometry/2 | boundary-alias | 36 | 48 | 0 | 0 | 48 | 48 | 110 |
| same_geometry/2 | inside-control | 0 | 0 | 0 | 0 | 0 | 0 | 120 |
| same_geometry/3 | axis | 47 | 51 | 60 | 60 | 60 | 60 | 60 |
| same_geometry/3 | high-degree | 49 | 47 | 0 | 60 | 60 | 60 | 180 |
| same_geometry/3 | capped-exact | 0 | 0 | 0 | 0 | 0 | 0 | 180 |
| same_geometry/3 | weak-contrast | 16 | 17 | 16 | 28 | 28 | 28 | 133 |
| same_geometry/3 | diagonal | 48 | 48 | 0 | 0 | 48 | 48 | 131 |
| same_geometry/3 | interior-alias | 46 | 53 | 60 | 60 | 60 | 60 | 60 |
| same_geometry/3 | sum-direction | 47 | 47 | 0 | 0 | 47 | 47 | 125 |
| same_geometry/3 | rational | 48 | 56 | 60 | 60 | 60 | 60 | 60 |
| same_geometry/3 | boundary-alias | 48 | 54 | 60 | 0 | 60 | 60 | 180 |
| same_geometry/3 | inside-control | 0 | 0 | 0 | 0 | 0 | 0 | 180 |
| swapped/1 | axis | 25 | 33 | 0 | 0 | 33 | 33 | 60 |
| swapped/1 | high-degree | 16 | 9 | 0 | 0 | 9 | 16 | 60 |
| swapped/1 | capped-exact | 0 | 0 | 0 | 0 | 0 | 0 | 60 |
| swapped/1 | weak-contrast | 10 | 9 | 0 | 0 | 9 | 10 | 60 |
| swapped/1 | diagonal | 15 | 7 | 0 | 0 | 7 | 15 | 60 |
| swapped/1 | interior-alias | 19 | 25 | 60 | 60 | 25 | 60 | 60 |
| swapped/1 | sum-direction | 20 | 12 | 0 | 0 | 12 | 20 | 60 |
| swapped/1 | rational | 23 | 29 | 0 | 0 | 29 | 29 | 60 |
| swapped/1 | boundary-alias | 23 | 10 | 0 | 0 | 10 | 23 | 60 |
| swapped/1 | inside-control | 0 | 0 | 0 | 0 | 0 | 0 | 60 |
| swapped/2 | axis | 40 | 46 | 0 | 0 | 46 | 46 | 87 |
| swapped/2 | high-degree | 37 | 31 | 0 | 0 | 31 | 37 | 111 |
| swapped/2 | capped-exact | 0 | 0 | 0 | 0 | 0 | 0 | 120 |
| swapped/2 | weak-contrast | 15 | 17 | 0 | 0 | 17 | 17 | 111 |
| swapped/2 | diagonal | 34 | 33 | 0 | 0 | 33 | 34 | 113 |
| swapped/2 | interior-alias | 34 | 49 | 60 | 60 | 49 | 60 | 95 |
| swapped/2 | sum-direction | 35 | 33 | 0 | 0 | 33 | 35 | 108 |
| swapped/2 | rational | 37 | 49 | 0 | 0 | 49 | 49 | 91 |
| swapped/2 | boundary-alias | 36 | 48 | 0 | 0 | 48 | 48 | 110 |
| swapped/2 | inside-control | 0 | 0 | 0 | 0 | 0 | 0 | 120 |
| swapped/3 | axis | 47 | 51 | 60 | 0 | 51 | 60 | 101 |
| swapped/3 | high-degree | 49 | 47 | 0 | 0 | 47 | 49 | 140 |
| swapped/3 | capped-exact | 0 | 0 | 0 | 0 | 0 | 0 | 180 |
| swapped/3 | weak-contrast | 16 | 17 | 16 | 0 | 17 | 17 | 154 |
| swapped/3 | diagonal | 48 | 48 | 0 | 0 | 48 | 48 | 140 |
| swapped/3 | interior-alias | 46 | 53 | 60 | 60 | 53 | 60 | 106 |
| swapped/3 | sum-direction | 47 | 47 | 0 | 0 | 47 | 47 | 135 |
| swapped/3 | rational | 48 | 56 | 60 | 0 | 56 | 60 | 102 |
| swapped/3 | boundary-alias | 48 | 54 | 60 | 25 | 54 | 60 | 122 |
| swapped/3 | inside-control | 0 | 0 | 0 | 0 | 0 | 0 | 180 |

## Four-outcome acceptance policy
The implementation recomputes finite candidate compatibility under declared error bound. A complete finite search is explicitly scoped to the supplied dictionary, not an assertion that the dictionary contains physical truth. An explicit nonzero polynomial perturbation verified on the entire menu supplies an ambiguity witness; a pair of feasible distinct laws witnesses ambiguity on acquired data only. Exact rank certifies injectivity of the noiseless evaluation map within the declared polynomial class, not uniqueness of continuous parameters in noisy data. A nonzero or uncertified kernel without a verified witness, unsupported coordinates or incomplete search without a witness is unresolved. Empty complete finite compatibility is rejection of the joint assumptions. A singleton finite law plus zero exact audit kernel gives conditional identification only, and still declares adequacy outside the assumptions unresolved.

At three reads, using full original 1,539-entry finite dictionary and degree-three audit:

| Geometry | Conditional identification | Certified ambiguity | Unresolved | Rejection | Outside-truth conditional singleton | Inside false rejection | Invalid kernel witnesses |
|---|---:|---:|---:|---:|---:|---:|---:|
| same_geometry | 117 | 60 | 0 | 423 | 57 | 0 | 0 |
| swapped | 167 | 60 | 0 | 373 | 107 | 0 | 0 |

All 60 capped aliases in each geometry receive verified witnesses; all 60 inside controls in each retain conditional identification. Remaining 57 and 107 outside-truth conditional identifications demonstrate that zero kernel does not establish that the true law is represented or that the data separate noisy alternatives. A conditional singleton is not an unconditional correctness claim; do not hide the wrong-equation count behind that distinction. There are seven explicit status controls: kernel witness, finite pair, empty complete and incomplete search, injected sampling failure, full-rank complete and incomplete finite search. All pass. The rejection scope and witness scope are explicit. Noise-fit feasibility uses the existing floating-point tolerance, whereas the polynomial evaluation certificate is exact on supported lattice coordinates.

## Paired noise-bound stress
Reuse 60 inside-control truths and scale all actual noise deviations, leaving the assumed error bound unchanged. Acquisition may stop immediately when history rejects the dictionary. No statistical calibration claim.

| Actual error scale | Inside truths | Initial empty | False structural rejections | Conditional identification | Validation reads |
|---:|---:|---:|---:|---:|---:|
| 1 | 60 | 0 | 0 | 60 | 180 |
| 1.25 | 60 | 38 | 47 | 13 | 58 |
| 2 | 60 | 60 | 60 | 0 | 0 |

Wrong noise assumptions produce rejection signals even for correct equations. Rejection must be described as incompatibility with the joint structural, instrument and noise assumptions, not proof of a wrong equation. No repeated-hypothesis statistical error control is provided by this bounded-set test.

## Reproduce and limitations
Run node discovery/m31-routing-evaluation.js; [evidence](m31-routing-evaluation-result.json). Source freeze is verified by commit order. All truth custody is internal. Existing frozen archives and Paper 1 are untouched. Next test transformation-invariant routing on genuinely novel geometry, independently controlled truth, and calibrated noise/multiplicity-aware adequacy decisions. Independent external reproduction remains open.


[Symmetry-orbit follow-up](M31-INVARIANT-EVALUATION.md) repairs exact-axis-swap lookup failures by transporting the policy frame; tests reflection, rotation and out-of-orbit scaling on a fresh seed. Includes finite enumeration and noise sensitivity controls. Original routing evidence is preserved.
