# Experiment record 001: visual workbench and waveform recognition

## Numerical circuit workbench

The browser workbench implements ungrounded RC diffusion, grounded static boundary response and a separate lossy LC AC circuit. The LC solver uses complex nodal admittance with C=100 nF, L=10 mH, R=10 ohm, and a 1 microamp AC current input.

Initial numerical checks run on the same JavaScript core used in the workbench:
- Radius 3 node counts: 37 flat, 85 hyperbolic.
- RC charge conservation and outer-ring fractions after 10 steps: 0.3711037446 and 0.567447286.
- Noiseless single-source localization correctly identified all interior templates.
- LC single-node solution agreed with the analytical magnitude to within 1e-12 V.
- At 2300 Hz, maximum KCL residuals for the two radius-3 center-driven models were 5.06e-22 A and 4.10e-22 A.

These are numerical checks, not independent SPICE validation. Browser rendering and interaction have not been end-to-end tested. No hardware was constructed.

## Reservoir pilot

Run `node experiments/reservoir.js`. No packages or external services are needed.

Question: can a digital nonlinear recurrent network classify noisy synthetic waveforms, and does hyperbolic topology help versus a degree-preserving rewired graph?

Four classes: sine, square, triangle and sawtooth. Each example contains 64 samples with randomized phase and frequency (2–4 cycles per window) and uniform additive noise in [-0.35, 0.35]. Each seed uses 320 training examples and 200 separate test examples. The graphs have identical 29 nodes, 63 edges, per-node degree and input weights. The control uses randomized degree-preserving edge swaps and a connectivity check. Reservoir features are per-node time mean, mean square and final state; a standardized ridge readout is trained only on training examples. A conventional digital baseline uses mean, mean square and 16 Fourier power features with the same readout method.

| Seed | Hyperbolic | Rewired control | Digital spectrum |
|---|---:|---:|---:|
| 41 | 95.0% | 94.5% | 83.0% |
| 42 | 97.5% | 96.5% | 93.5% |
| 43 | 95.0% | 94.5% | 87.0% |
| Mean | 95.83% | 95.17% | 87.83% |

The hyperbolic and rewired reservoirs differ by only four correct predictions across 600 tests. These small synthetic experiments do not establish statistical significance or superiority over a well-optimized conventional DSP pipeline. The digital baseline has fewer features, and the ridge regularization is not independently tuned. No energy, latency or hardware acceleration measurements were made. This is a pilot, not a preregistered confirmatory study.

## Next verification gates

1. Browser smoke test on desktop and mobile.
2. Compare the complex admittance solver with independent ngspice sweeps and refine frequency sampling.
3. Test topology across more seeds, stronger spectral baselines, noise levels, held-out frequency ranges and resource-matched readouts; report confidence intervals and timings.
4. Design a small radius-1 LC prototype with component tolerances, instrument loading and an isolated low-voltage source; validate on bench before expanding.
5. Compare results against published experimental data before asserting replication.
