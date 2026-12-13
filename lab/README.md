# HOLOS LAB v2 — Shared instrument-driven investigation

## Quick start

Node.js, no third-party packages. From repository root:

```sh
node lab/unified.js --simulate > evidence.json
node lab/unified.js > benchmark.json
node lab/unified.js --plan > acquisition-plan.json
node lab/unified.js --replay capture.json fixed > replay-evidence.json
```

The first command runs one simulated investigation, the second runs the verification benchmark, and the third exports a fixed four-port acquisition plan (34 requests, 508 scalar readings). The last command analyzes a matching independently acquired capture offline. For an adaptive capture, use policy `active`; acquisition must have followed the same decisions and exact request sequence. See [instrument interface and capture format](../instrument/README.md) and the example capture in [unified-001.json](../research/results/unified-001.json). The plan does not operate hardware. No live adapter or instrument is installed.

## Backend-independent protocol

`investigate(session, {policy: "active" | "fixed"})` accepts the public instrument session; it never reads the simulator's topology, parameters or hidden state. The session supplies ports, calibrated interval-valued observations, a budget and reference checks. Both simulation and capture replay implement this contract. All divisions contribute to the same ordered evidence record (holos.unified.v1). It includes requests, raw and corrected values, candidate predictions frozen before the corresponding observation, failures, selection decisions and unresolved claims.

| Division | Implemented operation | Scope |
|---|---|---|
| GEOMETRY | Pairwise interval bounds for Euclidean distance between measured boundary transfer signatures | Observable response pseudometric, not graph distance or global curvature/dimension |
| PHYSICS | Reusable discrete step-response operator and multi-input delayed-pulse forecasts | Conditional zero-state linear time-invariant (LTI) effective model, not unique microscopic law |
| OBSERVER | Reciprocity and superposition consistency, calibration gating, explicit unresolved properties | Finite necessary-condition tests under source/measurement assumptions |
| DISCOVERY | Rank candidate multi-port pulse experiments by separation from a memoryless comparator relative to prediction interval width | Heuristic, not optimal information gain or physical cost optimization |
| HOLOGRAPHY | Boundary transfer reconstruction and frozen forecast at an unsampled frequency/input combination | Classical restricted transfer inference only; no published-model replication |
| MATTER | Calibration, reference recheck, acquisition and comparison against frozen predictions | Simulated backend and offline capture only; no physical measurements |

The original impulse-oracle law challenges remain independent historical benchmarks. They have not been rewritten to use voltage pulse semantics, which differ from their initial-state stimuli. General nonlinear, wave and microscopic-law inference are not solved.

## Effective time-domain theory

Measure the voltage response of every accessible port to a 0.25 V step at each individual source. All other sources have the same fixed termination as in the reference backend. The step starts from zero initial state and remains on during observation. Samples are on a 0.5 ms grid from zero through 8 ms. Divide by the known input voltage to obtain normalized step-response matrix S[k]. For rectangular drives of voltage u_i with start and stop indices a_i,b_i, predict

    y_j[k] = sum_i u_i (S_ji[k-a_i] - S_ji[k-b_i]).

Use zero for negative indices. Propagate intervals with signed scaling, subtraction and addition. Reuse the measured operator rather than collecting a separate response to every new combination. This is an exact construction for the stated LTI, fixed-termination, zero-reset assumptions on sampled times. It does not interpolate arbitrary time or guarantee prediction under nonlinearity, drift, time variation or uncertain source timing. No extrapolation beyond the measured step window is attempted. Conservative interval arithmetic does not assume independent calibration errors.

## Boundary-frequency and geometry analysis

Train transfer matrices at 30, 100 and 300 Hz. Test reciprocal components under equal ideal source impedances. Construct a port response pseudometric by concatenating I/Q output signatures for every training source and frequency, subtracting them pairwise and bounding each squared component before summing and taking square roots. It is a metric on the signature vectors and can assign zero distance to distinct physical ports. It does not identify physical distance.

Freeze a forecast at 180 Hz for a new simultaneous positive/negative input combination by log-frequency interpolation between 100 and 300 Hz. Compare with the nearest sampled frequency in log space (300 Hz). This forecast is empirical, not a mathematical uncertainty enclosure. The absolute pass tolerance is 0.005 V. An interpolation failure remains in the evidence record, not automatically a falsification of linearity.

## Calibration and evidence hardening

Reference acquisition now supports -0.5, 0 and +0.5 V. Initial calibration still uses endpoints; an end-of-run check uses all three values for DC, I and Q. If any check exceeds the conditional bound, invalidate the complete investigation and close the session. This detects tested changes but cannot establish calibration stability throughout a run or rule out phase leakage, transient drift or non-affine errors that happen to pass references. It assumes exact reference values and a justified raw error bound. Actual hardware requires independent characterization.

Instrument fixes include positive sweep amplitudes, fixture/port count validation, sparse array rejection, defensive copies of requests and measurements, stable session ports/error allowance, and atomic calibration. Evidence records are protected from ordinary caller mutation, not cryptographically authenticated. The numeric envelope is not a physical safety interlock.

## Benchmark

Eight randomized twelve-node symmetric RC fixtures, four ports, fixed calibration/error model, paired active and fixed policy. 508 scalar readings per run: 24 calibration, 272 time-domain training, 96 AC training, 72 pulse validation, 8 AC validation, 36 end-reference checks. No separate hardware time/energy accounting. Each policy validates two held-out delayed pulse combinations, nine times per combination, four output ports. Active and fixed select different scenarios; this is an exploratory comparison, not a paired comparison of prediction error on identical stimuli.

| Metric | Active | Fixed |
|---|---:|---:|
| Pulse interval comparisons consistent | 576/576 | 576/576 |
| Pulse prediction MAE | 1.613 µV | 1.621 µV |
| Memoryless comparator MAE | 13.503 mV | 10.742 mV |
| Unsampled-frequency MAE | 1.063 mV | 1.063 mV |
| Nearest-frequency comparator MAE | 4.006 mV | 4.006 mV |
| Frequency components within 5 mV | 64/64 | 64/64 |

Active selection increases separation from the memoryless comparator on the selected scenarios but does not demonstrate improved general prediction, reduced acquisition cost or optimal experiment design. These are numerical results with injected bounded noise, not measured hardware precision. The LTI reference model is aligned with the simulator by design.

Negative controls:
- Asymmetric linear transport: 34/36 reciprocity violations; 0/72 pulse violations.
- Non-affine pulse sensor: 0/36 reciprocity violations; 54/72 pulse violations.
- Injected 1 mV readout drift after calibration: end-reference check fails; entire run marked invalid-calibration, even though raw observations remain archived.

These controls distinguish types of incompatible observations, not uniquely their physical causes.

Exact replay matched the example's ordered events and summary, excluding backend provenance in the instrument record. Regression checks retained all 2,304 earlier calibration enclosure tests, 42 rejection tests and the previous capture replay. Additional runs supported 2, 3, 4 and 8 ports with costs 162, 312, 508 and 1752 scalar readings; one-port calibration was tested separately. The unified protocol requires at least two ports. No external replication. Functions were executed in the JavaScript evaluation environment; actual Node CLI invocation and live adapters were not separately tested.

[Full numerical results](../research/results/unified-001.json) · [Regression evidence](../research/results/unified-regression-001.json) · [Executable](unified.js)

## Next gates

Independent solver checks on multi-node transfer, process-isolated challenge generation, richer effective models with explicit out-of-family rejection, calibrated physical acquisition, realistic time/energy budgets, and original-data holographic replication. First hardware integration should use a reviewed isolated low-voltage passive fixture, not arbitrary live equipment. No autonomous jobs or paid compute are required. 
