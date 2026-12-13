# Experiment 008 — Compiler v0.2 numerical verification

## Reproduce

Node.js, no dependencies:

```sh
node experiments/geometry_compiler_v2.js compiler/verification.json result.json
```

[Full machine-readable result](results/compiler-003.json).

## Changes from experiment 007

- Retain the original compiler for reproducibility. Replace Euler search integration in v0.2 with fixed-step classical RK4 (dt=0.05).
- Include a graph-isomorphic scrambled-groups control: transpose the assignment of 16 input nodes between the four groups, preserving graph connectivity up to relabeling and all readout node labels. This tests alignment with the known task, not a universal curvature effect.
- Evaluate 23 candidates: 15 fixed-family/dynamics configurations and eight degree-preserving mutations. Select by development R² only. Freeze the winner and comparators before generating the final set.
- Check the winner's frozen decoder on every held-out example using finer RK4 (dt=0.025) and a separate Heun integrator (dt=0.00625). Same simulated sensor noise for every solver.

Seed 731; 160 training, 100 development and 300 final examples. Gaussian sensor noise SD 0.0001 in normalized voltage units. Each network has 29 nodes, 63 edges, 16 driven nodes, 8 readout nodes and 3 time samples. The target is population variance of four means, each computed from four independent uniform inputs in [-1,1]. Direct computation is exact when the inputs are accessible.

## Results

| Selected architecture | Development R² | Test R² |
|---|---:|---:|
| hyperbolic | 0.1316 | 0.2427 |
| ring | 0.1358 | 0.0870 |
| hierarchical | 0.7179 | 0.7167 |
| scrambled-groups | -0.0101 | -0.0612 |
| rewired | -0.0465 | -0.1152 |

The hierarchical candidate (beta=4) won. The scrambled control shares its graph structure but not the input alignment. Each family has its own development-selected beta, so this comparison is not a fixed-beta ablation. Group alignment matters for this task. The task-informed hierarchical architecture is a manually designed starting candidate, not a newly invented graph. No demonstrated hyperbolic superiority.

## Frozen-readout numerical check

| Metric | Value |
|---|---:|
| Max RK4 dt=0.05 vs 0.025 voltage difference | 1.5952e-6 |
| Max RK4 dt=0.025 vs Heun dt=0.00625 voltage difference | 6.3883e-6 |
| Original test R² | 0.716653 |
| Refined RK4 test R² | 0.716659 |
| Heun test R² | 0.716275 |
| Max original vs refined prediction difference | 4.2452e-6 |

Both integrator discrepancies are below the assumed sensor-noise SD for this selected design and dataset. This is internal numerical cross-validation, not external replication or a proof of convergence for all candidates. No real measurements or component mismatch testing in this run. It does not establish a physical computation advantage; exact digital arithmetic remains a stronger reference.

Next: fixed-beta and randomized port ablations across fresh seeds, matched analog/digital cost baselines, independent SciPy or SPICE validation, realistic measured noise and drift, and a preregistered confirmatory test before manufacturing. Keep prior results intact.
