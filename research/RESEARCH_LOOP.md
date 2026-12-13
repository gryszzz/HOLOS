# Evidence-driven improvement loop

HOLOS is improved through explicit local experiments, not an unattended agent that changes the repository forever.

1. Pick one falsifiable claim or engineering bottleneck. Record the expected improvement, constraints, primary metric and acceptance criteria before looking at a new test set.
2. Freeze the previous code and results. Use development data for architecture choices and a bounded candidate budget. Keep every candidate's score and resource count.
3. Evaluate the chosen design on untouched examples. Compare against the current best design, a strong conventional algorithm, and controls that isolate geometry, nonlinear dynamics and input mapping.
4. Verify numerical convergence, reproducibility, robustness and the complete cost model. A solver agreement is not a hardware measurement.
5. Publish results, including failures. Promote a design only if the predefined criteria are met; otherwise record why it failed and retain the previous result. Never silently overwrite research evidence.
6. Revise the next experiment based on the recorded failure modes. Any architecture tuned on a previous test set needs fresh independent evaluation.

## Manual local execution

```sh
node experiments/geometry_compiler_v2.js compiler/verification.json result.json
```

Use a new explicit seed in a copied specification for exploratory repeats. Record the seed, code commit, runtime environment and full result. Do not repeatedly search seeds for favorable outcomes. No scheduled CI, paid services, self-modifying code, automatic publishing, or hardware purchases are part of this loop.

## Open verification tasks

- Independent solver or SPICE comparison for the nonlinear cell and selected network.
- Fixed-beta and port-alignment controls with independent graph and seed realizations.
- Calibration with noisy measurements, realistic drift and tolerances.
- Strong digital and analog baselines with complete energy/latency accounting.
- Component-level circuit review and measured single-cell response before fabrication.
