# HOLOS INSTRUMENT — multi-port acquisition and calibrated observation

## Status

Executable synchronous JavaScript instrument abstraction and ideal RC simulator. Offline capture interchange is implemented. No live instrument is connected, no physical readings have been collected, and no instrument-specific electrical safety or timing validation exists. The next step is a specific low-voltage fixture and independently validated instrument adapter.

## Run

From the repository root, with Node.js and no extra packages:

```sh
node instrument/holos_instrument.js > instrument-001.json
node instrument/capture.js > instrument-002.json
node instrument/capture.js --plan > plan.json
# Replay an independently acquired capture in the documented format:
node instrument/capture.js --replay capture.json > evidence.json
```

The first two commands run verification pilots. The third exports an abstract acquisition plan; it does not energize any instrument. The fourth is offline analysis, not a hardware connection.

## Reference backend and acquisition contract

The current backend represents a symmetric positive resistor-capacitor network driven by ideal voltage sources through equal 10 kΩ resistors, with all accessible ports continuously terminated in those resistors (inactive sources set to zero). State equation C dv/dt = -Gv + gBu. Nodes have shunt leakage and randomized capacitances near 100 nF. DC pulse runs reset the simulated state to zero. AC observations are ideal steady-state complex voltage phasors with zero-phase real input and peak voltage convention. These are specific simulator assumptions, not automatically true of a real source or device.

A synchronous adapter exposes:

```js
{
  kind: "simulation", // or a truthful external instrument provenance
  ports: ["P0", "P1", "P2", "P3"],
  error: 0.00000201, // justified absolute raw voltage error bound
  acquire(request) { /* return ordered raw observations */ }
}
```

See the simulator in [holos_instrument.js](holos_instrument.js) for executable examples. A session enforces per-reading cost, finite arguments, distinct known ports, a fixed numeric envelope and response shape. Invalid/malformed backend responses close the session, and failed calibration is atomic. This is application-layer validation, **not a physical interlock**. Adapters must separately implement fail-safe output disable, compliance, isolation, safe termination and hardware limits. No driver currently invokes physical acquisition.

| Request | Fields | Raw return |
|---|---|---|
| reference | kind, read, channel (dc/i/q), value (-.5 or +.5) | one {port,channel,value} per read port |
| ac | kind, hz, drives [{port,v}], read | I then Q {port,channel,value} per read port |
| pulse | kind, drives [{port,v,start,stop}], times, read | {port,channel:"dc",time,value} in time-major then port order |

Units V, seconds, Hz. Software envelope: absolute programmed amplitude <=0.5 V, 10–2000 Hz, 0–0.05 s pulse times, at most eight accessible ports and 2000 sample times per request. These are chosen simulator limits, not a claim that those settings are safe for arbitrary equipment. Use only a purpose-built isolated low-voltage passive test fixture after competent bench review; do not connect unknown live circuits, mains, batteries or high-energy equipment to this prototype.

## Calibration and uncertainty

Each DC, I and Q channel has two ideal known reference values (-.5 V and +.5 V). For measured endpoints m-,m+, estimate gain g=m+-m- and offset b=(m++m-)/2. With common raw absolute error bound e and exact reference values, true gain lies in g±2e and offset in b±e. Reject unresolved nonpositive gain. A later raw voltage y is corrected by (y-b)/g; evaluate the four corners of the allowed numerator and positive denominator ranges to enclose the corrected voltage. This conservative treatment does not assume independent gain/offset errors. It requires stationary affine channel distortion, exact reference values and known error bound; real reference uncertainty, source amplitude uncertainty, phase/timing uncertainty, loading, drift and correlated errors are not covered. AC I/Q calibration here is scalar-per-component; cross-channel phase leakage is not modeled. Physical calibration must include those effects and independent traceability before calling intervals calibrated for hardware.

## Capture interchange

`holos.plan.v1` lists an ordered sequence of requests. External measurement software may produce `holos.capture.v1` with:
- units exactly "V,s,Hz"; ports matching the plan
- finite nonnegative error bound, with documented justification
- provenance: origin ("simulation" or "external-capture"), instrumentId, calibrationNote
- records: ordered {request,raw} objects with raw response shapes as above

Example full synthetic capture and plan: [instrument-002.json](../research/results/instrument-002.json). Replay checks exact request order, provenance fields, response count, port/channel/time identities, finite readings and budget. It reproduces the same analysis path without direct hardware access. Provenance is self-reported, not cryptographically authenticated or independently verified; do not label a simulation as external data. The provided CLI replays the fixed four-port protocol, not an arbitrary plan. Custom sessions can use captureBackend() and their own matching request sequence.

## Experiment analysis

- AC sweep acquires each source-to-readout transfer, preserving I/Q and interval bounds.
- Reciprocity: disjoint reciprocal transfer-component intervals reject the specified reciprocal model and calibrated equal-source conditions.
- Timed pulse superposition: sum intervals from two independent input experiments before collecting the combined response. A disjoint combined interval rejects the specified linear time-invariant model plus calibrated observation/reset assumptions.
- Observer reports only violated necessary conditions; neither passing nor failing identifies a unique mechanism, topology, dimension or microscopic law.

## Verification and evidence

[INSTRUMENT 001](../research/results/instrument-001.json): eight randomized 12-node passive RC fixtures, four accessible ports, six frequencies, three timed pulse experiments, 312 scalar observations per fixture (24 reference + 192 AC + 96 pulse). 2,304/2,304 simulated nonreference voltage components fell in the stated calibration intervals. 576/576 reciprocity-component comparisons and 256/256 frozen superposition interval comparisons were consistent. 42 invalid input/budget/response/closed-session checks rejected. Independent analytic one-pole equations matched numerical AC and pulse outputs to 1.39e-17 V and 1.61e-14 V maximum absolute discrepancy respectively; multi-node RK4 step-halving difference 4.11e-13 V. These are simulation verification, not hardware precision or independent external validation.

[INSTRUMENT 002](../research/results/instrument-002.json): 21 ordered requests, 216 scalar readings, exact simulated capture/replay ledger match. Negative control results: asymmetric linear transport produces 34 reciprocity violations and zero superposition violations; a deliberately non-affine pulse readout produces zero AC reciprocity violations and 14 pulse superposition violations. These do not uniquely diagnose the internal source of an anomaly. Five invalid capture cases rejected. Same implementation generates and analyzes much of the data; external replication remains necessary.

## Development gates

1. Specify actual DAC/source, ADC/oscilloscope, switching topology, grounding and output-disable behavior before implementing hardware adapter.
2. Characterize references, source voltage at fixture, phase/time alignment, loading and noise independently; revise error model.
3. Reproduce one- and two-cell circuits with a separate solver and actual measured results.
4. Test blinded multi-port fixtures and pre-register predictions; compare against simple system-identification baselines.
5. Integrate with geometry and theory inference, explicitly carrying identifiability assumptions and realistic acquisition cost.

No new physical law or experimental hardware validation is claimed.

## Unified laboratory and reference verification

[HOLOS LAB v2](../lab/README.md) uses this instrument interface. Reference requests also accept zero volts for end-of-run verification; initial calibration still uses endpoints. Verification checks -0.5, 0, +0.5 across DC/I/Q, invalidating a run if the stationary affine model fails those tests. This is not a guarantee against all drift or a physical interlock. Session requests and returned observations are copied to protect archived evidence from caller mutation. AC sweep helper requires strictly positive normalization voltage.
