# HOLOS — Hyperbolic Simulation Engine

![HOLOS research lab: geometry as a computational resource](docs/visuals/holos-banner.svg)

**An independent research laboratory for designing, simulating and verifying unconventional physical computing architectures.**

[Start the lab](#start-the-lab) · [Compiler](#the-holos-compiler) · [Research evidence](#research-evidence) · [Hardware](#from-equations-to-electronics) · [Roadmap](#development-roadmap) · [Research program](RESEARCH_PROGRAM.md)

`RESEARCH PROTOTYPE` · `LOCAL EXECUTION` · `REPRODUCIBLE SIMULATIONS` · `HARDWARE NOT VALIDATED`

## Primary frontier — HOLOS REALITY

**Investigate how observable geometry and effective physical laws arise from hidden interactions, and determine the limits of what boundary information can reveal.**

[Reality research program](REALITY.md) · [Reality 001–002 experiment](research/010-reality-boundary.md) · [Refined inference engine](experiments/reality_boundary_v2.js)

Four classical artificial-world families share a static boundary map. Two distinct hidden realizations also share exactly the same full zero-initial-state transfer function. A refined model-order inference benchmark correctly identifies the effective response order for 238 of 240 fresh simulated worlds at normalized noise SD 0.002, without claiming to distinguish observationally equivalent interiors. This is an elementary classical inverse-problem demonstration, not proof of holographic spacetime. All previous engineering experiments remain available as supporting infrastructure.

The next research gates are blind metric inference, replication of published hyperbolic-circuit results, nonlinear boundary correlations, and independent verification of genuinely novel predictions.

### REALITY 003–004 — Blind metric inference

[Metric inference research record](research/011-reality-metric.md) · [Feasibility engine](experiments/reality_metric_bounds.js) · [Raw results](research/results/reality-004.json)

Recovered observable shortest-path distances from simulated impulse responses without passing graph connectivity to the estimator. On 80 fresh weighted worlds, conservative mathematical feasibility bounds produced 1,161 correct singleton distances out of 2,240 pairs (51.83% coverage) at normalized noise SD 1e-6, conditional on known model and parameter bounds; no true distance was excluded. At greater noise coverage falls sharply. Internal uniformization/RK4 cross-checks agree to below 8e-13 absolute error. This is classical graph metric inference, not curvature or spacetime reconstruction, and the underlying short-time heat-kernel law is established mathematics.

## The engineering foundation

Conventional software specifies instructions for a pre-existing processor. HOLOS asks a different question:

> Can we design the structure of a physical system so that its natural dynamics perform part of a useful computation?

A graph defines which components interact; electrical or other physical laws define how they interact. Together, geometry, coupling, nonlinear dynamics, input locations and measurement channels determine what information can be transformed or recovered. HOLOS explores those design variables rather than assuming any one geometry is always better.

The long-term goal is a **physical-computation compiler**: specify a task, search candidate architectures under resource constraints, simulate them, compare against strong alternatives, and export an experimentally testable design. Today the compiler supports one synthetic task and the circuit models are idealized. It is not a general hardware compiler, a demonstrated accelerator, a new fundamental force, or a test of whether the universe is holographic.

## The HOLOS compiler

![Five-stage discovery pipeline: specify, generate, simulate, select and verify](docs/visuals/discovery-pipeline.svg)

The current v0.2 compiler evaluates 23 candidates per run: hyperbolic, ring, task-aligned hierarchical, scrambled-group and rewired families; three nonlinear coefficients; and eight connected degree-preserving mutations. Every candidate has 29 nodes and 63 links, with 16 input ports, eight readout nodes and three measurement times. The software selects using development data, freezes the readout, then evaluates on held-out inputs.

For the example task, four groups of four input values are supplied. The desired result is the variance of the four group means. The network generates features through its dynamics; a trained affine readout estimates the target. Direct digital arithmetic computes the target exactly and is the reference, not something HOLOS has surpassed.

![Actual compiler v0.2 held-out R² scores for all selected architectures](docs/visuals/compiler-results.svg)

The structured hierarchy won all three exploratory runs across compiler versions. In the latest run, swapping group assignments while preserving the hierarchical graph up to relabeling reduced its score from 0.717 to −0.061 (each family selected its nonlinear coefficient on development data). This supports task-aligned architecture design, not universal hyperbolic superiority. The winning architecture is a manually designed starting candidate; search mutations have not demonstrated a better architecture.

[Actual graph visualization from run 001](docs/compiler-001.svg) · [Compiler v0.2 code](experiments/geometry_compiler_v2.js) · [Full v0.2 run record](research/results/compiler-003.json)

### Numerical verification, not just optimization

In v0.1, a single Euler refinement spot check differed by more than the assumed sensor noise. Version 0.2 uses fourth-order Runge–Kutta and checks the selected design on all 300 held-out examples without retraining its readout.

| Check | Result (seed 731) |
|---|---:|
| RK4 step 0.05 vs 0.025: maximum voltage difference | 1.60 × 10⁻⁶ |
| RK4 0.025 vs Heun 0.00625: maximum voltage difference | 6.39 × 10⁻⁶ |
| Assumed sensor noise SD (normalized units) | 1.00 × 10⁻⁴ |
| Held-out R², original RK4 | 0.716653 |
| Held-out R², refined RK4 | 0.716659 |
| Held-out R², Heun | 0.716275 |

The agreement is specific to the selected architecture and tested samples. The second method is implemented in the same codebase; independent external verification and physical validation remain outstanding. [Methodology and limitations](research/008-compiler-verification.md).

## Flagship application: self-diagnosing physical networks

[Experiment 009](research/009-fault-observability.md) investigates hidden resistor-fault localization from boundary transfer measurements. At the middle tested noise level, 16 selected coefficients localized 96.72% of single faults in the hyperbolic model versus 98.44% with all 36 coefficients; eight selected achieved 89.50% versus 67.17% for eight random. This is a simulated measurement-budget result, not reduced terminal count or a measured physical advantage. Exact baseline calibration, stronger tomography/measurement-design baselines, healthy cases and real bench verification remain necessary.

Run `node experiments/fault_observability.js`. [Raw data](research/results/fault-observability-001.json).

## Six research divisions

![HOLOS CORE, MATTER, MEMORY, BOUNDARY, OPT and REALITY research divisions](docs/visuals/research-divisions.svg)

| Division | Engineering objective | Evidence or proposed first milestone |
|---|---|---|
| **CORE** | Nonlinear mathematical transformations | [Nonlinear product and topology controls](research/006-geometry-controls.md); stronger multi-input benchmarks |
| **MATTER** | Programmable wave routing, filters, resonant structures | Proposed: tunable pass/stop bands versus ordinary filters |
| **MEMORY** | Persistent distributed states and recovery after perturbation | Proposed: bistable dynamics and recall versus conventional attractor networks |
| **BOUNDARY** | Internal-state inference and boundary operators | [Sparse source-reconstruction pilot](research/004-boundary-computing.md); stronger inverse solvers |
| **OPT** | Physical relaxation toward mathematical solutions | Proposed: convex quadratic solver versus digital alternatives |
| **REALITY** | Artificial curvature, propagation and bulk-boundary models | [Geometry and wave labs](labs.py); reproduce published measurements |

These are research directions, not marketed products. The current convex biased-cubic cell has a unique equilibrium for fixed inputs and cannot itself provide multistable memory.

## Start the lab

Clone the project:

```sh
git clone https://github.com/gryszzz/hyperbolic-simulation-engine.git
cd hyperbolic-simulation-engine
```

### Visual workbench

Open [docs/index.html](docs/index.html) locally in a browser (download the repository first). No server, API key or npm packages are required. GitHub's source viewer is not the running application; GitHub Pages has not been enabled.

| Workbench | Available experiment |
|---|---|
| Circuit dynamics | Select source and probe, observe RC diffusion, calculate LC frequency response, export CSV |
| Boundary intelligence | Blind source localization and seeded synthetic tests |
| Hardware design | Representative LC diagram, component quantities and SPICE exports |

Browser interaction is not yet end-to-end verified. Browser and Python models remain separate implementations. [Learning curriculum](CURRICULUM.md).

### Command-line experiments

Node.js, no third-party packages for the JavaScript experiments:

```sh
node experiments/geometry_compiler_v2.js compiler/verification.json result.json
node experiments/geometry_controls.js
node experiments/boundary_nonlinear.js
node experiments/rf_invariant.js
```

Python 3 for the geometry and electrical labs; install NumPy and SciPy in an isolated environment for the numerical validation scripts:

```sh
python -m venv .venv
# macOS / Linux:
source .venv/bin/activate
# Windows PowerShell alternative: .venv\Scripts\Activate.ps1
python -m pip install numpy scipy
python experiment.py --radius 3 --steps 10
python labs.py
python validate_circuit.py
python hardware/n1/validate.py
```

The pure geometry experiment does not require third-party packages. The generated WAV, CSV and circuit files are simulated outputs. No scheduled CI or paid infrastructure is necessary.

## Scientific foundation

### Geometry and boundary growth

The finite triangular tilings {3,6} and {3,7} differ in their shell growth. The current lattice generator represents combinatorial connectivity rather than exact metric coordinates.

| Graph radius | Euclidean {3,6} nodes | Hyperbolic {3,7} nodes |
|---:|---:|---:|
| 0 | 1 | 1 |
| 1 | 7 | 8 |
| 2 | 19 | 29 |
| 3 | 37 | 85 |
| 4 | 61 | 232 |

In the initial ungrounded RC model, the radius-three outer ring held 37.1104% of the charge in the Euclidean network and 56.7447% in the hyperbolic network after ten time steps. This comparison holds graph radius and per-edge coupling constant, not total components, degree or capacitance. It is not evidence of computational speed or efficiency.

### Nonlinear state dynamics

The main nonlinear model uses a graph of coupled states. At each node, its rate of change combines resistive neighbor coupling, linear leakage, cubic nonlinear damping, a constant bias and an external drive.

```text
dx_i/dt = sum_j(x_j - x_i) - x_i - beta*x_i^3 + bias + input_i
```

A linear network can only produce additive responses to independent inputs. A nonlinear network can produce mixed features; topology can change their strength and usefulness. The electrical challenge is to measure those features reliably in the presence of noise and component variation.

## Research evidence

| Record | Finding | Limitation |
|---|---|---|
| [001 · Reservoir and circuit workbench](research/001-workbench-and-reservoir.md) | 95.83% hyperbolic vs 95.17% degree-matched waveform classification | Small difference; synthetic task |
| [002 · Radio modulation](research/002-rf-benchmark.md) | 44.22% hyperbolic vs 60.83% statistical baseline | Negative result; no RF hardware |
| [003 · RF invariants and V1–V4](research/003-holos-development.md) | 58.33% improved hyperbolic vs 70.57% direct features | Representation matters more than tested geometry |
| [004 · Sparse boundary sensing](research/004-boundary-computing.md) | 59.17% vs 50.56% exact pair recovery at highest tested noise | Rewired control wins at lower noise |
| [005 · Analog product](research/005-geometry-as-resource.md) | R² 0.774 hyperbolic vs 0.555 rewired, noiseless | Direct arithmetic exact; poor noise tolerance |
| [006 · Stronger geometry controls](research/006-geometry-controls.md) | R² 0.725 vs 0.544–0.545 distance-matched, noiseless | Uncalibrated drift catastrophic; high noise defeats model |
| [007 · Compiler v0.1](research/007-geometry-compiler.md) | Hierarchy wins both seeded searches | Euler refinement concerns |
| [008 · Compiler v0.2](research/008-compiler-verification.md) | Hierarchy wins; refined integrators agree on selected model | One new seed; external validation still open |

Results come from different tasks and test distributions and must not be treated as one comparable leaderboard. Accuracy and R² measure different quantities. Negative findings are retained to prevent repeated dead ends.

## From equations to electronics

The lab currently has two distinct circuit families. They should not be confused.

| Model | Purpose | Status |
|---|---|---|
| Linear LC R1 | Study resonant spectra and wave propagation | Ideal netlist and BOM exporter; independent SPICE and bench pending |
| Nonlinear RC N1/N2 | Implement cubic local interactions | Behavioral current-source model and numerical validation; component-level implementation pending |

For N1, the reference mapping uses 10 kΩ coupling and leakage, 100 nF state capacitance, a 60 µA bias and a signed cubic current law of 200 µA at 1 V. The characteristic time is 1 ms. These values are an ideal behavioral model, not a validated hardware bill of materials. Actual nonlinear devices need appropriate supply rails, transfer characterization, noise measurement and stability review.

[N1 physical-unit model and bench gates](hardware/n1/README.md) · [Two-cell behavioral SPICE netlist](hardware/n1/two_cell.cir) · [Measured-run comparator](compare_hardware.py).

A valid accelerator claim must include input conversion, biasing, active stages, output conversion, readout, calibration and control overhead. No physical processor, measured energy advantage or processing-latency advantage has been demonstrated.

## Development roadmap

| Stage | Objective | Current state |
|---|---|---|
| V1 | Architecture discovery and nonlinear computation | Compiler and exploratory numerical experiments implemented |
| V2 | Independent electrical and numerical verification | Internal numerical cross-checks; external solver/SPICE comparisons pending |
| V3 | Single-cell and multi-cell physical prototype | Behavioral models only; no physical construction |
| V4 | End-to-end calibrated benchmarks | Measurement protocol and comparator available; no physical data |

**Promotion gates:** predefine success criteria, use matched budgets and credible baselines, verify numerical convergence, quantify robustness, validate component-level circuits, and require independent reproduction. Energy and latency improvements must be measured at equivalent accuracy; aspirational targets are not results.

### Evidence-driven self-improvement

[Research improvement protocol](research/RESEARCH_LOOP.md) describes a bounded manual loop: formulate a hypothesis, preserve the previous result, generate candidates, select using development data, verify the frozen design on fresh inputs, record failures and choose the next experiment. This is not a continuously running or self-modifying agent. No unattended automation is installed.

## Repository structure

```text
experiment.py                      Lattice geometry and RC diffusion
labs.py                            Spectra, waves, audio and LC models
validate_circuit.py                LC solver cross-check / R1 exporter
compare_hardware.py                Paired measured performance comparator
experiments/
  reservoir.js                     Synthetic waveform classification
  rf_benchmark.js                  RF modulation benchmark
  rf_invariant.js                  Phase-invariant input experiment
  boundary_nonlinear.js            Sparse source sensing
  geometry_product.js              Nonlinear multiplication pilot
  geometry_controls.js             Distance controls and calibration
  geometry_compiler.js             Original architecture search
  geometry_compiler_v2.js          RK4 and frozen-readout verification
compiler/                          Reproducible task specifications
hardware/n1/                       Nonlinear RC behavioral design
docs/                              Workbench and research illustrations
research/                          Experiments, limitations and result archives
CURRICULUM.md                      Learning path
RESEARCH_PROGRAM.md                Six research divisions
```

## Research references

- Lenggenhager et al., *Simulating hyperbolic space on a circuit board*, Nature Communications 13, 4373 (2022). [DOI](https://doi.org/10.1038/s41467-022-32042-4)
- Dey et al., *Simulating Holographic Conformal Field Theories on Hyperbolic Lattices*, Physical Review Letters 133, 061603 (2024). [DOI](https://doi.org/10.1103/PhysRevLett.133.061603)

These are scientific starting points, not claims of replication or endorsement.

## Contribute

Independent reproduction, critical feedback, better controls and experimentally justified circuit designs are welcome. Include the exact code version, parameters, measurement units, random seeds, baselines, raw data and known limitations in any proposed research result. For an unfamiliar dataset, describe its provenance and how the test split was protected. A negative finding is useful evidence.

**Design the structure. Simulate the physics. Measure the result. Keep the evidence.**

## Unified HOLOS black-box laboratory

[Laboratory interface and quickstart](LAB.md) · [Six scientific divisions](SCIENTIFIC_ARCHITECTURE.md) · [REALITY 018–019 evaluation](research/022-holos-blackbox.md)

```sh
node experiments/holos_blackbox_v2.js > lab-v2.json
```

The reference pilot separates a hidden simulated world, measurement-only oracle, bounded investigator and evaluator. It exchanges observation, hypothesis, prediction and validation records across all six division interfaces. Under the same 18-reading budget, a refined empirical predictor passed 117/120 held-out amplitude-interpolation checks versus 84/120 baseline on 60 fresh worlds. It does not uniquely identify governing laws, reconstruct global geometry, reproduce holographic physics or validate physical hardware.
