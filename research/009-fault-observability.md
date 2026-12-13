# Experiment 009 — Fault observability by design

## Application
Design a resistor network and boundary interrogation protocol that expose internal component degradation through a small number of transfer measurements. Potential target: self-diagnosing sensorized structures and modular electronic systems. This is not a new general tomography technique: optimized electrical resistance/impedance tomography measurements and electrode selection have prior literature, including https://doi.org/10.3390/ma10020125 and https://pubmed.ncbi.nlm.nih.gov/15709661/. Our question is joint topology and measurement design for fault observability under resource constraints.

## Reproduce
Run `node experiments/fault_observability.js` (no dependencies). [Raw results](results/fault-observability-001.json).

29 vertices, 63 unit-conductance edges, 0.2 conductance leakage to common reference per node. Eight fixed outer-ring terminals; 36 reciprocal transfer coefficients (including diagonal). Compare {3,7} connectivity with connected degree-preserving rewired controls, retaining terminal labels. Each trial contains exactly one faulty edge, uniform across the 63 candidate edges, with 20–80% conductance loss. Six seeds, 300 trials per seed and architecture. Independent Gaussian additive noise on transfer coefficients (normalized impedance units) at SD 0.0001, 0.0005, 0.002. The same noise draws and fault index/fraction are used across methods; edges in different topologies do not correspond physically.

The nominal inverse of the grounded conductance matrix is G. An edge conductance reduction delta with incidence vector b changes G by delta (G b)(G b)^T/(1-delta b^T G b). A direct inversion spot check per seed and topology agrees with this identity to 4.39e-16 maximum absolute transfer-coefficient error. Selection uses greedy conditional variance (pivoted covariance elimination) of nominal 50%-loss signatures with regularization, before generating any test-dependent selection. The decoder fits unknown fault strength in the specified interval for each known candidate edge, then minimizes residual. Random measurement subsets and all 36 coefficients serve as controls. All methods use the same nominal physics decoder.

## Exact fault-edge localization accuracy

| Architecture / protocol | Noise 0.0001 | Noise 0.0005 | Noise 0.002 |
|---|---:|---:|---:|
| Hyperbolic, 8 selected | 99.89% | 89.50% | 54.06% |
| Hyperbolic, 8 random | 96.56% | 67.17% | 32.44% |
| Hyperbolic, 16 selected | 99.94% | 96.72% | 73.78% |
| Hyperbolic, 36 all | 100% | 98.44% | 78.72% |
| Rewired, 8 selected | 90.28% | 63.28% | 37.28% |
| Rewired, 16 selected | 97.50% | 78.72% | 51.67% |
| Rewired, 36 all | 99.28% | 87.06% | 58.11% |

At the middle noise level, 16 selected coefficients gave 96.72% vs 98.44% using all 36 (55.6% fewer scalar coefficients). This is not a reduction in physical terminal count, acquisition time, power, or wiring. Different drive/sense pairs may have different real acquisition costs. Eight selected coefficients improve over eight random by 22.33 percentage points on this hyperbolic graph.

With fixed independent +/-2% background edge-conductance mismatch, the middle-noise eight-selected hyperbolic score drops to 54.50% if the nominal baseline is used, and returns to 89.67% with an exact pre-fault calibration of the perturbed network. The calibration has no measurement noise or acquisition overhead in this model.

## Interpretation and blockers
Exploratory simulation only. Known single faults, known topology, nominal forward-model-derived templates, fixed ground shunts, independent additive measurement noise and ideal calibration simplify the real task. No healthy or multiple-fault cases; no detection false-alarm metric. One fixed hyperbolic graph versus six rewired realizations, not a general curvature claim. Port layout and distance differ; no optimized conventional graph, distance-preserving control, or strong alternative measurement-design baseline yet. Full inverse computation and classification are digital. No actual acquisition or physical acceleration measured.

## Proposed confirmatory challenge
On a physically realizable test fixture, co-design network topology and interrogation. Compare with conventional grids/meshes, distance-matched networks and optimized conventional electrode/measurement designs, using common fault severity/position distributions, noisy calibration, healthy and multiple-fault cases. Freeze geometry, measurement selection and acceptance thresholds before an independent test.

Suggested gate: at least 95% single-fault localization and no more than 1 percentage point loss versus full acquisition, with at least 2x fewer scalar coefficients and no more than 1% false alarms on healthy trials. This is a proposed target, not a result. Account for excitation count, wiring, calibration time, instrument noise, readout energy and actual fault locations. Use a passive low-voltage resistor fixture with a controlled switchable fault; independent SPICE and physical measurements first. Do not rely on this pilot for safety-critical diagnosis.
