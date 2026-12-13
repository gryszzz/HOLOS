<!-- Historical root README preserved before the documentation redesign. Links rewritten relative to research/. -->
# HOLOS

![HOLOS — an experimental laboratory for unknown physical systems](../docs/visuals/holos-banner.svg)

**Hyperbolic Simulation Engine / REALITY research laboratory**

HOLOS is an independent research project investigating how geometry, effective dynamics and hidden physical structure can be inferred from restricted observations. It combines classical graph simulations, inverse problems, experimental design and ideal electronic models in a shared evidence-driven laboratory.

> Can we reconstruct the geometry of an unseen reality from the laws that emerge within it?

[Run HOLOS](#run-the-laboratory) · [Research architecture](#six-scientific-divisions) · [Evidence](#research-evidence) · [Next frontiers](#next-frontiers) · [Hardware](#from-simulation-to-physical-experiment)

**Current status:** Executable research prototype. Simulated validation and internal numerical checks only; no demonstrated new fundamental law, physical spacetime reconstruction or completed hardware laboratory.

## The research problem

An observer may be able to predict every available measurement while remaining unable to identify the system's actual internal structure. HOLOS investigates this distinction through controlled artificial worlds.

| Layer | Meaning |
|---|---|
| **Underlying reality** | Internal states, connectivity, dynamics and initial conditions |
| **Observable reality** | Outputs accessible through a specified measurement and intervention protocol |
| **Effective reality** | A mathematical model that predicts the observed behavior, without necessarily identifying a unique interior |

Two models are observationally equivalent under an experiment family if their output probability laws agree for every experiment in that family. Expanding the allowed experiments can refine the equivalence classes, but cannot guarantee unique reconstruction. This is established systems and statistical theory; HOLOS applies it to artificial geometry and physical-computing experiments.

## HOLOS LAB — a unified black-box environment

![Implemented observation and evaluation protocol](../docs/visuals/discovery-pipeline.svg)

The current implementation separates a hidden simulated world, a restricted observation interface, an investigator and an evaluator. The investigator receives measurements, error bounds and a fixed budget, not the hidden graph or mechanism label. Its evidence ledger records hypotheses, observations, predictions, failures and unresolved properties.

The executable pilot supports twenty-node weighted graphs, linear diffusion, cubic local dynamics, saturating readout and combinations of these mechanisms. It uses one accessible node, controlled initial impulses and 18 scalar observations per run. The investigator is separated at the interface level, not by a process or security boundary.

[Laboratory interface and JSON record](../LAB.md) · [Pilot implementation](../experiments/holos_blackbox_v2.js) · [Experimental report](../research/022-holos-blackbox.md)

## Six scientific divisions

![Six current HOLOS research divisions](../docs/visuals/research-divisions.svg)

| Division | Scientific responsibility | Current evidence |
|---|---|---|
| **GEOMETRY** | Reconstruct operational distance, spectral dimension, curvature proxies and connectivity | [Metric inference](../research/011-reality-metric.md), [label-free dimension](../research/019-reality-spectrum.md), [local/global limits](../research/021-reality-local-observer.md) |
| **PHYSICS** | Infer candidate mathematical interactions and predict new responses | [Restricted black-box prediction](../research/022-holos-blackbox.md) |
| **OBSERVER** | Identify equivalence classes, inaccessible properties and uncertainty | [Hidden equivalence](../research/013-reality-observation-and-equivalence.md), [intervention hierarchy](../research/015-reality-intervention-hierarchy.md) |
| **DISCOVERY** | Select experiments that distinguish compatible explanations under a budget | [Active measurement pilot](../research/020-reality-active-discovery.md) |
| **HOLOGRAPHY** | Investigate bulk–boundary relationships and reproduce published models | Classical boundary counterexamples; published curved-circuit and nonlinear holographic replication pending |
| **MATTER** | Implement and test numerical predictions in electronic networks | [Ideal RC behavioral model](../hardware/n1/README.md), internal numerical checks; physical tests pending |

These are integrated research responsibilities, not six finished software packages or autonomous agents. See the [scientific architecture and verification gates](../SCIENTIFIC_ARCHITECTURE.md).

## Research evidence

### 01 / Hidden dimensionality

![Calculated intrinsic spectral dimensions of the ring and torus](../docs/visuals/reality-dimension.svg)

A degree-matched ring and square torus containing 4,096 hidden nodes each share the same exact unperturbed single-port transfer under uniform coupling. At normalized diffusion time 32 their intrinsic spectral dimensions are approximately 1.0027 and 2.0079. Local damping can reveal hidden spectral information under additional actuator access. These are classical graph properties, not measurements of spacetime.

[Experiment 013](../research/018-reality-hidden-dimension.md) · [Source](../experiments/reality_hidden_dimension.js) · [Numerical data](../research/results/reality-013.json)

### 02 / Predictive validation in the black-box lab

![Actual pass counts from REALITY 019](../docs/visuals/reality-predictions.svg)

Under the same 18-reading budget, the refined empirical predictor passed 117 of 120 withheld-amplitude checks (97.5%) compared with 84 of 120 (70%) for the baseline on 60 fresh simulated worlds. Three refined predictions failed. The tests interpolate amplitude at previously sampled times, using a candidate readout form informed by the simulator family; they are not general physical-law discovery.

[Experiment 019](../research/022-holos-blackbox.md) · [Results and example ledger](../research/results/reality-019.json)

### 03 / Selected research record

| Experiment | Result | Important limitation |
|---|---|---|
| [REALITY 001–002](../research/010-reality-boundary.md) | 238/240 effective response orders identified at noise SD .002 | Equivalent interiors remain indistinguishable |
| [003–004](../research/011-reality-metric.md) | 1,161/2,240 uniquely resolved distance pairs at SD 10⁻⁶; all correct in that test | Conditional known weight and diffusion bounds; 51.83% coverage |
| [005](../research/012-reality-four-point.md) | Exact observed-submetric four-point statistic in 71/80 noiseless worlds | Not continuum curvature; noise sharply reduces coverage |
| [006–007](../research/013-reality-observation-and-equivalence.md) | Exact observable equivalence of three different hidden graphs | Restricted linear diffusion protocol |
| [008–009](../research/015-reality-intervention-hierarchy.md) | Local interventions can expose hidden modes; some single-site equivalences persist | Additional internal actuator access required |
| [010–012](../research/016-reality-information-cost.md) | Fourth-power weak-intervention sample cost in the specified Gaussian model | Known hypotheses and noise model; [calibration limits](../research/017-reality-calibration.md) |
| [014](../research/019-reality-spectrum.md) | 30/30 tested dimension intervals enclose ground truth without geometry labels | Idealized global spectral observations; some wide intervals |
| [015–016](../research/020-reality-active-discovery.md) | Direct return probabilities reduce dimension uncertainty in the tested examples | Different assumed measurement access; active resolvent scheduling has mixed results |
| [017](../research/021-reality-local-observer.md) | 934/1,280 local intervals exclude the global dimension if interpreted globally | Sparse local observations do not establish global geometry |
| [018–019](../research/022-holos-blackbox.md) | Unified pilot with 18 scalar measurements per run | Weak nonlinear behavior remains unresolved; validation is simulated |

The studies use different tasks and assumptions; they are not one comparable leaderboard. See [REALITY.md](../REALITY.md) for the full research program and [the earlier engineering foundation](../research/ENGINEERING_FOUNDATION.md) for physical-computation, RF, compiler and fault-observability experiments.


### REALITY 020–021 / Unfamiliar mechanisms and new-time predictions

[Law challenge](../research/023-holos-law-challenge.md) · [Executable](../experiments/holos_law_challenge_v2.js) · [Evidence](../research/results/reality-021.json)

The 22-reading pilot tests eight dynamical/readout mechanisms without giving the investigator their labels. On 80 fresh cases, necessary-condition tests reject symmetric linear relaxation in 55/60 out-of-class cases and retain all 20 compatible cases. Effective recurrence forecasts at new times pass 189/240 checks (linear-trend baseline 106/240). A heuristic selective policy passes 72/73 accepted forecasts but abstains on 167/240. Wave and directed circulation remain major failure modes. These are simulated effective-law forecasts, not discovery of microscopic or fundamental laws.

## Mathematical foundation

For symmetric linear graph diffusion with Laplacian $L$, the heat kernel and normalized global return probability are

$$
H(t)=e^{-tL}, \qquad P(t)=\frac{1}{n}\operatorname{tr}H(t).
$$

The scale-dependent spectral dimension is

$$
d_s(t)=-2t\frac{d}{dt}\log P(t).
$$

Local return probabilities are not generally equal to the global trace. The engine must distinguish local, sampled and global geometry. Log-convexity of return probabilities permits conditional interval bounds from finite-time observations; the assumptions must be verified before interpreting them.

A separate intervention model compares two equivalent unperturbed systems with a shared observable-to-hidden Green-function vector $v$ and hidden diagonal responses $a_A,a_B$. Local positive damping $\epsilon$ gives

$$
\Delta G(\epsilon)=\frac{\epsilon^2(a_A-a_B)vv^{\mathsf T}}{(1+\epsilon a_A)(1+\epsilon a_B)}.
$$

If the leading coefficient is nonzero, the weak-intervention distinguishing signal scales quadratically. Under fixed independent Gaussian noise and two known hypotheses, the required number of observations for fixed discrimination accuracy then scales as $N\propto\epsilon^{-4}$. These are model-specific consequences of established mathematics, not new universal laws.

[Derivation and scope](../research/014-reality-intervention.md) · [Information cost](../research/016-reality-information-cost.md)

## Run the laboratory

Clone the repository:

```sh
git clone https://github.com/gryszzz/HOLOS.git
cd HOLOS
```

### Unified lab

Node.js; no third-party packages, API key or service needed.

```sh
node experiments/holos_blackbox.js > lab-v1.json
node experiments/holos_blackbox_v2.js > lab-v2.json
```

Each executable runs its own deterministic seeded simulation and outputs observations, division events and evaluation data. See [LAB.md](../LAB.md).

### Geometry and observer experiments

```sh
node experiments/reality_metric_bounds.js
node experiments/reality_hidden_geometry.js
node experiments/reality_intervention_hierarchy.js
node experiments/reality_hidden_dimension.js
node experiments/reality_local_observer.js
```

For Python numerical experiments, use an isolated environment:

```sh
python -m venv .venv
# macOS / Linux
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install numpy scipy
python experiments/reality_spectrum.py
python experiments/reality_active.py
python experiments/reality_heat_bounds.py
```

The original [browser workbench](../docs/index.html) can be opened from a local checkout. It supports circuit dynamics, source localization and ideal circuit exports; browser end-to-end validation remains pending. GitHub's source viewer is not the running application.


## HOLOS LAB v2 — Common instrument-driven laboratory

[Unified laboratory](../lab/README.md) · [Executable](../lab/unified.js) · [Evidence](../research/results/unified-001.json)

The six divisions now share one calibrated multi-port investigation protocol for simulated acquisition or matching offline capture replay. The laboratory learns a reusable LTI step-response operator, computes observable response-signature distances, selects candidate interventions, checks reciprocity, freezes new delayed-pulse and frequency predictions, and invalidates runs when end-reference calibration checks fail. Across eight simulated fixtures, the active policy had 576/576 compatible pulse interval comparisons and 1.613 µV mean pulse prediction error, with 508 scalar readings per run. Active selection has not demonstrated a general efficiency advantage. This is conditional effective-model inference, not a unique reconstruction of geometry, a published holography replication, or physical hardware validation.

```sh
node lab/unified.js --simulate > evidence.json
node lab/unified.js --plan > acquisition-plan.json
node lab/unified.js --replay capture.json fixed > replay-evidence.json
```


## HOLOS THEORY — Effective mathematical law discovery

[Theory engine and research results](../theory/README.md) · [Executable](../theory/run.js) · [Fresh paired benchmark](../research/results/theory-002.json)

The instrument-driven theory module generates sparse discrete-time equations, compares memory orders and nonlinear terms, freezes whole-trajectory predictions and selects an additional distinguishing stimulus. On 64 fresh simulated cases, the expanded grammar retains 51 effective models versus 40 for the original, at 780 scalar observations per run. All eight time-switching cases remain unresolved; hidden-state counts and microscopic physical laws are not identified. Six fresh RC simulations also pass the validation protocol. Exact simulated capture replay is verified; physical acquisition and predictive uncertainty calibration remain open.

```sh
node theory/run.js
node theory/benchmark_v2.js > theory-results.json
```


## Independent validation and reproducibility

The THEORY 002 result (51/64 retained) measures performance on a family-informed synthetic challenge, not generalization to previously unknown mechanisms. A reviewer reported substantial degradation under altered sensor saturation and sine frequency. The reviewer supplied exact replacements, which reproduced retention of 3/8, 0/8 and 0/8 without changing the frozen engine. See [perturbation results](../research/results/theory-perturbations-001.json).

[Independent challenge protocol](../theory/INDEPENDENT_CHALLENGE.md) · [Frozen baseline](../theory/frozen-v2.json) · [Testing and reproduction](../TESTING.md)

The frozen engine has not been retuned. The independent benchmark is pending external custody and a preregistered data bank. Internal smoke tests are not an independent score. Nine archived research scripts have a bounded reproduction runner, and a manually dispatched CI workflow is available; automatic CI remains disabled to avoid recurring compute usage.

```sh
node tests/verify-frozen.js
node tests/reproduce.js
node theory/challenge.js --smoke
```

## Next frontiers

The goal is a laboratory that can investigate a device without receiving its internal design, report independently supported mathematical properties, and identify the next experiment needed to resolve remaining ambiguity.

| Frontier | Next development | Required evidence before promotion |
|---|---|---|
| **01 / Unknown physical laws** | Introduce unfamiliar interactions, wave dynamics, alternative readout mechanisms and out-of-family worlds | Reject misspecified models instead of forcing a label; evaluate on protected challenge sets |
| **02 / Scientific theory generation** | Generate candidate equations, fit uncertainty and freeze predictions at new times, drives and ports | Held-out extrapolation and competing model comparison; distinguish effective from microscopic laws |
| **03 / Hidden geometry reconstruction** | Integrate validated dynamical assumptions with distance, dimensionality, curvature and connectivity inference | Conditional coverage, local/global separation and exact-equivalence controls |
| **04 / Experimental intelligence** | Select informative interventions accounting for uncertainty, measurement time, settling and energy | Compare against strong fixed and adaptive baselines at genuinely matched costs |
| **05 / Holographic replication** | Reproduce published hyperbolic circuit spectra, propagation and nonlinear bulk–boundary correlations | Original data, exact conventions, uncertainties and independent numerical reproduction |
| **06 / Physical artificial worlds** | Build switchable low-voltage electronic networks with known internal structures withheld from the investigator | Independent circuit solver, calibration, component tolerances and blinded bench measurements |

The current priority is the first two frontiers: a process-separated challenge generator, new mechanisms outside the present candidate families, and predictions at unobserved times. The other divisions build on those validated capabilities rather than assume a governing law is correct.

## From simulation to physical experiment

HOLOS has two earlier ideal circuit families: LC resonant lattices and nonlinear RC behavioral models. The N1 RC mapping uses 10 kΩ coupling and leakage, 100 nF state capacitance, and an ideal signed cubic current law. It is not a validated component-level design.

[Physical-unit model](../hardware/n1/README.md) · [Behavioral SPICE netlist](../hardware/n1/two_cell.cir) · [Hardware comparison script](../compare_hardware.py) · [Earlier engineering research](../research/ENGINEERING_FOUNDATION.md)

The proposed physical milestone is a calibrated, switchable RC network connected through a defined measurement interface. The investigator receives only allowed stimuli, readouts, uncertainty and acquisition costs. An independent evaluator knows the device topology and compares frozen predictions against actual readings. No physical measurements, measured energy savings or hardware speedups have been established.


### Implemented instrument layer — INSTRUMENT 001–002

[Instrument interface and verification](../instrument/README.md) · [Core](../instrument/holos_instrument.js) · [Capture/replay](../instrument/capture.js)

The dependency-free instrument prototype supports timed multi-port voltage stimuli, complex AC sweeps, two-point per-channel calibration, interval-valued observations and bounded acquisition budgets. Eight simulated RC fixtures passed 2,304 calibrated nonreference voltage enclosure checks and 256 frozen pulse-superposition comparisons. Deliberate asymmetric and nonlinear-readout controls expose 34 reciprocity and 14 superposition violations respectively. An offline capture format supports the same analysis of externally collected readings. No live hardware driver, physical measurement, calibrated hardware uncertainty or general law discovery has yet been demonstrated.

```sh
node instrument/holos_instrument.js > instrument-001.json
node instrument/capture.js --plan > plan.json
```

## Research discipline

- Specify the model, access protocol, uncertainty, budget and success criteria before interpreting a result.
- Preserve failed predictions and unresolved hypotheses; use independent implementations and held-out experiments.
- Separate analytical equivalence from practical indistinguishability, and simulation from physical evidence.
- Establish novelty through literature review and independent reproduction, not a compelling visual or numerical coincidence.

[Bounded research improvement protocol](../research/RESEARCH_LOOP.md) · [Scientific architecture](../SCIENTIFIC_ARCHITECTURE.md)

No unattended research jobs or paid infrastructure are required.

## Repository guide

| Path | Purpose |
|---|---|
| [LAB.md](../LAB.md) | Black-box interface, run commands and evidence records |
| [REALITY.md](../REALITY.md) | Evolving research program |
| [SCIENTIFIC_ARCHITECTURE.md](../SCIENTIFIC_ARCHITECTURE.md) | Six divisions and verification gates |
| [experiments/](../experiments/) | Reproducible simulations and inference algorithms |
| [research/](../research/) | Derivations, negative results and evaluation reports |
| [research/results/](../research/results/) | Archived numerical evidence |
| [hardware/n1/](../hardware/n1/) | Ideal nonlinear RC model |
| [docs/](../docs/) | Browser workbench and research figures |
| [CURRICULUM.md](../CURRICULUM.md) | Learning path |

## Scientific starting points

- Lenggenhager et al., *Simulating hyperbolic space on a circuit board*, Nature Communications 13, 4373 (2022). [Paper](https://doi.org/10.1038/s41467-022-32042-4) · [Original data](https://doi.org/10.3929/ethz-b-000503548).
- Dey et al., *Simulating Holographic Conformal Field Theories on Hyperbolic Lattices*, Physical Review Letters 133, 061603 (2024). [Paper](https://doi.org/10.1103/PhysRevLett.133.061603).
- O'Clery et al., *Observability and coarse graining of consensus dynamics through the external equitable partition*, Physical Review E 88, 042805 (2013). [Paper](https://doi.org/10.1103/PhysRevE.88.042805).

These are scientific foundations and replication targets, not claims of reproduction or endorsement.

## Contribute

Independent replication, rigorous counterexamples, stronger controls and experimentally justified circuit designs are welcome. Include exact code version, parameters, units, seeds, raw observations, test conditions and known limitations.

**The objective is not to assign a hidden structure to every observation. It is to determine what the evidence actually establishes.**

The independent challenge harness now reports frozen V1/V2, linear and simpler model baselines, zero-predictor errors and signal size. Low-signal cases where zero passes are reported separately from informative retention; no independent score is yet available.

## HOLOS IDENTIFIABILITY — conditional geometry

[IDENTIFIABILITY 001–002](../research/024-identifiability.md) separates predictive theory discovery from geometric bounds over compatible systems. In an eight-block ring/torus family, unprobed blocks remain invisible to observed ports; known block families and calibrated local resolvents give conditional global intrinsic spectral-dimension intervals. All 12,288 enumerated interval checks contain truth, but the four-reading separation-aware policy is equivalent to a fixed best-frequency distinct-port policy. Joint LP spectral-ratio bounds narrow all eight tested global-resolvent intervals by 11.1–74.6%, with all truths covered; many remain wide. Global and local measures are not interchangeable. Unknown-law independent scoring remains pending; the frozen THEORY engines have not been retuned.

## Observability consolidation — executable finite-family partitions

[Observability calculator and two-sided result](../research/025-observability-calculator.md) · [Core](../geometry/observability.js) · [Refinement archive](../research/results/observability-001.json)

Under the existing eight labeled hidden-block model and certified local interactions, hub-only access yields one cell of 256 assignments. Each distinct hidden block doubles the exact partition: k observed blocks give 2^k cells of size 2^(8-k). Eight are necessary and sufficient for full identification in this family. Both original four-port schedules yield 16 cells of 16; their bounded-error compatible-set replay reproduces the original interval widths. Exact equivalence and bounded-error compatibility are separate concepts. All eight prior global spectral intervals have arithmetic endpoint certificates under their stated assumptions, with median width reduction 22.3%. These are conditional model-family results, not an independent unknown-mechanism score or a hardware demonstration.

## MEMBERSHIP 001 — unknown labels versus physical sites

[Two-block pilot](../research/026-membership.md) · [Calculator](../geometry/membership.js) · [Evidence](../research/results/membership-001.json)

For two nine-site ring/torus blocks, unknown descriptive labels add no geometric ambiguity. Across 97,240 physical membership/type worlds, two distinct local addresses can belong to the same region. Worst-case torus-count diameter remains one after two readings (versus zero with known membership); ten distinct diagonal sites are necessary and sufficient for the target count in this restricted family. The finite-time spectral dimension is reported separately and is nearly degenerate at t=1 for these small graphs. No unknown internal orderings, cross-port interactions, adaptive advantage, independent challenge score or hardware validation claimed.
