# REALITY 009 — Intervention hierarchy and hidden geometry

## Claim, scope and prior art

REALITY 008's quadratic visibility relation is a model-specific consequence of Sherman–Morrison, not a new universal law. In the same observation model, a local intervention may be entirely ineffective if its diagonal Green function is shared. We test a stronger known counterexample: rook and Shrikhande strongly regular graphs (16,6,2,2), nonisomorphic and cospectral. See https://link.springer.com/article/10.1007/s10107-023-01989-7 and https://arxiv.org/abs/1606.01496 (which also contrasts their discrete curvature functions). Related observability theory: https://doi.org/10.1103/PhysRevE.88.042805. Graph inverse boundary uniqueness under additional conditions: https://doi.org/10.4171/JST/455. This limited literature check does not establish novelty of the intervention procedure.

## Model and analytic result

Each hidden graph has 16 vertices and adjacency A. Add two observable vertices connected to one another and every hidden vertex, all unit weights. Full graph has 18 nodes and 81 edges. For real Laplace s>0, G=(sI+L)^(-1); normalized diffusion. Both hidden adjacencies satisfy A²=4I+2J exactly, where J is all ones. The hidden block of G is of form alpha I + beta A + gamma J; common coefficients depend on s, with beta=1/((s+8)^2-4)>0. This follows by inverting on the subspace perpendicular to the all-ones vector (A²=4I there), and treating the common uniform mode separately. All diagonal entries a and observed-to-hidden entries v are shared, as are the observable blocks.

A single hidden damping intervention is thus exactly indistinguishable for all strengths and s. For a subset T of hidden sites with equal damping e, Woodbury gives the observed self-transfer f_T = G_00 - e v² 1^T (I+e G_TT)^(-1) 1. The response depends on the induced adjacency on T, up to permutation. At size 1, 2 and 3 the distributions of induced subgraph types are identical between the two known graphs: 16 singleton, 48 edge/72 nonedge pairs, and 96/288/144/32 triples with respectively 0/1/2/3 edges. These counts imply exact equality of the anonymous uniform-subset response distributions for all strengths and real s, not only at one sampled setting. They do NOT imply equality of labelled sequences of subset tests. At four sites the rook graph has eight K4 cliques, Shrikhande none. Response distributions differ at the tested setting.

With **addressable labelled sites**, two-site experiments already suffice for this restricted model. Write b=G_ij for a pair, D=G_00-f_{ij}. Then D=2 e v²/(1+e(a+b)), so b=2v²/D-1/e-a. Since beta>0, adjacent pairs have strictly greater b than nonadjacent pairs. Thus known calibration and noise-free full labelled pair observations reconstruct all adjacency entries of these two families. This is not an arbitrary unknown graph reconstruction theorem and uses substantial new internal actuator access.

## Executed checks

Run node experiments/reality_intervention_hierarchy.js. Exact adjacency identity checked. Five real s values (.1,.3,1,3,10), five damping strengths (.001,.01,.1,1,3). Maximum direct inverse versus Woodbury error 4.45e-15. Maximum baseline, diagonal and cross differences <=1.78e-15. Enumerate all 16,120,560,1820 subsets of sizes 1–4 in each model at s=e=1; maximum sorted response differences 2.78e-17,1.39e-17,2.78e-17,4.265e-5 respectively. Adjacent pair self-transfer .10071219598687906; nonadjacent .1006631220503017. Difference 4.9074e-5.

Independent implementation using SciPy positive-definite direct solves, run locally on all 120 labelled pairs in both graphs (s=e=1). Reconstructed G_ij maximum error 2.75e-14 (rook), 2.67e-14 (Shrikhande). Counts 8 and 0 K4, respectively. Same pair responses to roundoff. Run python experiments/verify_reality_009.py (NumPy/SciPy). This is a separate numerical implementation, not independent external replication.

## Calibration stress

Known templates, a shared unknown gain uniformly in [.98,1.02] per trial, additive independent Gaussian noise on pair and single-site calibration observations. Single-site response estimates gain through the exact rank-one formula. One trial per pair per graph (240), seed 5401 reused across conditions. Calibration repetition counts 1/4/16 model the mean of independent Gaussian samples directly by SD/sqrt(reps); they have additional acquisition cost. Test is not held-out across graph families; no unknown circuit weights, calibration drift or correlated noise.

| Noise SD | No calibration | 1 calibration | 4 calibrations | 16 calibrations |
|---:|---:|---:|---:|---:|
| 1e-7 | 166/240 | 240/240 | 240/240 | 240/240 |
| 1e-6 | 163/240 | 240/240 | 240/240 | 240/240 |
| 1e-5 | 163/240 | 209/240 | 231/240 | 237/240 |
| 1e-4 | 153/240 | 137/240 | 153/240 | 158/240 |

An initial code version mislabeled one rook nonedge reference; corrected to a pair nonadjacent in both graphs, and added label assertions. Git history preserves the flawed version; only corrected results are valid. Full data: [reality-009.json](results/reality-009.json).

## Research frontier

The distinction between anonymous ensemble measurements and addressable interventions is central. Additional intervention strength alone cannot resolve the one-site equivalence, and even higher-order anonymous responses need not uniquely identify arbitrary geometry. Next: general nonuniform graph families and noise-aware experiment design, uncertainty on unknown gain/weights, intervention order versus identifiability, independent experimental RC realization. In parallel, implement spectral dimension under partial access and replicate published curved-circuit measurements and nonlinear boundary correlations. No new universal physics law, new spacetime dimension or physical experiment is claimed.
