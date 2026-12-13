# HOLOS THEORY — Effective equation discovery

## Status
Implemented finite symbolic recurrence search over the same calibrated instrument session used by HOLOS LAB v2. The investigator receives two-port pulse observations and never receives simulator mechanism labels or internal states. This is an effective discrete-time model discovery prototype, not unrestricted symbolic regression, a continuous-time differential-equation solver, proof of hidden geometry, or physical experimental validation.

## Run
Node.js, no packages, repository root:
```sh
node theory/run.js > theory-evidence.json
node theory/benchmark.js > theory-001.json
node theory/benchmark_v2.js > theory-002.json
node theory/run.js --test > theory-integration.json
node theory/run.js --replay capture.json > theory-replay.json
```
The last command requires a matching ordered capture including the data-dependent final challenge request. [Example simulated capture](../research/results/theory-integration-001.json) (extract its capture field). Offline only; no live instrument control. The implementation functions and replay were executed in the JavaScript evaluation environment, not a separate Node CLI process.

## Acquisition and model grammar
Public session with ordered ports P0,P1, voltage units, 0.5 ms sampling, 25 time samples per trajectory (0–12 ms), repeatable zero initial state. Eight training pulse patterns, three separate development patterns, three fixed held-out patterns and one selected distinguishing challenge. Each trajectory uses two voltage readouts at each time. Total per investigation: 780 scalar readings (12 initial calibration, 750 trajectory readings, 18 end reference checks). Input and output coordinates are normalized by 0.25 V. Source waveform is assumed known exactly; independent hardware calibration, phase/time uncertainty and reset validation remain necessary.

A candidate equation predicts the next pair of normalized readouts from present/recent readouts and applied inputs. Candidate lags 1–3, linear, quadratic and cubic terms, selected products and input-state interactions. V1 fits 27 combinations of lag, grammar and coefficient-pruning threshold using column-scaled ridge least squares and iterative pruning. Score = development rollout RMSE in V + 25 microvolts per nonzero coefficient. This is a chosen complexity penalty, not a statistically calibrated information criterion. Models predict open-loop from zero state, not teacher-forced one-step holdout predictions.

V2 adds six sinusoidal candidates using integer frequency bases (state 3–7; input 2–4), and up to ten linear lag models in transformed coordinates with candidate sensor saturation parameters .3,.5,.7,.9,1.1. The latter fit latent effective coordinate z=x/(1-g|x|) and predict observed x=z/(1+g|z|); candidates near a singular inverse are skipped. These are deliberately chosen extensions motivated by V1 failures, not blind invention of new mathematical primitives. They do not identify whether an actual sensor or underlying physics causes the observed nonlinearity. Near-collinearity and errors in regressors remain numerical/modeling limitations.

## Scientific protocol
Select using only the separate development trajectories; require maximum absolute rollout error <=6 mV to consider an effective model compatible. Freeze forecasts on all fixed held-out patterns before acquiring them. Then select one of five additional pulse patterns maximizing the maximum predicted voltage difference between the selected model and a competing candidate (prefer a development-compatible alternative with differing lag, then grammar). This is a two-model heuristic, not a proof of optimal experiment design. Retain a model only if development, fixed holdout, selected challenge and end-reference checks pass. Unresolved or rejected models and their predictions remain archived. The 6 mV tolerance is an engineering threshold, not a confidence interval; the procedure has no calibrated predictive coverage guarantee. In particular, bounds from measurement calibration do not automatically bound model error.

Report memory required **within this tested grammar and tolerance** when a candidate passes development but every lag-one candidate fails. That does not identify the physical number, location or existence of specific hidden variables; an untested memoryless nonlinear representation could also explain the observations.

## Evaluation
[THEORY 001](../research/results/theory-001.json): 56 cases (eight each of linear, cubic, quadratic, hidden relaxation, oscillator, sinusoidal nonlinear dynamics, distorted sensor) plus six ordinary 8-node RC simulations. V1 retains 40/56 challenge cases, leaves all 16 nonpolynomial and sensor cases unresolved, and retains six RC cases. All 16 hidden relaxation/oscillator cases require memory within the tested grammar.

[THEORY 002](../research/results/theory-002.json): fresh cohort of 64 authored simulator cases (eight per mechanism), randomized sinusoidal frequencies and sensor saturation, additional time-switching family; paired V1/V2 acquisition with same seeds, fixed holdouts and total budget. The adaptive final challenge can differ across models, so retained counts are protocol-level results, not performance on an identical final stimulus. For the shared fixed holdout, V2 passes 55/64 cases; four subsequently fail the selected challenge, one fails fixed holdout and eight fail development. Final retained counts:

| Family | V1 | V2 |
|---|---:|---:|
| Linear | 8/8 | 8/8 |
| Cubic | 8/8 | 8/8 |
| Quadratic | 8/8 | 8/8 |
| Hidden relaxation | 8/8 | 8/8 |
| Oscillator | 8/8 | 8/8 |
| Sinusoidal nonlinear | 0/8 | 5/8 |
| Distorted readout | 0/8 | 6/8 |
| Time-switching | 0/8 | 0/8 |
| Total | 40/64 | 51/64 |

Both engines fit 40 in-library cases under the stated tolerance; V2 retains 11 additional cases. V2 mean fixed-holdout trajectory RMSE for sinusoidal cases is 0.782 mV vs V1 23.724 mV, for sensor cases 0.560 mV vs 7.328 mV. Six new 8-node RC fixtures also pass the V2 development, holdout and challenge gates. These are deterministic synthetic tests, not population accuracy. The generator is a separate source module, but there is no independent test custodian or process isolation. Several simulator families directly match the grammar; the later extensions are informed by the earlier generator. No novelty claim.

[Integration verification](../research/results/theory-integration-001.json): exact event/score replay of an RC example, 30 acquisition requests, 780 readings, three malformed/budget/port-count cases rejected, 1 mV persistent injected calibration drift invalidates the run. No hardware data.

## Next research gates
Continuous-time weak-form equation fitting, stronger standard state-space and nonlinear system-identification baselines, parameter uncertainty and rank conditioning, protected third-party challenge generators, more ports and waveform types, time-varying dynamics, independent numerical verification, and real calibrated acquisition. Holographic replication and geometric inference remain distinct research tasks. No paid compute or scheduled jobs.

## Independent validation and reproducibility

The THEORY 002 result (51/64 retained) measures performance on a family-informed synthetic challenge, not generalization to previously unknown mechanisms. A reviewer reported substantial degradation under altered sensor saturation and sine frequency. The reviewer supplied exact replacements, which reproduced retention of 3/8, 0/8 and 0/8 without changing the frozen engine. See [perturbation results](../research/results/theory-perturbations-001.json).

[Independent challenge protocol](INDEPENDENT_CHALLENGE.md) · [Frozen baseline](frozen-v2.json) · [Testing and reproduction](../TESTING.md)

The frozen engine has not been retuned. The independent benchmark is pending external custody and a preregistered data bank. Internal smoke tests are not an independent score. Nine archived research scripts have a bounded reproduction runner, and a manually dispatched CI workflow is available; automatic CI remains disabled to avoid recurring compute usage.

```sh
node tests/verify-frozen.js
node tests/reproduce.js
node theory/challenge.js --smoke
```

The independent challenge harness now reports frozen V1/V2, linear and simpler model baselines, zero-predictor errors and signal size. Low-signal cases where zero passes are reported separately from informative retention; no independent score is yet available.
