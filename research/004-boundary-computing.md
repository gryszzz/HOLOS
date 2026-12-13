# Experiment 004 — Nonlinear boundary computing

## Objective
Investigate whether network topology and local nonlinear dynamics improve sparse interior-source reconstruction under a fixed boundary sensing budget. This is a synthetic inverse problem, not a claim about real spacetime.

Run `node experiments/boundary_nonlinear.js`. No dependencies.

## Protocol
85 nodes, 196 edges, 29 possible interior source positions, 56 designated boundary positions. Eight randomly selected boundary sensors and four time samples (32 scalar observations). Compare the {3,7} graph with a connected degree-preserving rewired graph; preserve node identities, source positions, sensor identities and degree sequence. Rewiring does not preserve geometric distance to sensors, a material limitation.

Normalized model: dx_i/dt = sum_j(x_j-x_i) - 0.2*x_i - beta*x_i^3 + s_i. All initial states zero, fixed step 0.05, 64 steps. Compare beta=0 and beta=8. Read at steps 8,16,32,64. Two constant positive hidden drives with amplitudes independently uniform in [0.8,1.2]. Nearest-template decoder uses all 406 possible pairs at nominal unit amplitudes. Test cases are fresh amplitude/noise draws from these known location classes, not unseen topologies. Three seeds, 120 cases per seed; same cases, sensor placement and Gaussian noise draws across methods within each seed. Noise standard deviation is absolute in normalized model voltage units.

## Exact pair recovery (360 cases per noise level)
| Noise SD | Hyperbolic linear | Hyperbolic nonlinear | Rewired linear | Rewired nonlinear |
|---:|---:|---:|---:|---:|
| 0.0005 | 78.61% | 82.50% | 84.17% | 85.83% |
| 0.002 | 77.22% | 79.44% | 83.33% | 85.56% |
| 0.01 | 58.33% | 59.17% | 51.39% | 50.56% |

At highest noise, nonlinear hyperbolic recovery was 213/360 versus 182/360 for nonlinear rewired. It was worse in seed 241 and better in seeds 242 and 243. Hyperbolic linear recovered 210/360, so most of the apparent high-noise advantage is not attributable to the cubic term. At lower noise the rewired controls were better. This exploratory pilot is not a confirmatory result; there are only three graph/sensor realizations, no uncertainty analysis, no alternative structured controls, no time-step convergence study and no real measurement. Neither architecture has demonstrated lower energy or latency. Decoder computation is not free. The existing linear LC netlist does not implement this nonlinear model.

Next: use fresh seeds and multiple graph realizations per sensor placement, include flat/expander and distance-aware controls, stronger amplitude-fitting and sparse-recovery decoders, sensor budget sweeps, time-step convergence, fixed input and measured signal energy comparisons, paired confidence intervals, and holdout model mismatch. Predefine a success condition before the next confirmation.

## Broader research program: Geometry as a computational resource

- Boundary sensing: few measurement channels, sparse source localization, robustness to missing sensors and component drift.
- Boundary operators: implement and benchmark a Dirichlet-to-Neumann map, harmonic extension and Schur complements. Compare accuracy and total system energy against digital solvers.
- Wave logic: investigate programmable interference, nonlinear mixing, and physical transfer-function synthesis. Test gate composition and noise margins; no claim of universal logic yet.
- Distributed memory: investigate stable nonlinear attractors and recovery after disturbances. Compare capacity, retrieval error and endurance under matched resources.
- Inverse design: optimize component weights and topology for specified filters or sensing tasks; constrain physical wiring, component range, and power. Use held-out specifications.
- Scientific emulation: reproduce published hyperbolic spectra, geodesics and nonlinear boundary correlation functions. Distinguish an analog model from actual spacetime.

Do not claim violations of physical laws, lossless arbitrary compression, or generic computational speedups. A physical advantage requires full-system calibrated measurements. Maintain a separate line of evidence for each application and publish negative findings.

## Starting references
- Lenggenhager et al., Simulating hyperbolic space on a circuit board, Nature Communications (2022), https://doi.org/10.1038/s41467-022-32042-4
- Dey et al., Simulating Holographic Conformal Field Theories on Hyperbolic Lattices, PRL (2024), https://doi.org/10.1103/PhysRevLett.133.061603
