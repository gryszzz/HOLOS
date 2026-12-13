# REALITY 006–007 — Recoverable geometry and observational equivalence

## 006: Equal-budget observation design

Run `node experiments/reality_observation_design.js`. Same 29-node, 63-edge positive weighted diffusion model and four graph families as REALITY 003–005. Eight observable nodes, 28 pairs, 14 scalar samples per pair (392 per world). Seven fixed schedules distribute these samples among 14 candidate times from .005 to .64. Baseline uses two repetitions at each of the seven original dyadic times. Independent Gaussian measurement errors, with known SD, are averaged per time; conditional intervals use +/-6 SD/sqrt(repetitions) plus numerical slack. Observations are shared across methods where time/replicate coincide.

Select timing by minimum mean width of the observed eight-point Gromov delta interval on 40 development worlds (seed 2101), breaking ties by quadruple then pair interval width. Evaluate only the selected schedule and baseline on 80 fresh worlds (seed 2201). Both use the same interval conditions and repeated triangle-inequality tightening; no ground truth is used to tighten intervals.

| Noise SD | Selected | Baseline mean delta width | Selected mean width | Reduction |
|---:|---|---:|---:|---:|
| 1e-6 | middle | 2.24375 | 2.11875 | 5.57% |
| 1e-4 | late | 7.04375 | 6.85625 | 2.66% |
| 1e-3 | focused | 14.8375 | 13.8125 | 6.91% |

Exact delta recovery remained 5/80, 0/80, 0/80 for both baseline and selected schedules. Low-noise exact pair intervals increased from 1289 to 1365/2240, but medium-noise counts fell from 500 to 465. No observed delta exclusions. The gains are modest, not a solved reconstruction problem. Conditional model assumptions and ordinary floating-point arithmetic remain limitations. Numerical uniformization/RK4 spot-check maximum difference 4.74e-13. The budget is a scalar measurement count, not hardware acquisition duration or energy. No physical experiment. [Raw results](results/reality-006.json).

## 007: Exact hidden-geometry nonidentifiability

Run `node experiments/reality_hidden_geometry.js`. Three connected unweighted graphs each have 20 nodes, 44 edges, and identical labeled degree sequences. Eight observed vertices form a ring; two opposite observed vertices connect to every one of 12 hidden vertices. The hidden induced graph is respectively a 12-cycle, two 6-cycles, or four triangles. Thus the hidden triangle counts are 0, 0, 4.

Let S be the 20-by-9 indicator matrix for the partition consisting of eight singleton observed vertices and one hidden cell. Each graph Laplacian L satisfies L S = S Q for the same quotient matrix Q, checked exactly with integer arithmetic. Consequently exp(-tL) S = S exp(-tQ). Any input supported at observed vertices belongs to the image of S. The observed output therefore depends only on Q for every t >= 0, from zero or matching cell-constant initial states and arbitrary time-dependent observed inputs. This is an instance of established external equitable partition / quotient dynamics theory, not a new theorem: https://doi.org/10.1103/PhysRevE.88.042805 and https://pmc.ncbi.nlm.nih.gov/articles/PMC5381716/.

Numerical verification: 8 sample times, each of 8 observed impulse inputs and 8 observed outputs, two comparisons against the 12-cycle. Maximum boundary response difference was zero in this implementation. Internal impulse response differs by up to 0.0917065 and full heat trace differs by up to 0.0942200. Independent numerical method (RK4 versus uniformization, one observed drive at t=1 per graph) agrees to 4.70e-14. [Raw results and quotient matrix](results/reality-007.json).

The equivalence is exact under the stated diffusion and access assumptions, not a claim that any imaginable experiment gives the same outcome. Internal access, different initial conditions, or a changed interaction law may break it. This example deliberately constructs highly symmetric networks and does not establish that physical spacetime is holographic. It also does not establish a continuum curvature difference.

## Research consequence

Better measurements can reduce uncertainty about observable geometry but cannot break an exact equivalence class without a change in available observables or interventions. A future inverse engine should return compatible models and identify what new experiment could distinguish them, rather than force a unique hidden geometry. Next: symmetry-breaking perturbations, a separate matrix-exponential cross-check, and scale-dependent spectral dimension under partial observation. Compare hidden-equivalent and near-equivalent graphs, include calibration uncertainty, then replicate published curved-circuit data. No novelty or physical discovery claim yet.
