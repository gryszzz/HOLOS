# HOLOS LAB v1 — Unified black-box research environment

## Run
Requires Node.js (no packages).
```sh
node experiments/holos_blackbox.js > lab-v1.json
node experiments/holos_blackbox_v2.js > lab-v2.json
```
Each command runs the simulated blind pilot and outputs JSON. [Research report](research/022-holos-blackbox.md). No service, deployment, external instrument or background job is needed.

## Interfaces
The reference implementation uses functions within a dependency-free JavaScript executable. The world generator creates a weighted graph and a hidden dynamics/readout law. The oracle exposes only measure(amplitude,time) and remaining(). The investigator receives the oracle, not the graph, seed, law label or ground truth. The evaluator sees truth after the investigation and produces paired results. This is an interface-level separation, not a security boundary or independent double-blind study.

Each measurement resets the system to a localized impulse and returns amplitude, normalized time, scalar readout, known absolute error bound and unit cost. A finite action allowlist and total budget are enforced. Both reference protocols use 18 scalar readings. This budget does not equal measured acquisition time, power or hardware cost.

The JSON record schema is holos.lab.v1. It includes observations with purpose tags, cross-division events, empirical predictions frozen before validation readings, conditional local dimension intervals, explicit unresolved properties and simulator evaluation. The evaluator attaches hidden labels; these are not available to the investigator during the run.

| Division | Pilot responsibility | Implemented scope |
|---|---|---|
| PHYSICS | Amplitude scaling hypotheses, empirical predictions | Finite tests of linear scaling and odd polynomial/readout models |
| GEOMETRY | Local diffusion dimension interval | Conditional on linear symmetric diffusion and readout; global unresolved |
| OBSERVER | Distinguish detected differences from undetermined mechanisms | Exact bounded-error scaling contrast; no general identifiability solver |
| DISCOVERY | Choose the next observation | Two-branch heuristic; same total budget as fixed order |
| HOLOGRAPHY | Record limits of restricted access | Access limitation record only; published replication outstanding |
| MATTER | Compare frozen predictions with fresh simulated observations | Simulated validation, no hardware driver or physical measurement |

## Expansion contract
Future backends should expose the same observation and budget interface; extend with port identifiers, drive waveforms, uncertainty/covariance, physical units, settling time and energy cost. Explicitly separate hypothesis scope, feasibility conditions and confidence. Preserve failed predictions, hold out new experiment types and reject unmodeled alternatives rather than force labels. Add process-isolated evaluator, independently implemented solver, artifact hashes, and instrument calibration before external blind tests. This pilot is not yet a production service or six autonomous agents.

## Unfamiliar law challenges — REALITY 020–021

[Research record](research/023-holos-law-challenge.md). Run `node experiments/holos_law_challenge_v2.js` for a 22-reading pilot with eight mechanism families, necessary-condition rejection of symmetric linear relaxation, discrete recurrence fitting, and frozen new-time forecasts. On 80 fresh simulator cases, 189/240 time predictions meet tolerance; the heuristic selective policy accepts only 73 and succeeds on 72. Wave and circulation forecasts remain difficult. This is effective recurrence inference, not microscopic law discovery. Multi-port access and physical instrumentation are pending.

## Multi-port instrument interface

[Instrument documentation](instrument/README.md). The new instrument layer extends the scalar oracle with voltage drives, multiple ports, timed pulses, complex frequency responses, affine calibration and explicit scalar cost. Offline capture replay runs the same fixed protocol and validates response identities. The generic instrument interface is implemented; device-specific live adapters, physical safety review and hardware calibration remain pending. The existing blind law-challenge scripts still use their earlier scalar oracle; full cross-division integration remains a next gate.

## Unified instrument-driven protocol (v2)

[Lab implementation and reproducible commands](lab/README.md). All six divisions now contribute to an ordered common instrument evidence record. The protocol supports calibrated multi-port step and AC observations, conditional LTI response prediction, response-signature pseudometrics, necessary-condition checks, a heuristic intervention selector, and replay with identical scientific events. Older scalar-oracle studies remain historical; no live adapter, general microscopic law inference or published holographic replication is implemented.

## HOLOS THEORY integration

[Theory documentation](theory/README.md). A bounded symbolic recurrence grammar now learns effective equations from the calibrated two-port instrument session. Fixed trajectory holdouts, a distinguishing pulse challenge and calibration rechecks are required before retention. The expanded grammar retains 51/64 fresh synthetic cases versus 40/64 original at identical total reading budgets. Exact capture replay is supported. This is discrete-time effective-law inference, not general continuous-time law discovery or microscopic state identification.
