# MEMBERSHIP 002 — Spectral contrast and cross-port observability

## Fixed model and targets

Keep the MEMBERSHIP 001 physical family unchanged: 18 labeled hidden sites, two connected nine-site blocks with unknown site-to-block assignment but **known sizes 9/9**, ring (degree-four cyclic nearest/next-nearest neighbor) or periodic 3x3 square torus, ascending physical site IDs determine internal ordering, common hub weight g=1/18 per site. 24,310 unordered equal-size partitions and four independent type assignments give 97,240 worlds. Target count N_T is the number of torus blocks; the dimension target is that of the uncoupled induced hidden graph at specified diffusion time t. All measurements here are exact mathematical responses, not physical readings.

The prior diagonal result is a theorem about type-only observations and known capacities. For two regions of fixed positive sizes n1<=n2, n2+1 distinct sites are necessary and sufficient to identify exact type count in the abstract binary type-only model. The adversary can answer ring through n2 queries by placing those sites inside the large ring region, keeping the other type free. For k regions, N-min(n_i)+1 forces visiting every region, which is necessary for the exact count when each type independently contributes; it is not generally sufficient to infer count if membership is unknown, because visiting all regions does not label them. Example: three known regions of six sites each require 13 queries to force visiting all; full count need not follow merely from observing both types. Unknown positive sizes including 1/17 require all 18 queries in the abstract two-region type-only model. This is a separate adversary, not a valid 4-regular ring/torus simulator on singleton regions. Do not claim that the physical nine-site model supports such a geometry. Richer local data can invalidate the type-only adversary if it exposes information about other regions or their membership; merely adding features that depend only on the addressed block need not help.

## 1. Contrast and arithmetic enclosures across diffusion times

[Source](../geometry/membership_contrast.js) · [Evidence](results/membership-contrast-001.json).

Use the same nine-site intrinsic adjacency matrices H, with L=4I-H. Vertex transitivity gives a_k=tr(H^k)/9=(H^k)_00. Set F(t)=sum_{k>=0} a_k t^k/k! and F'(t)=sum_{k>=0} a_(k+1) t^k/k!. Then the dimension is 2t(4-F'/F); the common factor exp(-4t) cancels. For a mixture of two equally sized blocks, sum their F and F' before taking the ratio. Do not average dimensions directly.

For rational t, integer walk recurrences through K=384 and exact rational term evaluation with outward rounding on a 10^30 scale bound both sums. Use a_k<=4^k, and bound the first omitted term by (4t)^(K+1)/(K+1)!, followed by a geometric tail with ratio 4t/(K+2)<1. The F' tail is bounded by four times this bound. All sums are positive; interval division and multiplication use outward rounding to the 10^-15 grid. The resulting scaled integer endpoints are the authoritative certificates; decimal numbers are for presentation. A separate binary64 eigenvalue formula cross-checks the enclosures with a 2e-14 numerical tolerance. This is a certificate of the mathematical model values, not a confidence interval for measurements.

| t | Contrast max(q_d)-min(q_d) |
|---:|---:|
| .01 | .00000199941 |
| .1 | .00193935501 |
| .3 | .03993387734 |
| .5 | .10289519145 |
| .75 | .09826804554 |
| 1 | .00010898443 |
| 1.25 | .09586201960 |
| 1.5 | .14221845089 |
| 2 | .12543364695 |
| 4 | .00643504318 |
| 8 | .00000290241 |

At t=1, the certified minimum adjacent gap is 0.000052967478254. Absolute evaluation errors of 1e-5 per value do not reverse their order (2e-5 < minimum gap); instrument or inferred-dimension error is a separate question and not modeled here. The exact count remains the primary robust structural target; dimension contrast at t=1 is a negative practical finding, not equally strong discrimination evidence.

A fine rational grid t=.970,.971,...,1.030 detects certified opposite signs of the homogeneous ring-minus-torus dimension at .999 and 1. By continuity there is at least one crossing in (.999,1). At such a crossing both individual ratios F'/F coincide, so the mixed ratio also coincides and the q_d target partition collapses to one cell. No uniqueness of the crossing or global optimum in t is claimed. At t=1.5 the contrast is roughly 1305 times the contrast at t=1; this is a post-hoc scale analysis, not a preregistered noise-robust experimental optimum. As t tends to zero or infinity, both dimensions tend to zero on these finite graphs.

## 2. Cross-port measurement class

[Source](../geometry/membership_crossport.js) · [Evidence](results/membership-crossport-001.json).

One scalar query is a unit impulse/Laplace response at physical site i read at another distinct site j, normalized as s[(sI+L_full)^(-1)]_ji at s=3/10. Reciprocal unordered pairs suffice. No diagonal readouts, simultaneous drives, hub stimuli, arbitrary linear combinations or extra frequencies. The comparisons below count scalar queries only, not time, energy or hardware setup.

For hidden sites in different blocks, the Schur complement of the hub gives the same scalar C=g^2/((s+g)(s+1+g))=25/3904. For same-block sites it is C+s[( (s+g)I+L_block)^(-1)]_ji. This follows by inverting the block diagonal hidden matrix and eliminating the hub; the coupling correction is rank one and common to all pairs because each block Laplacian has zero row sum.

At g=1/18, s=3/10, (s+g)I+L_block=(196I-45H)/45. Solve a column by rational Gaussian elimination, verify the exact linear residual, and translate its entries by graph symmetries. The four ring off-diagonal values, two torus off-diagonal values, and cross-block value are all disjoint as reduced rational numbers. 285 additional exact full-system row residuals on representative worlds verify the hub formula. Thus a cross query distinguishes cross-block membership from same-block membership; within a block it reveals type and sometimes relative internal position. This is richer than diagonal type-only access.

## 3. Single-query result

Exhaust all 153 unordered physical pairs over all 97,240 worlds. Single-query partitions have 3 to 7 cells, depending on physical address pair and allowed internal orderings. No single query identifies count on any cell. In particular, any pair can lie in different blocks and that response is independent of both types. A same-block response leaves the other type free.

Example (sites 0 and 1):

| Response (approximate) | Compatible counts | Worlds |
|---:|---|---:|
| .0064036885 (cross-block) | 0,1,2 | 51480 |
| .1041787282 (ring) | 0,1 | 22880 |
| .0995979529 (torus) | 1,2 | 22880 |

The count diameter in the worst world is 2 for every single pair. A partition with three or more observation cells is not automatically an identifying partition for the three target values.

## 4. Optimal fixed cross-only schedule

A fixed schedule corresponds to a simple graph of queried unordered pairs on the 18 sites. It guarantees the count iff every nine-site subset contains a queried edge. Necessity: if an independent nine-site subset exists, make it one block. Its type can be flipped without changing any observed cross-block response or any same-block response in the other block. Sufficiency: both blocks contain at least one queried internal edge, and the response classes distinguish types and cross-block pairs. If all observed internal edges have one type, both blocks have that type; otherwise the count is one.

Equivalently, the query graph must have independence number <=8. For a graph with m edges, choosing each vertex that is first among itself and its neighbors in a random ordering produces an independent set with expected size sum_i 1/(1+d_i). By Cauchy-Schwarz this is >=18^2/(18+2m). If m<=11, the bound exceeds 8, so some independent set contains at least nine vertices. A graph formed by two disjoint triangles and six disjoint pairs has 12 edges and independence number 8. Thus 12 is necessary and sufficient for fixed cross-only count identification in this exact family.

The explicit schedule (0,1),(0,2),(1,2),(3,4),(3,5),(4,5),(6,7),(8,9),(10,11),(12,13),(14,15),(16,17) was evaluated with the existing partition calculator for every prefix. At 11 queries 95,512 worlds have identified count and the worst-case diameter is still 1. At 12 all 97,240 have identified count, despite 10,672 observation cells (not three). Compare the fixed diagonal-only optimum of 10. A single rich scalar is not necessarily a cheaper complete experiment. Adaptive cross-only and mixed diagonal/cross optimality are unresolved; do not apply the fixed graph lower bound to adaptive strategies.

## Run and limits

```sh
node geometry/membership_contrast.js
node geometry/membership_crossport.js
```

The computational functions and their exact arithmetic assertions ran in the JavaScript evaluation environment. New standalone Node CLI execution and clean-environment CI have not been performed. No frozen THEORY sources were modified. No independent unknown-mechanism challenge, adaptive advantage, physical validation, or scientific novelty is claimed.
