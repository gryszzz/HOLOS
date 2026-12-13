# REALITY 003–004 — Reconstructing observable distance from hidden dynamics

## Scientific question

Can an observer infer an operational distance without access to the underlying graph? This is a classical finite-graph experiment. It does not infer continuum curvature, physical spacetime dimension or quantum gravity. Short-time graph heat-kernel asymptotics are already known (Steinerberger, https://arxiv.org/abs/1801.02183; Keller et al., https://arxiv.org/abs/1509.01993). Graph inverse problems have uniqueness results under additional assumptions (https://doi.org/10.1137/21M1439936). Our contribution here is a reproducible finite-sample comparison and an explicit feasibility/abstention procedure, not a novelty claim.

## Model and derivation

Let L be the weighted undirected graph Laplacian, H(t)=exp(-tL), and d(i,j) the minimum number of edges connecting two distinct vertices. Taylor expansion gives H_ij(t)=a_d t^d + O(t^(d+1)), where a_d is the sum of products of positive edge weights along shortest paths divided by d!. Lower-order terms vanish because no walk with fewer than d steps connects i and j. Therefore log2(H_ij(2t)/H_ij(t)) approaches d. For positive t near zero the slope s(t)=d+c*t+O(t^2); 2s(t)-s(2t) cancels the leading finite-time bias. Noise amplification and late-time mixing limit this estimator.

The second experiment uses a conservative feasibility test. For q>=max weighted degree, P=I-L/q is nonnegative and row stochastic. Uniformization gives H(t)=exp(-qt)*sum_{k>=0}(qt)^k P^k/k!. If every edge weight is >=wmin then

- Lower bound: exp(-qt)*(wmin*t)^d/d! (one shortest path).
- Upper bound: Poisson(qt) probability of at least d events (each P^k_ij<=1).
- For t2>t1>0, H_ij(t2)>=exp(-q*(t2-t1))*(t2/t1)^d*H_ij(t1), since all terms are nonnegative and powers below d vanish.

Intersect these necessary conditions with observation intervals y +/- 6 sigma (plus numerical slack) for each candidate d=1,...,28. Emit a single distance only if precisely one candidate survives; otherwise report the set. This is conditional on the stated model, known weight and exit-rate bounds, correct timing and the measurement error intervals. For ideal Gaussian marginal errors, a union bound gives probability at most 7*2*Phi(-6) ~1.38e-8 of any interval miss for a seven-sample pair, ignoring numerical error. The implementation uses ordinary floating-point arithmetic, not interval arithmetic; this is a mathematical feasibility procedure with numerical safeguards, not a formally machine-certified proof. No guarantee under unknown or misspecified physics.

## Protocol

29 vertices and 63 undirected edges: radius-two hyperbolic triangular graph, connected degree-matched rewired graph, ring with chords, planar mesh with added diagonals. Only rewired vs hyperbolic is degree matched. Eight sampled observable vertex labels (8–28); these are not physical boundary vertices in all families. Every world has global diffusivity uniform in [.7,1.3] and per-edge factor uniform in [.8,1.2]. Therefore wmin=.56 and q=10.92 for maximum degree 7. Inputs are unit impulses; observations are seven normalized responses per pair at times .01,.02,.04,.08,.16,.32,.64. Unknown graph/weights are not passed to estimators. Ground truth is BFS distance. Independent Gaussian additive noise with known SD 0, 1e-6, 1e-4, 1e-3; same draws reused across noise levels.

REALITY 003: 40 development worlds seed 1401 and 80 test worlds seed 1501, balanced four families. 28 pairs per world, 2,240 test pairs per noise level. Select slope/extrapolation SNR, rounding and curvature thresholds on development only, require >=95% accepted accuracy and >=20 accepted pairs, maximize coverage. Test gate proposed in code: >=95% accepted accuracy and >=50% coverage. REALITY 004 repeats with fresh seeds 1601/1701 and adds untuned feasibility method. Cases are clustered within worlds; do not treat 2,240 as independent experimental graphs.

Forward simulator uses nonnegative uniformization with converged series; checks mass conservation and reciprocity. Independently implemented fixed-step RK4 (dt=.0005) cross-checks one drive across every vertex and time for the first world of each family in both development and test. Maximum absolute discrepancy across experiments 7.81e-13; maximum reciprocal discrepancy 5.56e-17. This is internal numerical cross-validation, not external replication.

## Results

| SD | 003 extrapolated accuracy / coverage | 004 extrapolated accuracy / coverage | 004 feasible singleton accuracy / coverage |
|---:|---:|---:|---:|
| 0 | 100% / 99.96% | 100% / 100% | 100% / 97.23% |
| 1e-6 | 94.15% / 88.57% | 94.61% / 88.66% | 100% / 51.83% |
| 1e-4 | 95.32% / 46.70% | 97.22% / 43.39% | 100% / 16.79% |
| 1e-3 | 98.78% / 14.64% | 94.52% / 15.49% | 100% / 13.35% |

Feasibility output counts at these four SDs: 2178, 1161, 376, 299 singleton results, all correct; no true distance excluded in 2,240 pairs per level. The mean candidate-set sizes are 1.029, 2.926, 7.850, 14.359. The 004 feasible method meets the exploratory accuracy/coverage gate at SD 1e-6, unlike either extrapolation run. It uses additional known model bounds, so this is not a same-information performance comparison. At higher noise coverage is inadequate. Zero observed singleton errors does not mean zero future errors. No evidence of a unique hyperbolic advantage or recovered continuous metric.

[003 raw results](results/reality-003.json) · [004 raw results](results/reality-004.json).

## Reproduction and next gates

```sh
node experiments/reality_metric.js
node experiments/reality_metric_bounds.js
```

No packages needed. Next: validate using a separate matrix-exponential implementation, tighter interval arithmetic and noise calibration, then design observation times and repeated measurements under a fixed acquisition budget. Use known graph-isomorphic and observationally equivalent realizations as negative controls. Infer geometry families only under explicit model assumptions; test scaling and independent graph realizations before interpreting curvature. Reproduce published curved-circuit spectra and geodesic propagation using original data (https://doi.org/10.3929/ethz-b-000503548) and nonlinear correlators (https://doi.org/10.1103/PhysRevLett.133.061603). Neither publication is reproduced here. No physical experiment or novelty claim.
