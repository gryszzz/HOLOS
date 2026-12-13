# MEMBERSHIP 001 — Unknown labels versus unknown physical membership

## Domain and forward map

Two blocks of nine hidden sites each, common hub coupling g=1/18 per site. A smaller instance of the original degree-four ring (nearest and next-nearest neighbors) versus square torus (3 x 3, periodic). This is not the earlier 1024-site graph. Within each physical block, ascending site IDs give its canonical cyclic or row-major ordering; no additional unknown orderings or edge weights. All sites 0..17 can be addressed. Observations are exact common hub response and normalized diagonal resolvent sG_hh at s=3/10. No cross-port or simultaneous drives are included. No measurement noise or physical hardware.

Let theta be a pair of binary types, q_N the number of torus blocks, q_d the intrinsic (uncoupled hidden induced graph) finite-time spectral dimension at t=1. Three domains:
- Known: fixed physical partition {0..8},{9..17}, four type assignments.
- Label-permutation control: pi in S_2 acts simultaneously on the block descriptions and associated types; the physical graph is unchanged under this action. Eight descriptions, four physical worlds. The same geometric target sets must result; do not interpret duplicate descriptions as new evidence or independent worlds.
- Physical membership: pi ranges over all unordered partitions of 18 labeled physical sites into two nine-site blocks. Canonical representative puts site 0 in block 0. Count = binomial(17,8)=24310. With four type assignments, 97240 physical worlds. Ring and torus are connected nonidentical graphs (different triangle counts), so canonical partition plus types gives a distinct labeled graph for each case. No arbitrary site orderings inside blocks are enumerated.

For each specified domain D, Q_M^q(y)={q(theta,pi): (theta,pi) in D and Phi_M(theta,pi)=y}. Exact cells are computed on D by equality of complete signatures; projection to targets is not an equivalence relation on types. Worst-case diameter R_q(M)=max_{w in D} diam Q_M^q(Phi_M(w)). In the deterministic case this equals max over all reachable observations because that is the image of D. If pi is held fixed for the adversary, the maximum need not equal the full-domain maximum; with noisy observations define an additional supremum over allowed errors/outputs for each world. No prior assumed.

## Certificate

The invariant block-constant and zero-sum subspaces from the previous theorem still apply to every fixed physical partition. Each block is vertex-transitive and degree four; diagonal response depends only on type of the block containing the addressed site. No type dependence at the hub. For s=.3 and g=1/18, d=4+g+s=196/45, rho(H/d)=180/196<1 by the same exact row-sum argument. A BigInt closed-walk series through order 128 certifies ring-minus-torus normalized response in [.002183329,.002211930], after subtracting the geometric remainder bound. Thus exact symbolic type signatures are justified. This certificate is for the new small graphs and chosen s, not the old 8192-site setup.

## Enumeration

Use existing generic partition calculator for all prefixes of site schedule 0,9,1,2,3,4,5,6,7,8,10,11,12,13,14,15,16,17 (plus common hub). Report both worst-case diameters over the actual worlds and all reachable signature/target sets for the first two local interactions. Full output includes histograms at every prefix.

After two sites:
| Observed type pair | Known/label q_N | Physical membership q_N | Physical cell size |
|---|---|---|---:|
| ring, ring | {0} | {0,1} | 35750 |
| ring, torus | {1} | {1} | 12870 |
| torus, ring | {1} | {1} | 12870 |
| torus, torus | {2} | {1,2} | 35750 |

At one addressed site, both domains give two possible torus counts per outcome, though physical compatible sets are much larger. The two-site schedule creates four cells in all domains; cell sizes and target projections differ. Unknown labels change no target diameter at any prefix. Under unknown membership, observing two unlike types identifies q_N=1; equal types do not guarantee that both regions were visited.

The exact diagonal observation model is type-only: a query reveals the type of the block containing that site, not membership or any further neighborhood structure. For two regions of known capacities n1 <= n2, with arbitrary physical membership and independently selectable binary types, the guaranteed number of distinct type-only site queries needed for the exact total torus count is n2+1 = (n1+n2)-min(n1,n2)+1. For any number of regions of known capacities, N-min_r(n_r)+1 is the worst-case threshold to force visiting every region. This gives a necessary lower bound for exact total count under type-only access and independently varying types, but does not generally establish sufficiency for more than two regions: the type-only transcript need not tell how many distinct same-type regions were visited. For two regions it is sufficient as explained below. For the present two-block case, an adversary answers ring to every query of any adaptive strategy. For k<=9 distinct queried sites, both worlds (ring,ring) and (ring,torus) remain consistent by placing all queried sites in one ring block and completing the partition. This invariant holds at every prefix, so no adaptive strategy guarantees the exact count in nine queries. Ten distinct sites must hit both regions, so observing only ring implies zero tori, only torus implies two, and both types implies one. The argument breaks if the observation exposes more than local type. The threshold is specific to exact total count, not coarse uncertainty targets: a single site already reduces worst-case count diameter to one in this two-block family. This is a target result, not joint membership recovery. At all 18 sites the mixed cases' physical partitions are recovered from their type map, but each homogeneous case still has a cell of 24310 physical partitions. There are 48622 cells (48620 mixed singletons and two homogeneous cells). Cross-port observations could change this; not tested.

## Separate target curves

Numerical intrinsic heat-trace dimension at t=1: q_N=0 -> 1.0867930022774637; q_N=1 -> 1.0867400347992082; q_N=2 -> 1.0866840178470978. The global target contrast, max_D q_d - min_D q_d, is approximately 0.00010898443 at t=1, versus contrast 2 for count. This near-degeneracy (and reversed ordering compared with large blocks at other times) is a finite-size/scale effect, separate from remaining uncertainty within a compatible set. The primary target is count; dimension at t=1 is a secondary numerical check. These are floating-point evaluations, not certified numerical spectral bounds; the exact count-based compatibility and zero-ambiguity claims do not depend on these approximations. The dimension here is a deterministic function of type count because all blocks of each type are isomorphic and the target excludes the hub. Because the three distinct dimension values are in one-to-one correspondence with the three counts here, their target partitions coincide, and both exact identification thresholds are ten. Neither target partition equals the fully observed partition (48622 cells): both have three cells, each a union of observation cells. In particular the 48620 mixed singleton cells all map to count one and the same dimension. Formally q is identifiable under M iff the observation partition refines the q-partition (every observation cell lies inside a single q-cell). Strict refinement demonstrates property identification without world identification. This does not imply dimension is generally independent of membership or topology.

| Local sites | Known/label count diameter | Physical count diameter | Known/label dimension diameter | Physical dimension diameter |
|---:|---:|---:|---:|---:|
| 0 | 2 | 2 | .000108984430365888 | .000108984430365888 |
| 1 | 1 | 1 | .000056016952110438 | .000056016952110438 |
| 2 | 0 | 1 | 0 | .000056016952110438 |
| 9 | 0 | 1 | 0 | .000056016952110438 |
| 10 | 0 | 0 | 0 | 0 |
| 18 | 0 | 0 | 0 | 0 |

For future cross-port work define a separate interaction class: e.g. one unit drive at a specified site and a read at a different specified site, measuring a single normalized resolvent component at a declared s. Same-block off-diagonal responses may depend on internal site ordering; cross-block terms are common under the current hub coupling. Compute whether one such scalar uniquely determines q over the entire physical-membership domain, not merely over three representative worlds. The theoretical lower bound is one nonconstant informative query; do not reuse the diagonal minimality bound or count several readings as one without stating acquisition cost. No cross-port experiment or result is claimed here.

The scope is unknown site-to-region assignment with **known sizes 9/9**, not arbitrary region sizes. In a separate abstract two-region binary type-only model with unknown positive capacities, a singleton unqueried region can remain hidden until all 18 sites are queried. Such a singleton is not a valid instance of the original degree-four graph construction. For three or more regions, the threshold N-min(n_i)+1 forces visiting every region but does not in general determine the number of regions of each type from type-only observations.

No entropy, no adaptive advantage claim, no global dimension extrapolation from this small finite graph. The current result isolates membership ambiguity with an exactly enumerable family; genuinely unknown topology within blocks and nonlocal access remain future research. The independent challenge is still unavailable; no frozen THEORY sources changed, no independent score or physical validation.

Run: node geometry/membership.js. [Full results](results/membership-001.json). The initial function-body evaluation was followed by an actual Node v22.16.0 test run: all five tests passed, including membership enumeration. The four local JS files match their repository blob hashes; the existing refinement input remains the previously checked projection of archived fields. See [test evidence](results/observability-node-002.json). Not a full checkout or CI execution.

## Follow-up: contrast and cross-port interactions

[MEMBERSHIP 002](027-membership-contrast-crossport.md) certifies the three dimension values at t=1, finds a scale-dependent target collapse between t=.999 and 1, and analyzes a separate exact off-diagonal scalar measurement class. The single-query impossibility and optimal fixed 12-query cross-only result do not replace the diagonal theorem. The original numerical curves are retained as historical evidence.
