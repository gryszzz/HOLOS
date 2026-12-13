# REALITY 011–012 — Observer calibration and limits of discoverability

## Question

Does increasing the observation budget always improve discrimination of two different hidden structures? No, not under a persistent unknown calibration offset and a single measurement channel. Can a reference observation remove this limit? Only to the extent that the reference shares the same offset. This is a worked classical statistical model, not a new physical law.

## Model and derivation

Reuse REALITY 010's hidden cycle versus two cycles, a local damping intervention epsilon, and the best scalar transfer channel chosen using exact known hypotheses at real Laplace s=.1. For epsilon=.3, signed difference Delta=-2.726329381e-6. Equal hypothesis priors; independent Gaussian read noise sigma=1e-5; a zero-mean Gaussian run-level additive offset b of SD tau=1e-4, constant across all measurements in that run. Known means, known noise parameters. For N repetitions of the same channel the sample mean has variance tau^2+sigma^2/N, so optimal expected accuracy is Phi(|Delta|/(2 sqrt(tau^2+sigma^2/N))). Its limit is Phi(|Delta|/(2 tau)), not necessarily 1.

An unperturbed reference measurement has identical known mean under both hypotheses. With n signal and r=N-n reference samples sharing b, conditioning on the reference gives residual variance V=sigma^2/n + (tau^-2+r/sigma^2)^-1. Expected accuracy is Phi(|Delta|/(2 sqrt(V))). Equivalently, the Gaussian squared Mahalanobis distance for two channels with mean differences d1,d2 is n*r*(d1-d2)^2/(N sigma^2) + ((n*d1+r*d2)/N)^2/(tau^2+sigma^2/N). Optimize integer allocation between the chosen signal and unperturbed reference for each budget (not a global search over arbitrary protocols). For the tested budgets above one sample the optimal allocation is equal. Cost counts scalar measurements only and excludes switching, settling and instrumentation. For large balanced budgets the reference protocol has approximately four times the sample requirement of an already perfectly calibrated instrument.

## Executed REALITY 011

Run node experiments/reality_calibration_limit.js. Five intervention strengths, eight budgets; raw records in results/reality-011.json. At epsilon=.3:

| Total scalar samples | Repeat, predicted | Reference, predicted | Reference, simulated |
|---:|---:|---:|---:|
| 100 | 50.5438% | 75.2259% | 75.120% |
| 512 | 50.5438% | 93.8495% | 93.724% |
| 1024 | 50.5438% | 98.5411% | 98.520% |
| 4096 | 50.5438% | 99.9994% | 100% |

400,000 decision simulations (50,000 per method and budget) sample Gaussian sufficient statistics, not physical measurements. The same-model analytic and Monte Carlo comparison is an implementation check, not an independent validation of noise assumptions. Normal CDF is approximate. Stable transfer difference agrees with direct subtraction to 6.91e-16 absolute.

## Executed REALITY 012 — imperfect reference

Run node experiments/reality_reference_drift.js. Add independent Gaussian signal-versus-reference offset c of SD kappa, constant across signal samples within each run. V becomes kappa^2 + sigma^2/n + (tau^-2+r/sigma^2)^-1. Even infinite balanced repetitions have accuracy ceiling Phi(|Delta|/(2 kappa)) when kappa>0. For target 95%, a necessary asymptotic condition is kappa <= |Delta|/(2 Phi^-1(.95)) = 8.28745e-7; strict inequality is required at finite sample count.

| kappa | Predicted accuracy at N=4096 | Asymptotic ceiling |
|---:|---:|---:|
| 0 | 99.9994% | 100% |
| 3e-7 | 99.9175% | 99.9997% |
| 1e-6 | 90.3390% | 91.3585% |
| 3e-6 | 67.4345% | 67.5225% |
| 1e-5 | 55.4188% | 55.4214% |

200,000 decision simulations across four kappa values reproduce the predicted sufficient-statistic accuracy within sampling variation. Raw records in results/reality-012.json.

## Limitations and next gate

These calculations concern two known deterministic models, a single selected channel, equal priors, specified Gaussian noise and offsets. No actual instrument measurements, changing topology, unknown gain, temporal drift, or physical intervention access have been tested. Offset distributions are priors rather than worst-case guarantees. A measured calibration reference could itself be model-dependent. The ceiling is protocol-specific, not a universal bound on knowledge. This is elementary Gaussian discrimination applied to the HOLOS examples; novelty not established.

Next: design an independently simulated low-voltage RC circuit and quantify gain, switching, correlation and settling; choose an observation protocol before collecting measurements, and compare with the same predicted noise thresholds. In parallel investigate observable and full spectral dimension in known geometries and replicate published curved-circuit data. Preserve negative results and do not claim breakthrough before a novelty review and external verification.
