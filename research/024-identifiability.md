# HOLOS IDENTIFIABILITY 001–002

Central question: Which geometric properties are forced by observations, under explicitly stated assumptions about the hidden system?

## 001: Heterogeneous hidden worlds

Build eight hidden blocks of 1,024 sites each, connected only through a common hub with weight g=1/8192 per hidden vertex. Each block is either a periodic degree-four ring (nearest and next-nearest neighbors) or a 32 x 32 square torus. Equal block sizes, known block membership, known coupling, symmetric linear diffusion, calibrated local collocated impulse/readout access and the two allowed block families are supplied assumptions. The unknown assignment spans all 256 binary patterns. The target is the intrinsic spectral dimension of the **uncoupled induced hidden graph**, not the full hub-coupled graph and not spacetime.

The hub and uniform hidden vector form an invariant subspace independent of the assignment. Consequently a hub-only input/readout has identical transfer for all 256 patterns. More generally, the zero-sum subspace of each block is invariant under the full Laplacian, with that block's intrinsic Laplacian shifted by g. A port in one block has projection only onto the uniform subspace and its own block's zero-sum modes (including any other block-constant modes, which are common). Any alteration to unprobed blocks preserving their size and row sums is therefore invisible to the full transfer between the hub and probed blocks. This is a model-specific exact equivalence, not a general statement about heterogeneous networks.

At t=16 the target dimension is 2t times the heat-trace-weighted mean of the eigenvalues. If k of eight blocks are tori, then d(k)=((8-k)Q_ring+k Q_torus)/((8-k)P_ring+k P_torus), with P=mean(exp(-t lambda)) and Q=mean(2t lambda exp(-t lambda)). Do not average local dimensions arithmetically. Across all assignments, d ranges from 1.0054243 to 2.0161097. One measured ring-type block does not imply global dimension one.

A new hidden port directly measures normalized real Laplace diagonal s G_hh(s); this is not the same as the older damping-at-hidden-site protocol. For block family j, the response is

    s * [ (s+1)/(N*s*(s+1+g)) + mean_j(1/(s+g+lambda)) - 1/(N*(s+g)) ].

A direct matrix implementation on 49-node mixed worlds (three assignments, three s values, four diagonal ports) agrees to 9.25e-15 maximum absolute discrepancy. This checks formulas in small explicit examples, not independent external replication.

Ten candidate s values .0001,.0003,.001,.003,.01,.03,.1,.3,1,3. Max template separation 0.0364371 at s=.3; fixed s=.1 separation .0334162. The finite-family investigator retains each block type whose template matches its observations within the stated deterministic absolute error bound plus numerical slack. Enumerate all possible remaining counts k and bound d(k); if no type survives, throw inconsistent bank rather than extrapolate. Ground truth is evaluator-only.

Test all 256 assignments for each of four absolute-error levels (0.1,0.4,0.75,2 times the best separation), three policies and four successive scalar readings. Independent uniform bounded synthetic noise within each run, deterministic paired seeds, and random-port selection seeded separately. Active policy prioritizes unresolved blocks and unvisited blocks, using best s. Fixed observes four distinct blocks at s=.1. Random chooses blocks with replacement using best s. With this four-reading budget and eight blocks the active policy always chooses distinct previously unvisited blocks in index order: it is **identical to a fixed distinct-port policy at best s**, so this experiment does not establish adaptive advantage. Random-with-replacement is a weaker coverage comparator. Equal reading count is not equal time or energy.

| Absolute error | Active mean final width | Fixed at s=.1 | Random with replacement |
|---:|---:|---:|---:|
| .003644 | .324469 | .324469 | .406355 |
| .014575 | .324469 | .324469 | .406355 |
| .027328 | .499903 | .526629 | .536485 |
| .072874 | .776651 | .787210 | .789759 |

All 12,288 interval checks contain truth across the enumerated worlds, policies, error settings and observation counts. Not 12,288 independent worlds. No tested interval excludes truth, but many intervals remain broad. When 2e is at least the template separation, there exist responses compatible with both block types; bounded adversarial error can prevent guaranteed identification even with repetition. The stochastic tests do not prove a worst-case acquisition advantage.

## 002: Direct joint spectral bounds

Separate from THEORY, extend the REALITY 014 global resolvent method to jointly constrain the ratio Q/P rather than combining independent numerator and denominator bounds. This is established fractional programming via linear optimization, motivated by the reviewer's result; it is a new implementation on fresh examples, not a reproduction of the reviewer's exact original 30 cases.

Assume an unknown nonnegative unit-mass spectral measure supported on [0,12] and 18 calibrated global normalized resolvent readings s/(s+lambda), with s log-spaced .002–12 and known absolute error. Use a 601-point grid, barycentric interpolation error allowances for each kernel, and floating-point LP dual residual correction (fallback to objective minimum minus slack on solver failure). For trial r, certify a conservative lower bound on Q-rP and on rP-Q with interpolation allowances, narrowing the separate ratio interval using ten bisection iterations per endpoint. This avoids relying on a point spectrum fit. Ordinary floating point and heuristic numerical slack are not formal proof certificates.

Executed locally with SciPy 1.17.0 at t=16, four fresh spectra (weighted ring, anisotropic torus, weighted three-dimensional periodic lattice and mixed spectrum), two bounded noise levels 1e-6 and 1e-4, RNG seed 26201. All eight intervals cover ground truth and are narrower than the separate bounds from the same grid and data, by 11.1–74.6%. For the weighted cube at higher noise: [0,31.4583] to [0,12.4113], still not informative about a unique dimension. Mixed low-noise: [.05015,1.22300] to [.90459,1.20279]. Numerical fallback may contribute to wide separate bounds; no claim of a globally optimal bound or external validation. The assumptions here require **global** spectral observations; applying them to arbitrary single-port measures would be invalid.

## What remains

Unknown-mechanism challenge is blocked on the missing exact patch and challenge kit and independent workspace. No independent score generated, no frozen theory files modified. Do not tune THEORY on the rehearsal. The user's reported 10/24 V1 and V2 result is not a reproduced or independent result.

Next: remove known block labels, test irregular nontransitive graphs and unknown weights; derive partial global trace constraints from explicitly sampled sites with known inclusion probabilities; compare against strong fixed best-frequency and no-replacement controls at matched acquisition costs; develop continuous-time predictive models separately and independently verify on new data. No physical validation, published holographic replication or literature novelty review performed.

## Reproduce

```sh
node experiments/identifiability_blocks.js
python experiments/identifiability_joint.py
```

Python needs NumPy and SciPy. JS function body executed in evaluation environment; standalone Node CLI not separately tested. Python script executed in local container. [001 evidence](results/identifiability-001.json) · [002 evidence](results/identifiability-002.json).
