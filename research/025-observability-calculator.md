# HOLOS observability calculator — consolidation 001

## Contract

For a finite allowed family of parameter assignments W and an interaction list M, let Phi_M(w) be the ordered vector of exact observable responses. Partition W by equality of Phi_M. A geometric property is identifiable on a cell if it is constant there. The generic calculator in [geometry/observability.js](../geometry/observability.js) takes an enumerated family with unique IDs, a list of interactions and a canonical **exact** observation signature function. It returns each cell, its signature, members and size. Refinement reports parent-to-child splits, cell-size histograms and largest cells. No rounding of real-valued responses is used to decide equality. The model adapter must justify its symbolic signature; the generic calculator does not prove arbitrary forward models equivalent.

Separate API: compatible(worlds, observations, predict) intersects bounded-error constraints. Overlap of possible measurement sets is generally not transitive (centers 0,1,2 with radius .6). It must not be substituted for exact equivalence. Inference from an observed value returns a compatible set, potentially overlapping sets returned by other values.

## The two-sided result on the existing family

No new world family is introduced. See [IDENTIFIABILITY 001](024-identifiability.md): eight labeled 1024-site blocks, each either a degree-four ring with nearest and next-nearest links or a square torus, joined only by the hub with weight g=1/8192 per site. All sizes, coupling, block addresses, and symmetric diffusion assumptions are known. There are 2^8=256 allowed assignments.

The block-constant subspace (including the hub coordinate) is invariant under L, and the restriction of L there is independent of every block type. Each block's zero-sum subspace is also invariant; on that subspace L is its intrinsic Laplacian plus gI. These subspaces are mutually orthogonal. Thus the full resolvent observed at hub-only ports is independent of the assignment. A local port can see its own zero-sum modes, but not those in any other block. Even cross-responses between measured ports cannot expose an unmeasured block under these assumptions.

**Observation locality (essential hypothesis).** For a known address set J, the entire observation map factors as Phi_M(theta)=F_M(theta restricted to J). For the certified collocated interactions it also distinguishes every assignment on J. The factorization follows here from the invariant orthogonal subspaces above, not from enumeration. An unaddressed block must be absent from the dependence of *every* measured response; a mixed drive/readout or altered coupling that excites its modes can invalidate the argument. The formula below is not a general bound for nonlocal interactions, unknown site membership, or mixed observation maps. Unknown labels alone do not change the physical coupling, but make the map from experimental addresses to the original parameter coordinates uncertain.

To prove that the available local interaction really splits the two types, we compute exact rational inequalities for the resolvent difference at s=1/10 and 3/10. Let d=4+g+s. The diagonal resolvent of a degree-four block has expansion sum_{k>=0} (A^k)_{hh}/d^(k+1). The analytic convergence input is explicit: for the two 4-regular adjacency matrices H, ||H||_infinity=4 and H*1=4*1. Hence rho(H/d)=||H/d||_infinity=4/d<1 because g+s>0. This is a maximum absolute row-sum bound with equality certified by the constant eigenvector; no numerical eigenvalue estimate or spectral gap is needed. The verifier checks the exact rational numerator is smaller than the denominator, rejects nonpositive rational shifts, and displays the decay rate. The hub coupling here is exactly g=1/8192, approximately 0.0001220703125 (not zero). At s=1/10 the ratio is 327680/335882 (approximately .975580710); at s=3/10 it is 327680/352266 (approximately .930206151). Closed-walk counts are nonnegative integers <=4^k. Compute the terms through order 640 by BigInt integer recurrences and enclose the discarded tail by (4/d)^641/(d-4). Common block-constant terms cancel in the difference. The verifier checks the sign only after subtracting the tail: s times (finite-sum difference minus the common tail upper bound) must be strictly positive. Each of the two omitted tails lies between zero and that upper bound, so their difference is bounded by that same bound. A positive finite sum alone is insufficient. The updated certificate exposes this integer comparison explicitly. Integer arithmetic gives the following outward bounds on the normalized ring-minus-torus response sG_hh:

| s | Certified difference |
|---:|---:|
| .1 | [.033416, .033417] |
| .3 | [.036437, .036438] |

This is a proof of separation for these two interactions, not a claim that all positive s necessarily separate them. The certificate is recomputable without numerical eigensolvers. The output decimals are outward rational bounds at six decimal places.

**Proposition.** For a set of k distinct hidden block addresses, each measured at either of the certified s values, the exact partition has 2^k cells of size 2^(8-k). Hub measurements do not refine it. Repeated measurements at an already identified block do not refine it. Proof: the observation signature is precisely the restriction of the binary assignment to the observed blocks, by invariance and the strict separation above. All assignments of the remaining 8-k bits are allowed. Every cell contains exactly 9-k possible counts of torus blocks. In particular one hidden port is necessary and sufficient for a nontrivial split; eight distinct hidden block ports are necessary and sufficient for unique assignment, or unique total torus count for every allowed world. Necessity follows by flipping any unobserved block while preserving the observations. This is a minimality statement about the specified access and finite family, not about arbitrary graphs or interventions. The exact lower bound for full identification also holds for adaptive policies in this restricted access regime: any path with fewer than eight distinct blocks leaves at least one free bit.

The formula is a consequence of the stated factorization and separation hypotheses. The calculator exhaustively checked all 256 subsets of block addresses as a regression/sanity check, not as the mathematical derivation. The full [partition archive](results/observability-001.json) includes membership and parent splits at every prefix.

| Hidden blocks measured | Cells | Worlds per cell | Possible torus counts per cell |
|---:|---:|---:|---:|
| 0 | 1 | 256 | 9 |
| 1 | 2 | 128 | 8 |
| 2 | 4 | 64 | 7 |
| 3 | 8 | 32 | 6 |
| 4 | 16 | 16 | 5 |
| 5 | 32 | 8 | 4 |
| 6 | 64 | 4 | 3 |
| 7 | 128 | 2 | 2 |
| 8 | 256 | 1 | 1 |

The old fixed and separation-aware schedules probe blocks 0,1,2,3 at s=.1 and .3 respectively. They produce exactly the same partitions. Four readings split eight parent cells into sixteen cells at the last refinement, each cell distinguished by its four observed bits. The unobserved bits remain free. Global intrinsic dimension is the heat-trace-weighted expression d(k) in the previous report; the set of remaining torus counts determines the set of allowed dimension values. No geometric reconstruction beyond the assumptions is implied.

## Bounded-error refinement replay

The [replay](../geometry/refinement.js) uses the archived templates, original seeds, four error levels and both distinct-port schedules from IDENTIFIABILITY 001. Every one of the 8 x 256 x 4 compatible-set checks retains the true assignment, and all archived interval widths and mean resolved counts reproduce within 1e-12. These are the same cases, not new independent trials. Random-with-replacement policy is not replayed here.

At the two lower errors, 2e is below both certified response differences, so the exact partitions can be resolved even under bounded adversarial measurement error (with the original numerical slack). At the higher errors the two response intervals overlap; a midpoint reading at every measured block can preserve all 256 assignments. No worst-case separation is guaranteed. For the original seeded noisy readings, final compatible-world counts at e=.02732785 are:

| Remaining worlds | Separation-aware | Fixed |
|---:|---:|---:|
| 16 | 56 | 44 |
| 32 | 91 | 84 |
| 64 | 73 | 76 |
| 128 | 31 | 42 |
| 256 | 5 | 10 |

Counts are numbers of the 256 original worlds yielding each compatible-set size. At e=.07287427, 86 separation-aware and 93 fixed runs leave all 256. This is a noise-robustness difference, not adaptive advantage. [Full replay record](results/observability-refinement-001.json).

## Existing joint spectral bound certificate

Reexamine all eight cases in [IDENTIFIABILITY 002](results/identifiability-002.json), without choosing new worlds. Relative reductions in interval width: 11.1023%, 12.3039%, 18.8944%, 25.7226%, 41.3086%, 60.5469%, 74.5749%, 14.7970%. Minimum 11.1023%, median 22.3085%, maximum 74.5749%, arithmetic mean 32.4063%. All eight original endpoints were retained without widening.

The independent arithmetic verifier [certify_joint.py](../experiments/certify_joint.py) generates endpoint dual multipliers from the existing LP and verifies them without trusting the floating-point solver. Under an unknown nonnegative unit-mass measure on [0,12], known bounded measurement errors, and the recorded global resolvent inputs, barycentric grid projection preserves mass and enlarges the measurement intervals by explicit interpolation slack. For a candidate objective c = Q-rP or rP-Q, a dual vector u<=0 and scalar v give the bound b^T u+v+min(0,min_j(c_j-(B^T u)_j-v)). Subtract the objective interpolation slack. Nonnegativity proves the corresponding endpoint because P>0. The checker uses exact rational conversion of binary64 data, fixed-scale integer arithmetic with outward rounding, alternating Taylor enclosures of exp(-x/256) followed by eight squarings, and analytical curvature bounds for each interval. No floating-point optimizer assertion is used in verification. The two zero lower endpoints follow directly from spectral nonnegativity; the other 14 endpoints have positive verified margins. A deliberately tightened invalid endpoint was rejected. This is a bound certificate, not a proof of optimality, feasibility of an arbitrary supplied measurement bank, or physical accuracy. The data are global spectral readings, not arbitrary local ports.

The full witness bank generated in the execution environment has SHA-256 c642bee31889987d87c470e0b00d5d2a7341f413d06b316f261b1d783c223efb. The local JSON contains exact binary64 grid/frequency/readout values and LP multipliers for independent checking. The verifier and generator are committed; the full original witness JSON is supplied as a separate downloadable artifact, not a GitHub file. [Verification summary](results/observability-certificates-001.json).

## Run

```sh
node geometry/observability.js
node geometry/refinement.js
node --test tests/observability.test.js
python experiments/certify_joint.py research/results/identifiability-002.json > joint_certificates.json
python experiments/certify_joint.py --verify joint_certificates.json
```

Generation uses NumPy/SciPy. Verification uses Python standard-library arithmetic only; run normally, not with -O. JS function bodies and assertions executed in the evaluation environment in the initial consolidation. Follow-up: actual Node v22.16.0 test runner passed 4/4 on a local copy of all three JS modules/tests verified against their Git blob hashes, with the consumed fields of the archived inputs copied and checked by a matching FNV-1a transfer checksum. Direct GitHub checkout was blocked by DNS, so this was a targeted test, not a full repository checkout or CI run. See [test evidence](results/observability-node-001.json). The Python certificate generation and verification ran locally. No new world-building, unknown membership, or adaptive branching experiment is claimed; those are subsequent research tasks.

## Before extending unknown membership

Decision: treat membership as a **nuisance for the primary geometric target**, the total torus count and its implied intrinsic heat-trace dimension. Report membership recovery separately, not as an implicit requirement for the primary task.

Distinguish two versions of unknown membership. A permutation of eight whole-block labels leaves the physical graph family and accessible address-local responses unchanged up to relabeling. It is a useful control, not yet a model of unknown site-to-block membership. Actual unknown membership means a partition pi of the accessible physical sites into equal-sized regions; it needs an explicitly specified forward map, including which edges and internal site orderings are allowed, and which physical ports can be addressed. Start with a small, exactly enumerable site family before scaling; quotient label symmetries or define a physical reason to distinguish labels. No numerical degradation is asserted until that family is specified.

For joint recovery, define the exact partition on pairs (theta, pi) by equality of Phi_M(theta, pi). If reporting entropy, state a prior on physically distinct worlds; uniform labeled pairs may overweight redundant descriptions. A count of cells alone is not a probability model.

For nuisance treatment, the primary result for an observation y is the projection of its joint compatible set: {q(theta,pi): exists an allowed pair with Phi_M(theta,pi)=y}, or its bounded-error analogue. Report cardinality and range of the target q, and whether it is constant. The possible-observation sets Y(theta) for distinct assignments can overlap without being equal. Their overlap is not transitive, so it must not be passed to the equivalence partition calculator. Equality of Y(theta) does define an equivalence relation, but it is not the same as consistency with a particular y. Marginalization over permutations, if used to compute posterior probabilities or information gain, requires a declared distribution on them and on the noise; no prior is silently assumed.

Use worst-case target ambiguity (and spectral-dimension interval width) as the first experiment-selection objectives; evaluate joint partition sizes separately and expected entropy only for a declared prior. Compare a fixed schedule against a branching policy using the same candidate interactions and budget. No adaptive advantage or membership result is claimed in this consolidation.

## What remains

Unknown-mechanism challenge is blocked on the missing exact patch and challenge kit and independent workspace. No independent score generated, no frozen theory files modified. Do not tune THEORY on the rehearsal. The user's reported 10/24 V1 and V2 result is not a reproduced or independent result.

## Membership pilot follow-up

See [MEMBERSHIP 001](026-membership.md) for the two-block exact enumeration with distinct label and physical-membership domains. The eight-block theorem has not been extended to that family.
