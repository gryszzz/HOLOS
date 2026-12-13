# Research curriculum

Mastery means being able to derive the model, implement it independently, predict an outcome, test it, and explain why the result might be wrong. AI assistance does not replace these checks.

## Start here

```sh
python experiment.py
python -m pip install numpy
python labs.py
```

The second command installs NumPy in your current Python environment; a virtual environment is recommended. The third creates two WAV files and two illustrative SPICE netlists in lab_outputs/. No remote services or paid CI are required.

## 1. Geometry and numerical methods
Study regular triangular tilings {3,6} and {3,7}, graph distance, and the Poincare disk. Derive the ring-size recurrence and verify it against experiment.py. Compare Euler diffusion at smaller time steps with an analytical matrix exponential. Distinguish graph connectivity from a continuous metric.

## 2. Spectra and wave mechanics
In labs.py, the grounded operator is L=qI-A, where A is the adjacency matrix and missing neighbors are fixed at zero. Contrast it with the ungrounded degree-minus-adjacency operator used for diffusion. Explain eigenvalues and eigenvectors; derive u''=-Lu, and verify conserved wave energy. Extend to metric coordinates and reproduce published spectral ordering and geodesic measurements before calling this a reproduction.

## 3. Boundary inverse problems
For a known geometry, solve Lx=s and measure outer-ring entries. The resulting transfer matrix H maps interior sources to boundary voltages. Our single-source classifier compares candidate responses using Euclidean distance. Explain rank, null space, measurement noise, and why arbitrary simultaneous sources may not be identifiable. Extend to unknown source amplitude, held-out noisy measurements, multiple sources, and topology uncertainty.

## 4. Audio and signal processing
Listen to the generated WAV files. Derive modal resonance frequencies and weights; change damping and input/pickup positions. Compare equal-size topologies, CPU time, decay spectra and audibility. Then develop a real-time C++ audio engine only if useful.

## 5. AI and analog computing
The inverse classifier is a simple deterministic baseline, not a trained neural network or hardware accelerator. Next implement a temporal reservoir with a trained linear readout on held-out waveform classes. Compare against direct digital features, random degree-matched graphs, and flat networks at matched resources. Measure accuracy, latency, and uncertainty. Hardware power savings must be measured on real hardware.

## 6. Hardware
For equal edge capacitance C and shunt inductance L_ind, the ideal resonant frequencies are f=1/(2*pi*sqrt(L_ind*C*lambda)), for positive eigenvalues lambda of the grounded graph operator. The generated netlists use illustrative values (100 nF and 10 mH) and series loss. Simulate in SPICE, check resonant modes and tolerances, then build and calibrate a small isolated low-voltage prototype. Netlists have not been SPICE-run or physically verified.

## 7. Research and reproducibility
Preregister a measurable hypothesis, define comparison budgets, report raw data, seeds, software versions, negative findings and uncertainty. Use separate holdout data for final evaluation. Ask an independent reviewer to reproduce the results. Do not infer properties of actual spacetime from an analog model.

## First local starter-lab run

| Quantity | Flat | Hyperbolic |
|---|---:|---:|
| Radius 3 nodes | 37 | 85 |
| Grounded eigenvalue minimum | 0.650817 | 1.308160 |
| Grounded eigenvalue maximum | 8.681331 | 9.742164 |
| Ideal LC frequency range (Hz) | 1708.2–6238.7 | 1612.5–4400.4 |
| Boundary transfer rank / interior count | 12/19 | 21/29 |
| Boundary sensors | 18 | 56 |

Single unit-source localization was 100% for each topology at the three simulated relative noise levels (0, 1%, 5%) with one seeded draw per source per level. This is a narrow synthetic test using the same known forward model for prediction; it does not establish generalization or an advantage. Equal graph radius does not mean equal node count, degree, sensor count or resource cost. The local lab run verified charge conservation, positive grounded eigenvalues, eigenvector residuals, conserved wave energy and noiseless single-source identification. Audio files were generated but not listening-tested. SPICE files were generated but not simulator-tested.

## Primary reference

Lenggenhager et al., Simulating hyperbolic space on a circuit board (2022), Nature Communications 13, 4373. https://doi.org/10.1038/s41467-022-32042-4

The published experiment measured spectral ordering and wave propagation. Our starter labs share the grounded graph operator and ideal circuit architecture, but do not yet reproduce the original measurements.
