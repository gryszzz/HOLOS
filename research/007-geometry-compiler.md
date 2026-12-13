# HOLOS Compiler v0.1 — geometry discovery for multiscale sensing

## What it does
Given a supported task specification, generate budget-matched network candidates, simulate biased cubic RC dynamics, train an affine boundary readout, select designs on development data and evaluate the frozen selections on fresh test data. Export the selected graph, input/readout ports, dynamics, standardization and decoder weights to JSON. This is a narrow research prototype, not a general equation-to-hardware compiler.

Run with Node.js (no dependencies):

    node experiments/geometry_compiler.js
    node experiments/geometry_compiler.js compiler/example.json result.json

Task: compute the population variance of four group means, each from four independently sampled analog inputs uniform on [-1,1]. This is a synthetic multiscale sensor-aggregation target, not an actual industrial dataset. Direct arithmetic gives the exact answer when all inputs are available.

Budget: 29 vertices, 63 undirected edges, 16 fixed input ports, eight fixed readout nodes, three observation times, 24 scalar features. Compare hyperbolic, ring-with-chords, task-aligned hierarchical and degree-preserving rewired graphs, with cubic coefficients 0, 2, 4 and bias 0.6. Then propose eight degree-preserving connected mutations from the best current candidate; accept only on development R². Total 20 candidates per run. Same data/noise within each run. Training 160, development 100, test 300 examples per seed. Gaussian measurement noise SD 0.0001 in normalized state units. The test set is constructed after selection. Different graph families are edge-budget matched, not degree- or distance-matched; the hierarchical graph deliberately incorporates known input grouping. The winner is not claimed to have been invented by mutation.

## Results

| Architecture (selected on development) | Seed 621 test R² | Seed 622 test R² |
|---|---:|---:|
| Hierarchical | 0.735 | 0.631 |
| Hyperbolic | 0.110 | 0.171 |
| Ring | 0.098 | 0.086 |
| Rewired | -0.090 | -0.160 |
| Raw-input affine baseline | -0.151 | -0.164 |
| Exact digital arithmetic | 1 | 1 |

The hierarchical candidate with cubic coefficient 2 won both searches. Its mean per-seed test R² is 0.683. Neither run establishes a hyperbolic advantage. The search is small and the result is exploratory. The first run's eight mutations did not outperform the structured starting candidate. There are two independent seeded datasets, not independent external replication.

[Selected graph visualization](../docs/compiler-001.svg) (schematic node placement, actual connectivity).

Raw machine-readable records: [run 001](results/compiler-001.json), [run 002](results/compiler-002.json).

## Limitations and next gates
The Euler integration step is 0.05; a single input spot check comparing 0.025 and 0.0125 gives max observation differences about 0.00144 and 0.00179 normalized volts, greater than the assumed measurement noise. This is a numerical risk: rerun search and validate readout with converged integration and independent solver before interpreting physical accuracy. No real hardware, calibrated noise, power or latency measurement. Compare equal-feature digital baselines and simple analog group aggregation, test alternative port mappings, component drift and realistic workloads. Separate the cost of input conversion and readout. Exported graph is not a fabrication-ready design.

Future compiler work: task-specific objectives and constraints beyond this single task; continuous weight optimization; component ranges and parasitics; independent circuit simulation; Pareto selection over accuracy, energy and latency using measured cost models; reproducible external validation. No unrestricted autonomous jobs or paid compute required.
