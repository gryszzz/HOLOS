# REALITY 010 — Observation protocols and information cost

## Formal question

An underlying model M specifies dynamics and initial conditions. An experiment E specifies interventions, measurement access and a noise model. M induces a probability law P_M^E on observations. Define M~_E N for a family of experiments when P_M^e=P_N^e for every allowed e. For adaptive protocols the experiment must include the full policy and observation history. This equivalence is relative to access, not an assertion of physical identity. Enlarging a family of experiments refines (or leaves unchanged) its equivalence classes. A property is structurally identifiable within a specified model class if it is constant on each equivalence class. Finite-noise discrimination is a separate question.

For two known hypotheses and equal priors the optimal mean error is (1-TV(P,Q))/2. In particular, identical observation laws imply error 1/2; no decision rule or AI can overcome this from those observations alone. See Polyanskiy and Wu, Information Theory, https://people.lids.mit.edu/yp/homepage/data/itbook-2022.pdf, section 31.1; established optimal experiment design review https://doi.org/10.1017/S0962492924000023. This framework uses established statistical and systems theory, not a claim of novel fundamental physics.

## Derivation and prediction

Use the 20-node unit-weight diffusion graphs from REALITY 007–008: an observed eight-node ring with two opposite vertices attached uniformly to 12 hidden vertices; compare a hidden 12-cycle and two 6-cycles (a third triangle world is generated but not included in binary discrimination). Local positive damping epsilon at hidden site 8 breaks the shared quotient symmetry. It requires new actuator access. For a fixed real Laplace parameter s>0, the observable transfer difference is

Delta = epsilon^2 v_i v_j (a_A-a_B)/[(1+epsilon a_A)(1+epsilon a_B)],

where v is the common observed-to-hidden Green-function column and a is the hidden diagonal Green function. This is a special case of the Sherman–Morrison identity, not universally quadratic.

For N independent repetitions of a scalar transfer coefficient with known means and equal additive Gaussian noise SD sigma, equal priors, the optimal decision is nearest sample-mean template. Exact expected accuracy is Phi(sqrt(N)*abs(Delta)/(2*sigma)). For desired accuracy p>1/2 the minimum integer number is ceil((2*sigma*Phi^-1(p)/abs(Delta))^2) when Delta is nonzero. Hence for nonzero leading quadratic coefficient, fixed sigma and target p, the asymptotic measurement count scales as epsilon^-4. For fixed independent Gaussian observations the KL divergence per measurement is Delta^2/(2*sigma^2). A property may be structurally identifiable but practically inaccessible under a finite measurement budget.

## Executed experiment

Run node experiments/reality_information_cost.js. Five real Laplace evaluation points (.1,.3,1,3,10), 36 distinct reciprocal observed channels at each, 180 scalar candidates. Compare the best single channel chosen from exact known templates against complete cycles through all 180 channels. Same assumed SD 1e-5 per scalar sample, target expected binary accuracy 95%, no actual acquisition performed. Full-cycle budget is rounded up to complete cycles; the ratio is partly a granularity artifact for strong interventions. No channel switching or damping cost, gain uncertainty or correlated noise is modeled. Stable difference formula agrees with subtraction of two computed responses to 6.91e-16 max absolute discrepancy (subtraction loses relative precision at very small damping). Uses direct linear solves in JS. No external numerical replication.

| epsilon | Best channel sample count | Full-cycle scalar sample count |
|---:|---:|---:|
| .001 | 516256035821 | 3991348569420 |
| .003 | 6412741447 | 49578567120 |
| .01 | 53066366 | 410255820 |
| .03 | 695999 | 5380380 |
| .1 | 6920 | 53640 |
| .3 | 146 | 1260 |
| 1 | 6 | 180 |
| 3 | 1 | 180 |

These are calculated requirements, not measurements performed or guarantees for hardware. The estimated exponent between .001 and .003 is 3.9944. At .3, simulate the sufficient statistic (sample mean) for 50,000 trials at each of N=1,16,100,146; observed accuracy .55800,.70478,.91348,.95026 versus predicted .55421,.70721,.91358,.95023. This tests the ideal likelihood formula under its own assumed noise, not the actual circuit or an independent graph population. The normal CDF implementation is an approximation.

[Raw results](results/reality-010.json).

## Next frontier and success criteria

1. Extend the experiment to unknown damping gain, shared calibration error, colored noise and drift. Compare fixed total acquisition cost including calibration, use held-out graph/parameter realizations, and test whether confidence intervals have calibrated coverage.
2. Optimize protocols that choose interventions to distinguish competing models, including an explicit 'underdetermined' decision. Compare against strong standard model-discrimination design baselines.
3. Investigate observable versus full heat trace and scale-dependent spectral dimension in graph families with known dimensionality; distinguish finite-size artifacts from real crossovers.
4. Reproduce published hyperbolic circuit spectra and nonlinear bulk-boundary correlators using the authors' actual data and assumptions. No physical replication has yet been performed.
5. Require a broader literature check, preregistered prediction, independent numerical solver and physical measurements before claiming a novel effect. No autonomous jobs or paid infrastructure are enabled.

This is a classical statistical identifiability calculation. It makes no claim about actual spacetime, hidden dimensions, quantum measurement, or the ultimate nature of reality.
