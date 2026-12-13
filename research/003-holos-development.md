# HOLOS V1–V4 development record

## V1 — Phase-invariant signal recognition

Run `node experiments/rf_invariant.js`. Fresh seeds 181–183; each seed has 480 training and 640 separate test frames, using the same four balanced classes and SNR levels as Experiment 002. All methods use the same frames within a seed. The new input uses log amplitude and cosine/sine harmonics (1, 2, 4, 8) of adjacent-symbol relative phase. A fixed global phase cancels from the complex product. The nonlinear readout comparison includes a degree-matched rewired control, and a zero-coupling control retaining each node's own leaky state. The direct baseline combines existing moments with averages and mean squares of the transformed inputs.

| Method | Pooled accuracy |
|---|---:|
| Raw hyperbolic reservoir | 43.125% |
| Invariant hyperbolic reservoir | 58.333% |
| Invariant rewired reservoir | 58.542% |
| Invariant no-coupling reservoir | 59.844% |
| Conventional moments | 62.552% |
| Direct moments + invariant features | 70.573% |

The improved feature representation helps, but network coupling has not shown a benefit. This is a fixed-design synthetic pilot, not a state-of-the-art or hardware benchmark. The transformed model uses more input channels, and there is no identical-feature-budget conventional comparison. Future work should evaluate temporal channels and stronger classifiers on untouched data, using paired uncertainty intervals. Do not tune using these test seeds.

## V2 — Electrical validation

Run `python validate_circuit.py` with NumPy. Independent capacitor stamping and eigenmode assembly agree across 181 logarithmic frequencies for each of four geometries ({3,6} and {3,7}, radius 1 and 3). Worst relative complex-voltage disagreement: 1.45e-13 (approximately); worst KCL residual: 5.16e-21 A. The code writes CSV sweeps, R1 netlist and BOM to validation_outputs/.

Both solvers describe the same ideal linear circuit and reuse the same lattice generator. This is not independent SPICE validation. ngspice was not installed in the local environment, so no SPICE run occurred. The circuit is not an electrical realization of the nonlinear reservoir. Next: compare complex impedance with independent SPICE, include source/probe loading, capacitor and inductor tolerances, and characterize measured components.

## V3 — R1 physical prototype proposal

Eight-node radius-one hyperbolic LC research network: 14 edge capacitors (100 nF), seven equivalent boundary capacitors (400 nF each; realizable as 28 parallel 100 nF parts), eight 10 mH inductors and eight 10 ohm series resistors. Use an isolated, current-limited low-voltage source; model actual source resistance and instrument impedance. Choose component ratings and measure inductor winding resistance, Q and self-resonant frequency; do not treat this idealized list as PCB-ready. Begin with a one-node calibration fixture, verify input current and complex response, then expand to R1. Compare repeated sweeps and tolerances before increasing node count.

No physical parts were purchased or assembled. R1 is a linear response demonstrator, not an RF classifier. An actual nonlinear circuit architecture and its input/readout electronics must be separately designed and verified before acceleration testing.

## V4 — End-to-end measurement protocol

Proposed engineering target, not a measured achievement: on a predefined independent dataset, preserve classification accuracy within one percentage point of a strong digital baseline and achieve at least 2x lower mean energy per classification, or a separately predefined latency advantage. Evaluate uncertainty and repeated trials before accepting a claim. This is a suggested project target, not a universal standard.

Use identical input frames, expected labels, precision requirements and decision boundaries. Include all incremental or all total energy consistently (prefer total system energy with the measurement boundary explicitly defined), including input conversion, nonlinear circuit, output conversion, digital readout and control overhead. Measure time from frame availability to prediction completion, with identical batching and warmup policy. Integrate measured supply voltage times current over the same interval, record instrument sampling rate and calibration, and repeat independent runs. Archive raw traces, measurement conditions, power boundaries and hardware versions.

Create two CSV files with header `frame_id,expected,predicted,latency_us,energy_uj`; use actual calibrated measurements only. Run `python compare_hardware.py baseline.csv prototype.csv`. The comparator checks matched frames and labels and returns accuracy, median and p95 latency, mean energy, and ratios. Synthetic unit checks passed; it does not collect measurements, verify calibration, or calculate confidence intervals. No physical performance data exist yet.

## Status

V1: exploratory software results, no demonstrated topology advantage.
V2: numerical cross-check passed; independent SPICE and nonlinear implementation pending.
V3: prototype export available; not assembled.
V4: measurement protocol and comparator available; no physical measurements.

Do not scale hardware investment until the selected architecture demonstrates a credible resource or accuracy advantage.
