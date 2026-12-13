# Experiment 005 — Geometry as a computational resource

## Question

Can local nonlinear interactions in an artificial geometry perform a mathematical transformation before the signal reaches a digital readout? Specifically, can boundary observations approximate the product of two independent analog inputs using only an affine decoder?

Run `node experiments/geometry_product.js`. No dependencies.

## Protocol

29 nodes, 63 edges, radius-two triangular hyperbolic tiling {3,7}. Matched rewired control preserves the entire degree sequence and node identities, not source-to-source or source-to-sensor distances. Five seeds (351–355), each selecting eight of 21 outer-ring sensors and one of seven center neighbors as the second input port. The first port is the center. Both inputs independently uniform on [-1,1]. Each seed uses 160 training and 240 separate test input pairs, shared across methods.

Normalized dynamics: dx_i/dt = sum_j(x_j-x_i) - x_i - beta*x_i^3 + 0.6 + s_i, with zero initial state, constant drives at two nodes, Euler step 0.05, 80 steps. Read eight sensors at steps 10, 30, and 80; 24 measurements. Compare beta=0 and beta=2. Train a standardized affine ridge decoder (regularization 0.01) on boundary measurements alone. Target is a*b, not included as an input feature. At each noise level independently train on noisy training measurements and test on noisy held-out measurements; noise is independent Gaussian at absolute standard deviations 0, 0.0001, 0.001 in normalized state units. Shared noise draws within each seed across methods. Direct digital multiplication is the exact reference, not a method that uses the boundary observations.

## Results

Mean of per-seed test R² (1 is exact; 0 is the test-mean predictor; negative is worse).

| Model | No noise | SD 0.0001 | SD 0.001 |
|---|---:|---:|---:|
| Hyperbolic linear | -0.0127 | -0.0810 | -0.2100 |
| Rewired linear | -0.0127 | -0.0881 | -0.2135 |
| Hyperbolic nonlinear | 0.7739 | 0.4578 | -0.0911 |
| Rewired nonlinear | 0.5553 | 0.2983 | -0.1566 |
| Direct digital multiplication (inputs available) | 1 | 1 | 1 |

1200 held-out input pairs per method and noise level. The nonlinear hyperbolic topology outperformed the nonlinear rewired control in four of five seeds at zero noise and SD 0.0001. Average nonlinear interaction contrast (maximum absolute value across 24 observations, then averaged over seeds) is 0.001375 for hyperbolic and 0.0008965 for rewired, computed as F(1,1)-F(1,0)-F(0,1)+F(0,0). Linear superposition residuals were below 1e-12 in every case.

This is evidence that the simulated biased cubic interaction produces measurable non-additive features and that the choice of graph influences their usefulness. It is not an efficient multiplier, evidence of a fundamental curvature advantage, or a new physical force. Direct multiplication is exact and vastly simpler as an algorithm when input values are accessible. At the largest noise level both nonlinear architectures have negative average R². Five seeds, one network size, selected architecture, source-distance differences, no time-step convergence or calibrated physical measurements make the geometry-specific result exploratory. The 24-readout feature cost and uniform bias have not been included in energy or latency comparisons. The current LC netlist does not implement this model.

## Research program

1. Separate graph topology, metric embedding, nonlinear dynamics and input/readout design with factorial controls.
2. Add multiple independent degree-matched graphs, structured flat/hierarchical controls and distance-aware port matching; vary network size and sensor budgets.
3. Verify time-step convergence, nonlinear stability, component mismatch and signal-to-noise ratio. Predefine an independent confirmatory protocol and paired uncertainty analysis.
4. Investigate more useful multiport nonlinear primitives (correlation, polynomial feature maps, constrained optimization, source separation), comparing direct algorithms and complete input/readout costs.
5. Build a circuit only after a useful target survives those comparisons; measure its energy, accuracy, latency and calibration overhead end to end.

## Literature context

- Lenggenhager et al., Simulating hyperbolic space on a circuit board (2022), https://doi.org/10.1038/s41467-022-32042-4 — experimental geometry-dependent spectral ordering and wave propagation.
- Dey et al., Simulating Holographic Conformal Field Theories on Hyperbolic Lattices (2024), https://doi.org/10.1103/PhysRevLett.133.061603 — nonlinear holographic toy model, not this multiplication experiment.
- Dörfler and Bullo, Kron Reduction of Graphs With Applications to Electrical Networks, https://ieeexplore.ieee.org/document/6316101 — exact boundary reduction for linear networks; not arbitrary interior reconstruction.

Geometry is an engineering design variable implemented by physical interactions, not an independent source of energy or a new force.
