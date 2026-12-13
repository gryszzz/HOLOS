# Experiment 002 — Synthetic I/Q modulation recognition

## Engineering question
Can a hyperbolic recurrent network classify digital modulation under noise more accurately than an equally sized degree-preserving control and a conventional signal-statistics baseline?

Run `node experiments/rf_benchmark.js`. No dependencies or external data are required.

## Protocol
- Four equally represented classes: BPSK, QPSK, 8PSK, 16QAM.
- 64 independent complex symbols per frame, ideal symbol timing, unknown constant random carrier phase, complex additive Gaussian noise.
- Nominal SNR: -5, 0, 5, 10, 20 dB. Constellations have unit expected symbol energy.
- Three independent seeds (71–73); 480 training and 640 disjoint test frames per seed. Each SNR has 128 test frames per seed.
- Both reservoirs use 29 vertices, 63 edges, identical per-node degree and input weights, and the same leaky tanh dynamics. The control is connected and rewired by degree-preserving edge swaps.
- Features are time-averaged state, squared state and fourth power (87 features). Conventional baseline uses eight normalized amplitude/complex-moment features, invariant to global carrier rotation.
- Same standardized ridge readout algorithm, regularization 10, trained on training data only. No hyperparameter tuning.
- All methods see the same test frames for each seed.

## Results (accuracy, pooled across three seeds)

| SNR (dB) | Hyperbolic | Rewired | Statistical baseline |
|---:|---:|---:|---:|
| -5 | 27.08% | 27.60% | 28.91% |
| 0 | 28.91% | 33.33% | 46.61% |
| 5 | 47.14% | 48.70% | 75.26% |
| 10 | 55.21% | 53.91% | 76.82% |
| 20 | 62.76% | 61.72% | 76.56% |
| Overall | 44.22% | 45.05% | 60.83% |

Chance accuracy: 25%. Total test frames: 1,920 per method. The executable also reports class confusion matrices and per-seed results.

## Interpretation
The tested hyperbolic reservoir does not outperform its rewired control overall and underperforms the simpler statistical baseline. This is evidence against promoting this particular configuration to hardware, not proof that all hyperbolic computation is ineffective.

This is a synthetic symbol-rate pilot, not a real RF waveform benchmark. There is no pulse shaping, timing uncertainty, multipath, frequency offset, RF front end, or independent measured dataset. The baseline is not state of the art and the feature budgets differ; the test is a useful engineering comparison, not a confirmatory statistical study. The test data have now been examined; any improved model needs fresh held-out data. No power or latency measurements were made. No hardware was built.

## Next design gates
1. Evaluate phase-invariant feature transformations and nonlinear dynamics on development data; use a separate, untouched final evaluation dataset.
2. Compare against stronger cumulant and conventional DSP classifiers, multiple rewiring controls and matched feature/readout budgets. Report paired confidence intervals, operation counts and latency.
3. Move to simulated oversampled pulse-shaped signals, channel impairments and independently collected or public labeled I/Q data.
4. Hardware go/no-go: require a repeatable accuracy or resource advantage under predefined conditions before scaling the circuit. For any physical energy/latency claim, measure the entire signal path (input conversion, circuit, output conversion and readout) against a suitable digital baseline.
5. Independently validate the LC solver with SPICE before building a low-voltage physical prototype. The present nonlinear digital reservoir is not implemented by the linear LC netlist.

## Related work
Dgani and Cohen, *Efficient Cumulant-Based Automatic Modulation Classification Using Machine Learning*, Sensors 24(2), 701 (2024), https://doi.org/10.3390/s24020701. Our moment baseline is simpler and is not a reproduction of that paper.
