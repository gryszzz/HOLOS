# Experiment 006 — Geometry controls and component drift

Run node experiments/geometry_controls.js. Follow-up to experiment 005. Six new seeds 451–456, 160 training and 240 test input pairs each. Same inputs, sensor IDs, noise draws and readout algorithm within each seed. Compare 29-node, 63-edge hyperbolic linear and nonlinear graphs with a nonlinear degree-preserving rewired graph and two independently randomized nonlinear controls preserving exact shortest-path distances from both input ports to every vertex. Distance-matched controls replaced 33–43 of 63 original edges; degree and distance invariants checked. They do not match all graph properties, e.g. path multiplicity, clustering, spectra or physical wiring.

Euler step 0.025, times 0.5, 1.5, 4. Cubic coefficient 2 for nonlinear models; constant bias 0.6. Same affine ridge decoder as experiment 005. Absolute Gaussian sensor noise SD 0, 0.0001, 0.001. Drift scenario: one fixed independent per-node leakage coefficient in [0.95,1.05] per seed, same across architectures. Train at nominal values and test at perturbed values. Calibrated scenario subtracts a noiseless perturbed zero-input response and adds the nominal zero-input response, keeping the trained decoder unchanged. This is idealized calibration, not physical measurement.

Mean per-seed test R² (1 exact, negative worse than test-mean prediction):

| Architecture | Nominal, no noise | Nominal SD 0.0001 | Nominal SD 0.001 | Drift + calibration, no noise | Drift + calibration SD 0.0001 |
|---|---:|---:|---:|---:|---:|
| Hyperbolic nonlinear | 0.725 | 0.367 | -0.157 | 0.678 | 0.352 |
| Rewired nonlinear | 0.606 | 0.293 | -0.143 | 0.535 | 0.264 |
| Distance-matched 1 | 0.544 | 0.308 | -0.161 | 0.525 | 0.302 |
| Distance-matched 2 | 0.545 | 0.280 | -0.164 | 0.508 | 0.278 |
| Hyperbolic linear | -0.031 | -0.102 | -0.217 | -0.031 | -0.113 |

Uncalibrated drift is catastrophic: hyperbolic nonlinear R² -691.655 without sensor noise. All nonlinear methods fail at highest tested noise even after calibration. The hyperbolic nonlinear model beats all three nonlinear controls in 5/6 seeds at zero noise. The direct digital product remains exact when inputs are accessible.

For a representative input pair, halving the Euler step from .05 to .025 and from .025 to .0125 approximately halves max voltage differences; this is a spot check, not global convergence. The mean nonlinear interaction contrast F(1,1)-F(1,0)-F(0,1)+F(0,0), max absolute across 24 readouts, is 0.00133346 at dt .025 and 0.00132351 at dt .0125 for the hyperbolic model. Linear interaction contrast remains at floating-point roundoff. Independent integrator and physical validation remain pending.

Interpretation: topology affects the useful nonlinear features even when port distances and degrees are matched. The six realizations remain exploratory, without a preregistered confirmatory protocol, independent reviewer, confidence interval or systematic topology sweep. Calibration improvement is a post-hoc analysis on the same test cases, not independent confirmation. It assumes stable drift and exact baseline observations. Test noisy calibration, independent drift draws, gain variation, and independent solver before a circuit is commissioned. No manufacturing, energy or speed claims.
