# REALITY 013 — Hidden dimensionality and calibration-invariant spectroscopy

## Question and exact construction

Can two worlds have distinct intrinsic spectral dimensions and the same observable transfer? Yes in a restricted classical model. Take n=m² hidden sites; compare a periodic one-dimensional ring with nearest and next-nearest edges against a square m-by-m torus. Both have degree 4 and 2n internal edges. Add a single observed vertex connected to every hidden site by weight g=1/n. No other observation ports. The quotient on the uniform hidden subspace is independent of the hidden graph. For zero initial conditions, every input waveform at the observed vertex produces the same unperturbed observable response. The common scalar real Laplace transfer is b=(s+g)/(s(s+1+g)), s>0. This follows from an exact invariant subspace, not a numerical near-match. This is related to established equitable-partition theory and graph inverse problems; see https://doi.org/10.1103/PhysRevE.88.042805 and https://ems.press/journals/jst/articles/11709722.

The hidden *intrinsic*, uncoupled spectral dimension at diffusion time t is d_s(t)=2t sum(lambda exp(-t lambda))/sum(exp(-t lambda)). Ring eigenvalues are 4-2cos(2pi k/n)-2cos(4pi k/n); torus eigenvalues are 4-2cos(2pi k_x/m)-2cos(2pi k_y/m). Evaluate n=256,1024,4096,16384 and t=1,2,4,8,16,32,64,128. At n=4096,t=32, d_s=1.002683738 and 2.007937651. These are scale-dependent diffusion dimensions of the hidden induced graphs, not spacetime dimensions, and not necessarily the dimension of the entire coupled graph. The finite torus mixes earlier for smaller n; at very long times both finite graphs approach d_s=0.

## Alternative interrogation

A calibrated positive damping e at one chosen hidden site exposes the local Green function a via f(e)=b-e v²/(1+e a), where v=g/(s(s+1+g)). Vertex transitivity makes a equal to a common diagonal hidden response and a=(s+1)/(n*s*(s+1+g)) + (1/n) sum over nonzero hidden modes 1/(s+g+lambda). The sum is the shifted resolvent spectral trace with the uniform mode excluded. This gives spectral information without imaging every vertex, provided the model assumptions and hidden actuator access hold.

If an instrument applies an unknown shared positive gain and additive offset to three readings y(0),y(e),y(f), with 0<e<f, define R=[(y(0)-y(e))/e]/[(y(0)-y(f))/f]. In the noiseless model, R=(1+f a)/(1+e a), so a=(R-1)/(f-R e). This cancels both shared nuisances exactly. It is ill-conditioned when either difference or the denominator is small. One recovered a does not determine dimension or uniquely reconstruct a spectrum; additional spectral samples, regularization and alternative-model validation are needed.

## Executed experiment

Run node experiments/reality_hidden_dimension.js. Evaluate 105 candidate designs from seven positive s values and 15 ordered pairs of positive damping strengths. Select via the minimum centered template norm times sine of the angle between template vectors. This is a known-two-model design criterion, not a general optimality theorem. n=4096, chosen s=.0003, e=.3, f=3. Baseline b=1.8128156567 for both. Ring perturbed responses 1.7633465908,1.7490396322; torus 1.6763930067,1.4550827540. Exact inversion recovers a=10.0397446952 and 1.5159616952 to <8e-15 absolute. A separate direct Gaussian elimination of explicit small (16 hidden +1 visible) network matrices, two families, three s and three damping values, agrees with the spectral response formula within 9.06e-14. This checks small-size formula implementation; it is not external replication or a hardware measurement.

Monte Carlo: known templates, three scalar readings per trial, shared gain uniform [.98,1.02], shared Gaussian additive offset SD .01,.1,.5. Independent Gaussian read noise SD 1e-5,1e-4,.001,.01; optional additional independent per-reading Gaussian error of equal SD. 20,000 balanced trials per condition, common seed 7401 reused across 24 conditions; not independent graph realizations. Center each triple, fit nonnegative scale against each centered unit template and choose minimum residual. Compare naive nearest exact template with no calibration. This baseline is intentionally misspecified, not the strongest Bayesian nuisance-aware comparator. Optional abstention accepts a unique model only if its residual norm is <=6 times combined read SD and the other fails. This is a heuristic and does not guarantee correctness for out-of-class models.

| Read SD | Offset SD | Extra per-reading SD | Affine fit | Naive |
|---:|---:|---:|---:|---:|
| .001 | .01 | 0 | 100% | 100% |
| .001 | .1 | 0 | 100% | 88.525% |
| .001 | .5 | 0 | 100% | 59.225% |
| .01 | .01 | 0 | 92.455% | 100% |
| .01 | .5 | 0 | 92.455% | 59.225% |
| .01 | .5 | .01 | 88.445% | 59.23% |

At final condition the abstaining method accepts 9613/20000, with zero observed wrong accepts. Not zero guaranteed error. Shared offset cancels, but eliminating nuisance parameters can sacrifice discrimination when calibration is already good. Extra per-reading Gaussian error does not model correlated temporal drift. No real instrument, measured bandwidth, actuation cost or unknown graph family tested. Strong interventions and low s can imply long settling time and large access costs; three scalar observations are not three instantaneous measurements. The earlier weak-intervention sample requirements concerned different networks, signals and noise, so no direct speedup ratio is warranted.

## Next gates

1. Generalize to non-transitive graphs and sparse nonuniform actuator access; compare nuisance-aware Bayesian and minimax optimal experimental design under fixed time and energy cost.
2. Recover a spectrum or dimensionality interval from many s values using positivity, model uncertainty and held-out time-domain prediction. Test whether alternate spectra fit equally well.
3. Use actual lock-in/differential measurements and an RC fixture only after independent complex-frequency/settling simulations; see https://www.zhinst.com/ch/en/resources/principles-of-lock-in-detection/. Lock-in is established instrumentation, not a way around exact equivalence.
4. Replicate published curved-space circuits and nonlinear holographic models. No proof of hidden dimensions in physical spacetime, no novelty claim, no physical experiment.

[Raw results](results/reality-013.json).
