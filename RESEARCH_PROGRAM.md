# HOLOS research program

Purpose: investigate geometry as a computational design variable implemented by physical interactions. Not a new force, source of energy, or evidence of holographic spacetime.

| Division | First measurable target | Required comparison |
|---|---|---|
| CORE — geometric coprocessor | Accurate multi-input nonlinear feature maps under noise and drift | Direct digital arithmetic, uncoupled nonlinear cells, degree/distance matched controls |
| MATTER — programmable artificial matter | Design a tunable pass/stop band or wave-routing response | Same component budget, ordinary filters, measured bandwidth and loss |
| MEMORY — distributed analog memory | Recover stored patterns after partial erasure or component perturbation | Conventional attractor network, equal states/energy and capacity, retention/recall errors |
| BOUNDARY — boundary computer | Compute boundary operator and localize sparse hidden sources | Exact Schur complement, conventional sparse estimation, sensor and readout budgets |
| OPT — physical optimization engine | Solve a convex quadratic problem through stable electrical relaxation | Direct/iterative numerical algorithms, residual, settling time, energy; no general optimization claims |
| REALITY — artificial-space laboratory | Reproduce published hyperbolic spectra and propagation | Original data, correct boundary conditions, flat and alternative lattices |

## Shared verification gates

A. Define equations, units, intended physical realization, baseline, resource budget and success threshold before confirmatory runs. Separate development from held-out tests.
B. Compare topology, distances, dynamics and readout factorially. Include negative results and multiple independent graph and sensor realizations.
C. Measure numerical convergence with an independent solver. Version source and raw data, report uncertainty, and ask an independent researcher to rerun the experiment.
D. Include component tolerance, parasitics, drift, sensor noise and calibration overhead. Use independent SPICE models and a single-cell prototype before a multi-cell board.
E. Compare complete physical signal paths at equivalent accuracy: source, bias, conversion, circuit, readout, calibration, energy and latency.

## Nonlinear hardware candidate

The current normalized model is dx_i/dt = sum_j(x_j-x_i) - x_i - beta*x_i^3 + bias + input_i. A potential low-voltage active RC realization uses resistive couplings, capacitance as the state, a linear leakage branch, and a calibrated voltage-controlled current sink approximating the cubic term over a specified voltage range. A signed cubic response, DC bias, rails, current limits, stability, transfer accuracy, and noise must be verified. Analog multipliers or transconductance stages are candidate components, not a completed circuit design. The prior linear LC circuit cannot implement this nonlinear ODE. No component order or fabrication is authorized by this roadmap.

The next recommended engineering milestone is a single nonlinear cell and a two-cell interaction simulated independently, then a bench characterization protocol. No physical hardware has been assembled. Six divisions are a roadmap, not six finished products.
