# Hyperbolic Simulation Engine / HOLOS

**Independent research laboratory for non-Euclidean geometry, circuit physics, signal processing and experimental computation.**

## Primary research mission: geometry-based signal intelligence

Test whether non-Euclidean network topology can provide a measurable accuracy, latency or energy advantage for signal processing under fair resource constraints. A physical accelerator is a research objective, not an existing product.

[Experiment 002: I/Q modulation benchmark](research/002-rf-benchmark.md) · Run `node experiments/rf_benchmark.js`.

**Current finding:** on 1,920 synthetic held-out I/Q frames, the hyperbolic reservoir scored 44.22%, its degree-matched control 45.05%, and a conventional statistical baseline 60.83%. The current architecture has not earned a hardware scale-up. Negative findings are part of the laboratory record.

### HOLOS V1–V4 program

[Development record](research/003-holos-development.md) · [V1 invariant RF benchmark](experiments/rf_invariant.js) · [V2/V3 circuit verification and R1 exporter](validate_circuit.py) · [V4 hardware comparator](compare_hardware.py)

Latest pilot: invariant hyperbolic reservoir 58.33%; stronger direct statistical baseline 70.57% on 1,920 fresh synthetic test frames. Two ideal circuit solvers agree across 724 frequency points. The R1 linear prototype is a proposal only; no independent SPICE validation or measured hardware acceleration yet.

### Beyond RF: boundary computing and unconventional architectures

[Experiment 004 and broader research program](research/004-boundary-computing.md) · Run `node experiments/boundary_nonlinear.js`.

With eight sensors on an 85-node simulated network, a nonlinear hyperbolic model recovered both hidden sources in 59.17% of cases at the highest tested absolute noise level, versus 50.56% for a nonlinear degree-matched rewired control. At lower noise the rewired model won. This exploratory result does not establish a general geometry advantage. See the research record for controls and limitations.

### Geometry as a computational resource

[Experiment 005: nonlinear analog multiplication](research/005-geometry-as-resource.md) · Run `node experiments/geometry_product.js`.

A biased cubic nonlinear network approximated the product of two analog inputs using only a linear boundary readout. On 1,200 held-out input pairs, mean per-seed R² was 0.774 for the hyperbolic network and 0.555 for its degree-matched rewired control without sensor noise; linear networks scored near zero. Both nonlinear models failed on average at the highest tested noise level. This is an exploratory simulation, not an efficient multiplier or a validated curvature advantage. Direct digital multiplication remains exact when both inputs are available.

### Six research divisions and stronger controls

[Research program](RESEARCH_PROGRAM.md) · [Experiment 006](research/006-geometry-controls.md) · Run `node experiments/geometry_controls.js`.

Fresh tests with degree- and exact port-distance-matched controls show a topology-dependent nonlinear feature advantage at low noise; all tested models fail at higher noise. Idealized zero-input calibration recovers much of the performance lost to simulated leakage drift. Independent verification and physical implementation remain open.

### N1 nonlinear cell

[Hardware research and bench gates](hardware/n1/README.md) · [Numerical validation](hardware/n1/validate.py) · [Behavioral SPICE model](hardware/n1/two_cell.cir)

The ideal active RC model has been translated into physical units and cross-checked with DOP853 and Radau across 12 input configurations. The netlist remains untested in SPICE; no component-level schematic or physical device exists.

### HOLOS Compiler v0.1

[Discovery experiment and results](research/007-geometry-compiler.md) · [Selected geometry](docs/compiler-001.svg) · [Task specification](compiler/example.json)

Run `node experiments/geometry_compiler.js compiler/example.json result.json`. The compiler pilot evaluates 20 designs under a fixed graph and sensor budget, selects on development data, and exports a fitted network and held-out results. On the multiscale sensing task, a hierarchical architecture won both seeded searches; numerical convergence and physical validation remain open.

## Enter the laboratory

[Visual workbench source](docs/index.html) · [Learning curriculum](CURRICULUM.md) · [Experiment record](research/001-workbench-and-reservoir.md)

Clone or download the repository and open `docs/index.html` in a browser. It is a standalone HTML file; no web server, dependencies or API keys are needed. GitHub's source viewer is not the running application. GitHub Pages has not been enabled.

| Laboratory | Current capability |
|---|---|
| Circuit dynamics | Select source/probe, animate RC diffusion, solve LC AC response, export CSV |
| Boundary intelligence | Blind single-source localization and seeded synthetic benchmark |
| Hardware design | Representative schematic, component counts and downloadable SPICE netlists |
| Reservoir computing | Train a ridge readout; compare a hyperbolic graph, degree-matched control and spectral baseline |
| Verification | Numerical checks and explicit limitations in the experiment record |

```sh
git clone https://github.com/gryszzz/hyperbolic-simulation-engine.git
cd hyperbolic-simulation-engine
python experiment.py
# Optional Python labs: install numpy in a virtual environment first
python labs.py
# Optional reservoir pilot: requires Node.js, no packages
node experiments/reservoir.js
```

## Repository map

```text
docs/index.html              Visual research workbench
experiment.py                Geometry and RC diffusion core (Python)
labs.py                      Spectra, waves, audio and netlist generator
experiments/reservoir.js     Trained reservoir pilot with controls
research/                    Reproducible results and limitations
CURRICULUM.md                Study plan and mastery gates
```

The browser and Python implementations are currently separate numerical prototypes; they are not yet a single shared engine. Initial numerical checks and a synthetic reservoir pilot have run, but the browser UI, independent SPICE comparison and physical hardware remain unverified. No scheduled CI or paid compute is needed.

## Experiment 001 — Geometry and RC diffusion

Requires Python 3; no third-party dependencies.

```sh
python experiment.py
python experiment.py --radius 4 --steps 20
```

The code constructs finite triangular tilings {3,6} (Euclidean) and {3,7} (hyperbolic), with graph-distance rings around a central vertex. It simulates a unit initial voltage at the center, equal unit resistors on edges and unit capacitances at vertices, with no external leakage.

The discrete evolution is V(t+dt) = V(t) - dt L V(t), where L is the unweighted graph Laplacian. The explicit step dt=0.1 is shared between the networks. The self-checks verify shell sizes, interior degrees, adjacency symmetry, graph distances, nonnegative voltages, and conservation of total charge.

| Radius | Euclidean nodes | Hyperbolic nodes |
| --- | ---: | ---: |
| 0 | 1 | 1 |
| 1 | 7 | 8 |
| 2 | 19 | 29 |
| 3 | 37 | 85 |
| 4 | 61 | 232 |

At radius 3 and t=1 (10 steps), the outer ring contains 37.1104% of total charge in the Euclidean graph and 56.7447% in the hyperbolic graph. These are model results, not measurements or evidence of a computational advantage.

## Scope and limitations

The comparison fixes graph radius and per-edge coupling, not node count, edge count, degree, physical wiring cost or total capacitance. The model is diffusive, not a reproduction of the published resonant circuit or wave-propagation measurements. It does not test whether physical spacetime is holographic. The lattice currently has combinatorial connectivity, not metric coordinates.

## Research roadmap

1. Establish structural and numerical tests, including time-step convergence.
2. Implement Poincare disk coordinates and reproduce published lattice spectral results, including their boundary conditions.
3. Benchmark matched-node, matched-edge-budget and alternative topology controls; publish negative as well as positive results.
4. Investigate signal processing, acoustic synthesis and boundary inverse problems with application-specific metrics.
5. Design and calibrate a low-voltage physical circuit only after the digital model is validated.

No scheduled CI jobs or paid infrastructure are required for the first experiment.

## Starting reference

Lenggenhager et al., *Simulating hyperbolic space on a circuit board*, Nature Communications 13, 4373 (2022). https://doi.org/10.1038/s41467-022-32042-4
