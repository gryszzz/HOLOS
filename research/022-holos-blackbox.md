# REALITY 018–019 — Unified black-box laboratory pilots

## Design
Symmetric positive weighted 20-node cycles, open grids and weakly connected mixed graphs. Random edge weights and one randomly chosen observed/actuated node per world. Hidden dynamics dx_i/dt=sum_j w_ij(x_j-x_i)-beta*x_i^3, readout y=x_port/(1+gamma*abs(x_port))+eta. Five mechanisms: linear (beta=gamma=0), cubic (beta .25–.75), sensor (gamma .12–.32), weak cubic (beta 1e-6), mixed (both strong parameters). The oracle returns only amplitude, time, measured scalar, error bound and cost. Each trial starts from zero except known localized initial impulse. Uniform bounded independent noise eta in [-2e-5,2e-5]. RK4 dt<=.005; spot check at dt<=.0025 for three settings per world. Max discrepancy 2.15e-9 (018), 1.01e-9 (019); step refinement is not independent solver validation.

Each pilot has 60 simulated worlds, 12 per mechanism, balanced across three graph families. 018 world seeds 23001–23060, noise seeds 33001–33060; 019 fresh seeds 24001–24060 and 34001–34060. Same noise seed per paired policy, but different action order associates noise draws with different observations. No external test cohort. All budgets 18 scalar observations, reset per reading. Investigators do not receive hidden labels or graphs, but candidate readout law in v2 is informed by simulator model family. No security isolation.

## PHYSICS and OBSERVER
At t=0,.5,1.5 measure amplitudes 1 and 2. Contrast C=y(2)-2y(1). Under exact linear scaling the magnitude is bounded by 3*noiseBound plus numerical slack. A significant contrast rejects linear scaling at the sampled setting. If t=0 rejects, the known initial impulse and readout indicate initial-readout nonlinearity; additional dynamic nonlinearity remains unresolved. If only later contrasts reject, postinitial nonlinearity is detected, without uniquely locating its mechanism. Otherwise report scaling-compatible, never exact linearity. All 12 strong cubic and all 24 sensor/mixed worlds per pilot showed the expected contrast signature; all 12 weak cubic and all 12 linear worlds were scaling-compatible. This is an important identifiability limit, not 100% classification.

## DISCOVERY
Both schedules begin with t=.5 scaling test. Active next tests t=0 if it rejects, otherwise t=1.5; fixed always tests t=0 next. Complete the remaining pair after that. Both have the same final three time settings and budget. 018 both detected the same 36 strong cases after four readings; active deferred initial readout tests on 24 cases, but no sample saving or final performance advantage demonstrated. This is a minimal policy integration test, not an optimal experiment design.

## GEOMETRY
Five observations at amplitude .5, t=1 and +/- .25,.5. Only if scaling has not been rejected, derive local heat-kernel dimension bounds via log-convexity. Conditional on symmetric linear diffusion and a linear readout. All 12 truly linear worlds per policy gave intervals covering local truth. All 12 weak cubic worlds per policy also received conditional intervals because the scaling test could not rule them out; those intervals are NOT guaranteed to be valid under nonlinear dynamics. Global dimension and internal connectivity remain unresolved. The symmetry and linearity assumptions must be established separately. Local truth from the simulated derivative, not global spectrum.

## Predictions and MATTER
Two frozen predictions at amplitude 1.5 and t=.5,1.5, tolerance .005 absolute normalized output. Fresh simulated observations check them, not used in fitting. V1 uses linear amplitude scaling or odd cubic interpolant through amplitudes 1,2. V2 allocates two of the otherwise repeatability readings to additional training amplitude .5 at each time, still 18 total. If initial readout rejects scaling, estimate gamma from known impulse of amplitude 1 at t=0, undo candidate saturating readout, fit odd quintic in amplitude by interpolating y/a versus a², then reapply readout. Otherwise use same quintic without correction for rejected scaling. This empirical model leverages the candidate readout form and is not general governing-law discovery. Baseline and refined policies both use the active order in 019.

| Mechanism | 019 baseline passed / 24 | Refined passed / 24 |
|---|---:|---:|
| linear | 24 | 24 |
| strong cubic | 12 | 22 |
| sensor | 17 | 24 |
| weak cubic | 24 | 24 |
| mixed | 7 | 23 |
| total | 84/120 | 117/120 |

018 baseline 85/120 for both active and fixed. 019 refinement improves 70% to 97.5% on fresh worlds. Three failures remain and the tolerance is an engineering choice, not a statistical confidence level. Predictions interpolate amplitude at already sampled times; no extrapolation to novel dynamics or time, no full law discovery, no proof of physical validity. Both predictors consume total same budget but refined uses additional informative training at the expense of repeatability tests.

## HOLOGRAPHY
The access-limit event records that a single-port observation cannot establish unique interior structure; no new bulk-boundary calculation or published-model reproduction in this pilot. Earlier equivalence counterexamples are documented in REALITY 007–013.

## Reproduction and limitations
Run node experiments/holos_blackbox.js and node experiments/holos_blackbox_v2.js. Full JSON includes per-observation and event ledger. Archived results retain summaries, per-world evaluation and example ledger: [018](results/reality-018.json), [019](results/reality-019.json). See [LAB.md](../LAB.md). No paid infrastructure, background research or physical experiment. Next: process-separated challenge generator, alternative sensor laws and non-diffusive controls, held-out time/drive/port prediction, explicit candidate-fit rejection, independent matrix/exponential solver, and published curved-circuit benchmark. 
