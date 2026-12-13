# REALITY 020–021 — Unfamiliar mechanisms and falsifiable effective theories

## Scientific question
Can a restricted observer reject a proposed class of dynamical laws and predict behavior at previously unobserved times without knowing the hidden system? This is a deliberately limited classical system-identification problem, not a claim of newly discovered physics.

## Protocol
Each pilot generates 80 simulator cases (10 per mechanism), 12 sites, one collocated impulse/readout port. Initial state is zero except for the prescribed amplitude at that port; auxiliary variables start at zero. Each investigator sees only scalar observations, error allowances and a 22-reading budget. The simulator and evaluator know the mechanism label; the investigator never receives it. No process isolation or independent test custodian. Unitless quantities. A bounded uniform read error of 2e-5 is augmented by 1e-7 numerical allowance. RK4 step <=.005; spot checks at .0025 for three settings per case. The initial .01-step implementation failed its accuracy gate (2.23e-7 discrepancy), and was not used in the archived benchmark. Final maximum spot-check discrepancies: 1.37e-8 (020), 8.91e-9 (021). These are convergence checks, not rigorous global solver error certificates.

Mechanisms: symmetric weighted ring diffusion, diffusion with leakage, damped second-order lattice wave, directed ring circulation, local cubic damping, saturating sensor, asymmetric nonlinear damping, and auxiliary-state memory dynamics. 020 uses sequential seeds and a fixed circulation rate; the circulation cases are repeated realizations of the same noiseless local response. 021 uses fresh scrambled seeds and varies circulation rate from 2 to 4. Families are authored by the experimenter and known to the evaluator; the numerical inference uses generic necessary conditions and recurrence fitting, not eight mechanism templates.

## Falsification of a law class
Under linear time-invariant, self-adjoint positive-semidefinite relaxation with a calibrated linear collocated input/readout, normalized local return samples at time kh have representation r_k=sum_j w_j z_j^k, w_j>=0, 0<=z_j<=1. In particular r_k>=0; the kth iterated forward-decrement operator produces nonnegative quantities (each mode contributes z^i(1-z)^k); and r_i²<=r_(i-1) r_(i+1). The final inequality follows from Cauchy–Schwarz. With absolute observation allowance e, a kth decrement has error allowance 2^k e. Check signs and a conservative interval version of log-convexity. Also test linear scaling and oddness with error allowances 3e and 2e respectively. Violation excludes the specified joint dynamics/readout class, conditional on stated assumptions and valid error bounds. It does not prove which assumption failed. Passing a finite set of necessary inequalities does not establish existence of a compatible passive model or identify a unique mechanism.

Observations: nine unit-amplitude time samples 0 to 2 inclusive at spacing .25, plus amplitudes 2 and -1 at four times 0,.5,1,2. All 20 symmetric diffusion/leakage cases in each pilot pass the necessary-condition screen. 020 rejects the joint class in 60/60 other cases; 021 rejects in 55/60, including only 5/10 circulation cases. This change demonstrates why rate diversity matters. Do not interpret these as independent classification accuracy or claim that non-rejected circulation is symmetric diffusion.

## Effective equation generation
Fit scalar discrete recurrence y_k=sum_(j=1)^p c_j y_(k-j) using ridge-regularized least squares, orders p=1,2,3. Train on first seven time samples, select by max prediction error on next two, refit using all nine. Freeze the selected equation before forecasts at times 2.25,2.5,3 (unit amplitude). Also forecast two amplitude-1.5 responses only if finite amplitude tests have not rejected scaling; otherwise acquire these as unresolved probes. This is empirical symbolic recurrence fitting, not recovery of the microscopic differential equation. Baselines: last observation and (021) linear extrapolation of the last two time observations. No additional training cost for baselines. Fixed engineering absolute forecast tolerance .01, not a statistical confidence level.

## Results
| Pilot | Time forecasts within tolerance | Persistence | Local linear trend |
|---|---:|---:|---:|
| 020 | 186/240 | 15/240 | not evaluated |
| 021 | 189/240 | 16/240 | 106/240 |

021 by mechanism:
| mechanism | time forecasts passed /30 | passive-class rejected /10 |
|---|---:|---:|
| diffusion | 30 | 0 |
| leakage | 30 | 0 |
| wave | 1 | 10 |
| circulation | 11 | 5 |
| cubic | 30 | 10 |
| sensor | 30 | 10 |
| asymmetric | 30 | 10 |
| memory | 27 | 10 |

Wave and circulation are key failure modes. Circulation MAE (.0604) is worse than persistence (.0253) in 021. Forecast success does not prove a physical law.

021 also tests a heuristic selective forecast rule: accept only when at least two recurrence candidates pass a development-error cutoff .005 and their predicted values differ by at most .01. This rule is evaluated on fresh parameter draws, not separately tuned there. For unit-amplitude future-time forecasts, 73/240 are accepted and 72/73 meet tolerance; one failure remains. Coverage is only 30.42%, and the rule abstains on all wave, cubic, asymmetric and memory forecasts. This is a model-disagreement heuristic, not a certified confidence interval or proof of future reliability.

## Integration and next gates
GEOMETRY explicitly withholds dimension and global connectivity claims. OBSERVER records rejected classes and unresolved microscopic laws. DISCOVERY logs candidate scores and frozen forecasts; experiment timing in this pilot is fixed, not an optimized adaptive policy. MATTER compares against simulated readings only. HOLOGRAPHY is still a scope record; published replication and physical validation remain outstanding.

Next: improve wave and directed transport prediction using stable modal/oscillatory effective models; compare against strong standard system-identification baselines and protect a new evaluation cohort. Test independent solver and process-separated challenge generation. Then extend the oracle to multiple ports, arbitrary controlled inputs, measured acquisition costs and physical circuit backends. No paid compute, deployment or unattended jobs required.

## Reproduce
```sh
node experiments/holos_law_challenge.js > reality-020.json
node experiments/holos_law_challenge_v2.js > reality-021.json
```
[020 summary and example ledger](results/reality-020.json) · [021 summary and example ledger](results/reality-021.json). Full observation records for every case are emitted by the executables. No novelty review or external replication has been completed.
