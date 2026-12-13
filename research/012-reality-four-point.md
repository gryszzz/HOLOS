# REALITY 005 — Observable four-point geometry

The six foundational questions in HOLOS REALITY are emergent distance, curvature, dimension, hidden physical laws, holographic relationships and novel predictions. This experiment advances distance to a geometric observable, not continuum curvature.

## Method

Reuse the conditional distance feasibility method from [REALITY 003–004](011-reality-metric.md). Generate 80 fresh test worlds (seed 1901, 20 per family), with 29 nodes, 63 edges, eight observable nodes and the same positive diffusion weight/noise assumptions. The original development seed 1601 and slope comparison remain in the executable, but the new geometry procedure uses fixed feasibility bounds and does not fit to test answers.

For each world, convert feasible pair-distance sets into lower/upper intervals. Tighten upper bounds using shortest paths through observable nodes, and lower bounds using reverse triangle inequalities. These constraints are necessary, not sufficient for a globally realizable metric. For each of the 70 distinct four-point subsets, form three sums of opposing pair distances and sort them in descending order. The four-point deviation is half the difference between the two largest sums. Monotonicity of order statistics gives a conservative lower bound max(0,(largest lower sum - second-largest upper sum)/2) and upper bound (largest upper sum - second-largest lower sum)/2. Maximum over the 70 quadruples gives an interval for the observed eight-point submetric's Gromov delta. It is not the full graph delta.

Gromov hyperbolicity measures metric tree-likeness; trees have zero delta, and finite graph diameter can confound it. This quantity is not a measurement of the sign or magnitude of continuum sectional curvature. See https://journals.sagepub.com/doi/10.1177/1748301816665519 and https://link.springer.com/article/10.1007/s00010-024-01076-y.

## Results

| Normalized noise SD | Exact quadruple deviations / 5600 | Exact observed-submetric delta / 80 worlds |
|---:|---:|---:|
| 0 | 4833 (86.30%) | 71 (88.75%) |
| 1e-6 | 732 (13.07%) | 5 (6.25%) |
| 1e-4 | 32 (0.57%) | 0 |
| 1e-3 | 30 (0.54%) | 0 |

No true quadruple deviation fell outside its computed interval in these simulations. This is conditional on the diffusion model, known rate/weight bounds and error intervals; floating-point interval calculations are not formal certified arithmetic. At clean observations, exact observed-submetric delta was recovered in 20/20 hyperbolic, 20/20 rewired, 14/20 ring and 17/20 planar-mesh worlds. At low nonzero noise these rates were 0/20, 4/20, 0/20 and 1/20. Quadruples share observations and are not independent experiments. The maximum internal solver discrepancy was 2.78e-13. No unique topology reconstruction, continuum curvature inference or physical experiment established.

Run `node experiments/reality_four_point.js`. [Full results](results/reality-005.json).

## Next research

Design observation timing and repetition under a fixed measurement budget to improve distance and geometry uncertainty. Test metric embedding ambiguity explicitly, compare multiple graph sizes and boundary selections, then investigate local curvature and scale-dependent spectral dimension separately. Reproduce published hyperbolic-circuit measurements and nonlinear holographic correlators before claiming new physics. 
