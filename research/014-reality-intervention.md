# REALITY 008 — Underlying, observable and effective reality

## Framework

An underlying model M includes a state space, internal structure, dynamics and initial-state assumptions. An observation protocol P specifies permitted interventions, readout, time horizon and noise. Observable reality is the collection of output laws under P, not simply one measured trajectory. Two models M and N are P-equivalent if their output laws agree for every allowed experiment. An effective model is a predictive representation of that observable behavior, possibly a reduced quotient or a minimal realization. It need not be unique. Exact equivalence is distinct from finite-data practical indistinguishability. This terminology organizes established system-identification and observability concepts; it is not a new theory of the universe.

## Experiment

Reuse REALITY 007's three connected 20-node, 44-edge unweighted graphs with identical labeled degrees, eight observed vertices and 12 hidden vertices (12-cycle, two 6-cycles, four triangles). The hidden cell is connected uniformly to observed nodes 0 and 4. The original diffusion is dx/dt=-Lx+Bu with zero initial state, B injecting into the observed nodes; y=B^T x. For real positive Laplace parameter s, G(s)=(sI+L)^(-1). Evaluate its 36 distinct reciprocal observed transfer entries at s=.1,.3,1,3,10 (180 features; these are real Laplace evaluations, not sinusoidal frequency samples). The code's field 'frequencies' denotes these s values.

Compare nonnegative extra damping e in {0,.001,.003,.01,.03,.1,.3,1,3,10}: (a) uniform on all hidden vertices, (b) on observed vertex 0, (c) at hidden vertex h=8 only. The first two preserve the common equitable partition and hence exact observed equivalence. The third changes the access/intervention assumptions; it is not achievable solely through the original observed input ports.

## Analytic prediction

Using the Sherman-Morrison identity for local damping, the new observed transfer is

G'_BB = G_BB - e v v^T/(1+e a), with v=G_Bh and a=G_hh.

For the three worlds, G_BB and v are shared by the invariant partition, but a may differ. Thus for two worlds A and B,

G'_BB,A - G'_BB,B = e^2 v v^T (a_A-a_B)/[(1+e a_A)(1+e a_B)].

The first-order response contains no distinguishing information; weak local damping reveals the hidden differences quadratically, provided the diagonal Green functions differ. This is a consequence of known matrix identities and quotient dynamics, not a novelty claim or a universal law of observation. A symmetry-breaking intervention does not guarantee unique reconstruction of arbitrary networks.

## Executed results

Run node experiments/reality_intervention.js (no dependencies). Direct Gauss-Jordan inversion versus rank-one expression agreed within 2.73e-15 maximum absolute entry error. Baseline and common cross-response differences are <=4.45e-16. Uniform and observed-node controls remain equivalent to roundoff throughout the tested range (maximum entry discrepancy <=1.56e-15).

The hardest pair, one cycle versus two cycles, has L2 distance across the 180 features 2.209e-10, 2.179e-8, 1.909e-6, 1.836e-4 at e=.001,.01,.1,3. For e=.001 to .003, all three pairwise log-log exponents are approximately 1.997, consistent with the analytic weak-perturbation limit 2. At stronger damping the denominators reduce the exponent.

For classification, exact templates for the three known graphs and known damping are used, adding independent Gaussian noise to each of the 180 features; nearest Euclidean template, 300 trials per family, seed 3301 reused across conditions. No training or selection from observed test labels. Chance is 1/3. Results:

| Local damping | SD 1e-6 | SD 1e-5 | SD 1e-4 |
|---:|---:|---:|---:|
| .03 | 69.67% | 49.22% | 34.33% |
| .3 | 100% | 82.00% | 68.78% |
| 3 | 100% | 100% | 87.78% |

The three deterministic model families and ideal templates are not 900 independent graph realizations. Classification is a restricted hypothesis test, not blind topology reconstruction. No calibration errors, unknown intervention strength, correlated measurement noise or physical instrumentation costs included. No physical experiment or external solver check. [Full numerical records](results/reality-008.json).

## Next challenge

Construct near-equivalent and additional equivalent models; vary hidden topology, weights and intervention location. Derive distinguishability bounds with model uncertainty and realistic measurement budget; explicitly identify whether an allowed operation breaks the invariant subspace. Compare separate solver and experimental RC fixture; design accessible symmetry-breaking controls only when the physical coupling is defined. Do not infer actual extra dimensions, continuum curvature or holography from this classical example.

Literature: O'Clery et al., Observability and coarse graining of consensus dynamics through the external equitable partition (2013), https://doi.org/10.1103/PhysRevE.88.042805 ; Schaub et al., Graph partitions and cluster synchronization in networks of oscillators (2016), https://doi.org/10.1063/1.4961065 ; minimal state-space realization overview https://www.sciencedirect.com/science/article/pii/S0377042700003411 .
