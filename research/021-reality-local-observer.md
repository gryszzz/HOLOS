# REALITY 017 — Local observers versus global dimension

## Question
When can local diffusion-return measurements represent the global spectral dimension? In a vertex-transitive weighted graph, symmetry guarantees identical diagonal heat kernels. In a heterogeneous graph, local return probabilities are not generally equal to their spatial mean. See Fan Chung, *The heat kernel as the pagerank of a graph* and graph heat trace discussion at https://fanchung.ucsd.edu/trace.pdf; local versus average spectral dimension discussion https://www.nature.com/articles/s41598-018-32650-5. These distinctions are established mathematics.

## Model and protocol
Twenty connected 64-vertex undirected positive-weight graphs: one unit-weight cycle, one 8x8 unit torus, six randomized weighted paths, six randomized weighted 8x8 open grids, six mixed path/grid graphs with a weak connecting edge. Seeds are fixed in the script. Use combinatorial weighted Laplacian L, normalized heat trace P(t)=tr(exp(-tL))/64, and local return p_i(t)=(exp(-tL))_ii. Their scale-dependent dimensions are -2t times the derivative of the respective log. At T=4 measure nine ideal noiseless returns (T and T +/- .25,.5,1,2). Ground truth uses the derivative from L times the computed heat kernel, not a finite difference. Uniformization mass error <=1.34e-15; no independent solver or physical measurement.

The log-convex secant bounds from REALITY 016 apply to any local return or average of selected local returns; this does NOT make them bounds for the global trace. Local bounds cover their own local target at every tested vertex. Naively interpreting them globally excludes the global value at 934/1280 vertices. All exclusions occur on heterogeneous graphs (934/1152). At one weighted grid realization, local dimensions range .9191–2.6028, while the global dimension is 1.6303. The 8x8 torus has finite-size effects; its global dimension at T=4 is 1.5273, not 2.

Uniform sampling without replacement of k distinct addressable vertices (200 draws per graph and k) estimates the global return by the mean local return. Use the central log secant with h=.25 as a point estimate; average absolute errors below aggregate equally over 18 heterogeneous graphs. To account for sampling uncertainty, apply a two-sided Hoeffding bound (valid for sampling without replacement) with union bound over nine times and nominal 95% joint coverage, using return range [1/64,1]. Clamp bounds to that range and propagate through log-convex slopes. At k=64 no sampling uncertainty. This is conditional on uniform vertex access, known vertex count, exact returns, symmetric positive diffusion, and ordinary numerical slack; it is not a hardware guarantee. Source: Hoeffding 1963, https://doi.org/10.1080/01621459.1963.10500830.

| Ports k | Mean absolute point error | Naive global interval exclusions / 3600 | Conservative covered / 3600 | Mean conservative width |
|---:|---:|---:|---:|---:|
| 1 | .19306 | 2871 | 3600 | 16.6355 |
| 4 | .10623 | 2594 | 3600 | 16.5484 |
| 16 | .04945 | 1776 | 3600 | 14.5672 |
| 64 | .00194 | 0 | 3600 | .0872 |

The conservative sparse-port bounds are very wide; observed full coverage is not a useful global reconstruction. The point estimates improve with more sampled ports, but the repeated draws are not independent graph realizations. The study does not demonstrate an optimal port design. Uniform sampling requires addressable internal sites, not a fixed external boundary. The scalar reading count is 9k, excluding instrument/actuation cost. A fixed restricted boundary could be even less representative.

## Reproduction
Run node experiments/reality_local_observer.js. [Raw results](results/reality-017.json).

## Consequence and next test
Keep local dimension, sampled-subregion dimension and global dimension distinct in the inference API. Report access assumptions and an inconclusive result when sampling uncertainty cannot support a global claim. Next: tighter variance-sensitive sampling bounds, and constructive pairs with identical boundary signals but differing global properties; then verify against independent matrix exponentiation and a switchable low-voltage RC network. No novelty or physical spacetime claim.
