# REALITY 001–002 — Observational equivalence and hidden laws

## Question

Can boundary observations determine the hidden physical realization, or only an equivalence class of effective dynamical laws? This is an intentionally elementary classical RC inverse problem, not a quantum-gravity or AdS/CFT simulation.

## Model

Three clamped boundary terminals, conductances g=(1,2,3), G=sum(g)=6. World A is a direct resistor triangle with edge conductances g_i*g_j/G. World B is a star with one hidden capacitive node, connected to terminal i by g_i and with capacitance C=G*tau. World C consists of two independent hidden stars: conductances w*g_i and (1-w)*g_i, capacitances w*G*tau and (1-w)*G*tau. World D uses the same split conductances but distinct time constants tau1 and tau2 (capacitances w*G*tau1 and (1-w)*G*tau2). All conductances and capacitances are positive; units are normalized.

Each has the same static Dirichlet-to-Neumann matrix D=diag(g)-gg^T/G. For stars with zero initial state, Laplace-domain terminal admittance is Y(s)=diag(g)-(gg^T/G)*sum_k w_k/(1+s*tau_k). Equal time constants make the weighted sum exactly 1/(1+s*tau), independent of the number of parallel hidden stars. Hence B and C have the same transfer function for arbitrary boundary voltage waveforms under zero initial conditions. C has a hidden difference mode that cancels in weighted boundary current and cannot be excited by common boundary drive. This is a concrete classical example of non-identifiability, not a new theorem or evidence that our universe is holographic.

For a unit step at terminal 0, with other terminals clamped at zero, current entering terminal 1 is -(g0*g1/G)*(1-F(t)), where F(t)=sum_k w_k exp(-t/tau_k). Triangle has F=0 for t>0. The benchmark assumes known static normalization, zero initial states, known noise SD and this restricted family of step-response laws.

## Inference protocol

Fit effective orders zero, one and two to 10 noisy time samples; select by SSE/sigma^2 plus k log(10), with parameter counts 0,1,3 (BIC-style heuristic, not a rigorous singular-model evidence calculation). Predict 11 separate time samples and compare to noise-free model truth. For each of three noise levels, 240 worlds (60 per generator family) have fresh randomly drawn parameters and measurement noise within a seed. Same world draws across noise levels; not 720 independent structures. Model fitting never sees the generator label or true time constants. It is given the candidate functional families, not an unrestricted AI discovering physics from scratch. The correct label is effective response order (0,1,1,2), NOT the number of hidden physical nodes.

## Iteration and results

Run:
```sh
node experiments/reality_boundary.js
node experiments/reality_boundary_v2.js
```
No dependencies. V1 uses a log parameter grid, seed 1101. At noise SD .002 it correctly selects order for only 154/240 worlds, despite low prediction error. A coarse single-mode grid gives artificial incentive to fit an extra mode. V2 retains the grid initialization and adds bounded continuous coordinate refinement of time constants, seed 1201. Original code/results preserved.

| Noise SD | V1 correct effective order | V2 correct effective order | V2 held-out time prediction RMSE |
|---:|---:|---:|---:|
| .002 | 154/240 (64.17%) | 238/240 (99.17%) | .0006853 |
| .01 | 236/240 (98.33%) | 237/240 (98.75%) | .0034303 |
| .03 | 236/240 (98.33%) | 238/240 (99.17%) | .0096870 |

Different seeds mean this is an exploratory follow-up, not a paired estimate of algorithm improvement. Normalized response RMSE is averaged over held-out time points and worlds before taking the square root. At real Laplace samples 0,.01,.1,1,10,100 the equal-time one/two-star admittance matrices agree to 2.22e-16; the identity follows algebraically for all s where defined. No physical or external numerical verification performed.

[Original raw data](results/reality-001.json) · [Refined raw data](results/reality-002.json).

## Next research gates

1. Independent implementation using matrix ODE solvers, random boundary drives and complex frequency response; verify the analytic identity and identify equivalent realizations.
2. Test near-degenerate relaxation times, unknown DC normalization, colored noise, bandwidth and unknown model families. Report false mode discoveries, predictive uncertainty and abstention.
3. Build a separate challenge for hidden metric inference across finite flat, hyperbolic, hierarchical and rewired graphs, controlling volume, degree, port layout and finite-size effects. Compare heat kernels, spectra and multiport dynamics; do not equate effective spectral dimension with actual spacetime dimensions.
4. Reproduce the published curved-circuit spectra and geodesic observations with their original conditions, then nonlinear boundary correlators. Archive paper-derived predictions, units and deviations. A novel effect needs prior-literature review and an independent reproduction.

References: Lenggenhager et al. (2022), https://doi.org/10.1038/s41467-022-32042-4; Dey et al. (2024), https://doi.org/10.1103/PhysRevLett.133.061603. These motivate the research direction; neither is reproduced by this RC toy experiment.
