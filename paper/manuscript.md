# Certified Spectral Blindness and Precision–Cost Tradeoffs in Finite Geometric Observation Models

**HOLOS research project — draft, 13 December 2026**

Research manuscript for internal review; not submitted or peer-reviewed. Authorship and affiliations remain to be confirmed.

## Abstract

We present a certified case study of geometric observability on two nine-vertex ring/torus blocks with unknown membership. First, integer heat-trace enclosures establish a common sign-changing spectral-dimension crossing in the intrinsic disjoint-union graph, strictly between 0.999754985868 and 0.999754985869, where three distinct type counts become indistinguishable to that observable. Second, at diffusion time 1.5 every pairwise target separation strictly exceeds that at all other 23 declared candidate times; no fixed or adaptive combination of these sampled times improves worst-case count resolution under uniform bounded additive error. Third, for the separate hub-coupled resolvent observation graph, ten scalar queries are necessary and sufficient for fixed mixed access, whereas six suffice adaptively and are optimal for the coarsened response alphabet. Exact enumeration covers 97,240 worlds; the full-response adaptive optimum remains open. Rational gaps certify a sufficient bounded-error margin for the six-query policy. We use established Hamming-weight gap and radius-of-information results to frame acquisition cost versus target precision. Our emphasis is exact arithmetic, checkable finite-instance guarantees, and explicitly stated observation models.

## 1. Introduction

A geometric observable can distinguish hidden configurations at one scale and collapse them at another. We examine this phenomenon in an exactly specified finite family and compare it with the information obtainable from a separate local resolvent observation system. The purpose of the small family is to make spectral and decision-tree claims checkable, not to represent arbitrary geometries.

The three case-study results are: (i) a certified common spectral crossing of the intrinsic 18-vertex graph, explained by heat-trace additivity; (ii) certified dominance of a single diffusion time among 24 sampled candidates under a uniform adversarial error model; and (iii) an exact fixed-versus-adaptive query comparison on the 19-vertex hub-coupled observation graph, including a sufficient rational classification margin. These are finite-instance results supported by exact arithmetic certificates, not general claims of priority for the underlying mathematical concepts.

Information-based complexity (IBC), partial identification, decision trees and bounded-error inverse problems provide the established conceptual setting [1–4]. The closest direct antecedent is Huffstutler et al. [5], Definition 25 and Lemma 28: for a nonconstant symmetric partial Boolean function, deterministic query complexity equals input length minus the minimum cross-output Hamming-weight gap plus one. Our site bits themselves are unweighted and exchangeable; capacity weights act on latent region types and generate the feasible Hamming layers. For either exact recovery ($h=0$) or diameter resolution ($h>0$), when $0<\delta_h<\infty$ choose region subsets $S,T$ attaining the minimum weight gap with $|q(S)-q(T)|>h$. Restrict the binary site vectors to the two complete Hamming layers of weights $W(S)$ and $W(T)$, and label the layers by distinct Boolean outputs. Arbitrary membership admits every vector in each layer for its chosen subset. A successful diameter-resolution transcript cannot be compatible with both layers, since it would admit the two incompatible counts. Consequently it determines this partial Boolean function, whose GAP is $\delta_h$; Lemma 28 gives the lower bound $N-\delta_h+1$. The compatible-weight-window argument in Section 2 attains it. The same reduction handles both exact and diameter recovery, even if other latent counts share a weight. Thus the positive-gap formula is a consequence of established query complexity, not a theorem claimed as original here. A zero gap means two incompatible counts share an identical complete observation, giving elementary structural nonidentifiability. Weighted symmetric gates [6] concern weights on input coordinates, unlike the latent capacities here. The framework and standard radius of information [1] support the geometric case study and its exact arithmetic witnesses.

The supporting capacity model uses binary site-type queries with arbitrary known capacities; the spectral oracle and the scalar resolvent oracle are distinct observations on the two equal-size blocks. Their costs share a target-diameter interpretation, not a common measurement unit.

## 2. The capacity-induced observation relation

Suppose three unobserved regions contain respectively 3, 6 and 9 labeled sites. Each region is uniformly of type R or T, but membership is unknown. Observing the type of all 18 sites need not identify the number of T regions. If nine sites are T, those sites may form the capacity-nine region or the union of the capacity-three and capacity-six regions. The same full binary observation admits counts one and two. Exact recovery is impossible even with complete access. In contrast, ten distinct site queries suffice to constrain the count to diameter one, and nine do not.

Let positive integer capacities be $n_1,\ldots,n_k$, with $N=\sum_i n_i$. The world consists of a partition of the $N$ labeled sites into regions of these capacities, together with an independent binary type assignment to each region. All memberships of the stated sizes and all assignments are admitted. A query reveals only the type of one selected physical site. Repeated queries add no information in this exact model.

Let $S\subseteq\{1,\ldots,k\}$ be the set of T regions, $W(S)=\sum_{i\in S}n_i$ and $q(S)=|S|$. After $m$ distinct queries let $b$ be the number of T responses and $u=N-m$ the number of unobserved sites. The compatible target set is exactly

$$
C(b,m)=\{q(S): b\le W(S)\le b+u\}.
$$

Necessity follows by counting the observed sites of both types. For sufficiency, the $b$ known T sites and $m-b$ known R sites fit the respective type capacities; assign the remaining sites to the two types to reach $W(S)$ and $N-W(S)$, then partition each type into regions of the specified capacities. Arbitrary membership is essential to this completion argument.

### Resolution-dependent budget (consequence of GAP and the observation window)

For integer allowed diameter $h\ge0$, define

$$
\delta_h=\min\{|W(S)-W(T)|: |q(S)-q(T)|>h\},
$$

with the empty minimum equal to infinity. The optimal deterministic worst-case number of site-type queries is

$$
m_h=\begin{cases}
0 & \delta_h=\infty,\\
N-\delta_h+1 & 0<\delta_h<\infty,\\
\text{impossible} & \delta_h=0.
\end{cases}
$$

*Proof.* If the set of violating pairs is empty, the prior target diameter is at most $h$. If two violating counts have the same subset weight, every complete type vector of that weight is compatible with both, so even all sites do not guarantee the requested resolution. Otherwise, once $m>N-\delta_h$ distinct sites are queried, the compatible weight window has width smaller than $\delta_h$. It cannot contain any violating pair. For necessity, take a minimizing pair with weights $W_1\le W_2$. On an adaptive path, answer T for $W_1$ distinct queries and R for $N-W_2$ more distinct queries, returning consistent labels to repeats. Both worlds remain completable at every prefix, including the prefix of length $N-\delta_h$. The strategy cannot guarantee diameter at most $h$ there. A fixed distinct-site schedule attains the bound. $\square$

For any complete type vector, the possible counts depend only on its Hamming weight. The direct adversary above is included for self-contained verification; the positive-gap lower bound is also exactly the two-layer consequence of [5] given in the introduction. The zero-gap branch is nonidentifiability, not a separate novelty claim. The subset capacities generate the promise and the possibly set-valued target relation. The queried coordinates have unit weight; this is not a pooled group-testing problem.

| Capacities | Exact count (h=0) | Diameter ≤1 | Diameter ≤2 | Diameter ≤3 |
|---|---:|---:|---:|---:|
| 3,6,9 | Impossible | 10 | 1 | 0 |
| 5,6,7 | 15 | 8 | 1 | 0 |
| 4,6,8 | 17 | 9 | 1 | 0 |
| 9,9 | 10 | 1 | 0 | 0 |

For 3,6,9, weight nine gives counts one and two, so $\delta_0=0$. The minimum weight gap between counts differing by more than one is nine, giving $m_1=18-9+1=10$. The other entries follow from enumerating subset weights; the executable audit independently checks every possible observed count and budget in these examples. Equal capacities $n$ give $W(S)=nq(S)$, so exact count identification coincides with the minimum budget forcing a visit to every region. Unequal capacities can break that coincidence.

![Exact precision-cost curves](figures/precision-cost.svg)

*Figure 1. Minimum worst-case acquisition cost by permitted compatible count diameter. The missing exact-count point for capacities 3,6,9 represents impossibility, not an unmeasured or infinite numeric observation. Lines connect discrete resolution levels for readability.*

### Radius of information

For a nonempty compatible finite set $C\subseteq\mathbb R$, the minimax absolute error over unrestricted real estimates $a$ satisfies

$$
\inf_a\max_{q\in C}|a-q|=\frac{\max C-\min C}{2}.
$$

The two extremes give a lower bound, and their midpoint attains it. This standard IBC identity [1] turns the resolution-dependent budget into an exact cost-of-precision curve: $m_h$ is the minimum cost guaranteeing worst-case absolute estimation error at most $h/2$. Integer-only estimators have an additional rounding constraint; no such constraint is assumed here. The impossibility branch is a limit of the information itself rather than a failure of an estimator.

## 3. A finite geometric instance: spectral scale and blindness

Consider two nine-site blocks of independently chosen type R or T with arbitrary unknown membership and ascending site-ID internal ordering. R is the degree-four circulant on nine vertices with offsets ±1 and ±2; T is the periodic 3-by-3 square grid. There are $\binom{17}{8}=24310$ unlabeled partitions (canonical first block contains site zero) and 97240 worlds after choosing types. The target $q$ is the number of T blocks, so $q=0,1,2$.

Throughout, $L$ denotes the unnormalized combinatorial graph Laplacian (degree minus adjacency), not the normalized graph Laplacian. We distinguish the intrinsic 18-vertex graph with Laplacian $L_{\mathrm{int}}=L_1\oplus L_2$ from the 19-vertex observation graph with Laplacian $L_f$, formed by adding a common hub with edge weight $g=1/18$ to every hidden site. The spectral observable concerns only the intrinsic graph; the scalar resolvent measurements in Section 4 concern only the hub-coupled observation graph. The direct sum makes the intrinsic heat trace additive over components (with size weights when normalized); that direct-sum identity does not transfer to the hub-coupled graph.

For any intrinsic graph or component with $n$ vertices, define the heat trace normalized by vertex count, $P(t)=\operatorname{tr}(e^{-tL})/n$, and its spectral dimension

$$
d_s(t)=-2t\frac{P'(t)}{P(t)}.
$$

Each block has adjacency matrix $H$ and $L=4I-H$. Vertex transitivity gives closed-walk counts $a_j=(H^j)_{00}$. With $F(t)=\sum_{j\ge0}a_jt^j/j!$, the dimension equals $2t(4-F'/F)$. The standard graph heat-trace representation (see [7]) makes the direct-sum mixture transparent. If $P=\sum_i a_iP_i$ with positive constant weights $a_i$, differentiation gives $d_s=\sum_i\omega_i d_i$, where $\omega_i=a_iP_i/\sum_j a_jP_j>0$ and $\sum_i\omega_i=1$. Thus the dimension lies between the component dimensions and coincides with both at a two-component crossing. This is an elementary consequence of trace additivity and the definition, not a new lemma. For the intrinsic mixed world, in particular,

$$
d_{RT}=\frac{P_Rd_{RR}+P_Td_{TT}}{P_R+P_T}.
$$

The positive weights force the mixed value strictly between the homogeneous values unless all three coincide. Certified opposite signs of $d_{RR}-d_{TT}$ at the endpoints 0.999754985868 and 0.999754985869 prove by continuity the existence of a common crossing $t_*$ strictly inside this interval. This certified sign-changing crossing is an exact noninjectivity certificate on the target domain. A root persists under sufficiently small continuous perturbations preserving the endpoint signs, and the common coincidence follows whenever the additive two-component construction is preserved. Neither uniqueness nor transversality is claimed. Uniform rescaling of the combinatorial Laplacian gives $d_{cL}(t)=d_L(ct)$ for $c>0$, so the crossing time rescales inversely; its proximity to unity has no established invariant significance. At $t=1.5$ the certified ordering is RR > RT > TT and each target is identified by an exact measurement.

![Intrinsic 18-vertex graph: target partitions and sampled spectral contrast](figures/scale-partitions.svg)

*Figure 2. Intrinsic 18-vertex disjoint-union graph (not the hub-coupled observation graph): target partition at the certified crossing, the separating scale and their joint exact observation, with sampled spectral contrast. The crossing is not simply a small rounded gap. The joint partition is no finer than the discrete partition at the separating scale. Late-time numerical contrast below the enclosure grid is illustrative, not certified nonzero.*

At small times the intrinsic spectral dimension vanishes since its heat trace is smooth and positive at zero. At late times the vertex-count-normalized intrinsic heat trace tends to the zero-eigenvalue multiplicity divided by graph size; its derivative decays exponentially, and the dimension again vanishes. A finite-time dimension is not a topological invariant or a claim about continuum geometry.

### Bounded-error dominance on the declared candidate set

Let $O(q,t)=d_s(q,t)$ and $y_t=O(q,t)+e_t$, with $|e_t|\le\varepsilon$. Errors can be chosen arbitrarily within their individual bounds, with no additional joint constraints. Exact equivalence partitions no longer describe the information; intersect the compatible sets associated with the measured values.

Two counts can be jointly consistent with a measurement at $t$ iff their separation is at most $2\varepsilon$. If a candidate $t_d$ maximizes every pairwise separation over a declared finite set, any pair separated by another candidate is also separated by $t_d$. Conversely, a pair unresolved at $t_d$ admits a common midpoint at every candidate. Returning those midpoints along any deterministic adaptive path proves that no fixed or adaptive combination improves the worst-case diameter over one reading at $t_d$. This is a pairwise overlap argument, not equality of the realized compatible sets for every possible transcript.

For 24 rational candidate times from 0.01 to 100, $t_d=1.5$ strictly dominates every other candidate in all three pair gaps. At $t_d$, the respective gaps for pairs (0,1), (0,2), (1,2) are approximately 0.069713057, 0.142218451 and 0.072505394. The comparison uses outward-rounded integer enclosures; all 69 comparisons are strict. The original 19-point set already extended to 16; the five added times (5,10,25,50,100) all pass. At times 25,50,100 each gap is bounded above by $10^{-15}$ at the output resolution. This is not a proof of continuous-time global dominance. The critical observable-error thresholds for diameter zero and one are respectively enclosed in [0.034856528497478,0.034856528497479] and [0.071109225445801,0.071109225445802]. Strictly below the lower endpoint the guarantee holds; at or above the upper endpoint it cannot be guaranteed with any candidate policy. Nonzero observable error can still give zero count-estimation error because the target is discrete.

## 4. Fixed versus adaptive scalar resolvent queries

We now use the distinct 19-vertex hub-coupled observation graph defined in Section 3, with coupling $g=1/18$. For its full Laplacian $L_f$ the permitted observation is one normalized scalar $s[(sI+L_f)^{-1}]_{ji}$ at $s=3/10$, either diagonal ($j=i$) or a distinct unordered pair. No simultaneous drives, other frequencies, arbitrary linear combinations, or hub stimuli are included. Scalar query count does not model energy, experimental setup time or hardware cost.

The hidden block matrix is $D_r=(s+g)I+L_r$. Since $D_r^{-1}\mathbf1=\mathbf1/(s+g)$, elimination of the hub gives the common additive correction

$$
C_0=\frac{g^2}{(s+g)(s+1+g)}=\frac{25}{3904}.
$$

A cross-block query equals $C_0$ independent of both types and internal positions. A same-block query equals $C_0+s(D_r^{-1})_{ji}$. Rational Gaussian elimination of $(196I-45H)/45$ gives disjoint response classes: R, T, or C (cross-block) for distinct sites; R or T for diagonals. Full exact responses can contain additional position information.

**Fixed lower bound.** A fixed mixed schedule with $d$ distinct diagonal sites and $e$ distinct cross edges can delete the diagonal sites and at most one endpoint of each remaining edge, leaving at least $18-d-e$ unmarked mutually nonadjacent sites. If $d+e\le9$, nine of them can constitute a block with no type-sensitive query. Flipping its type preserves the complete transcript while changing the target. Ten diagonal queries suffice because each block contains nine sites. The fixed mixed optimum is therefore ten, including under full rational responses.

**Adaptive policy.** Query disjoint pairs (0,1),(2,3),(4,5),(6,7). If a cross response C is encountered, read both endpoints diagonally and return the sum of their type-T indicators. If both same-block types occur, return one. If four pair responses all reveal the same type, eight sites have that type; read sites 8 and 9 diagonally, stopping on a different type or concluding both blocks have the same type. Every leaf identifies the count; the maximum cost is six. Exhaustive enumeration gives 34 reachable leaves and depths two through six on respectively 6864, 53064, 24264, 7674 and 5374 worlds.

**Coarsened lower bound.** For an arbitrary policy on the R/T/C alphabet, answer R to the first four queries; at most eight distinct addressed sites can be placed in one ring block A. If query five uses at most nine addressed sites in total, continue with R. Otherwise it is a pair of two fresh sites, place one in A and one in B, and answer C. In either case complete the membership with both RR and RT types compatible. No deterministic five-query policy can identify the target on all worlds. Six is thus optimal on the coarsened alphabet. The full rational-response adaptive optimum is only bounded between two and six, since the adversary has not specified position-sensitive exact responses. Adaptivity separations and decision-tree adversaries are standard [3]; these constants are results for the specified geometric instance.

## 5. Policy-specific measurement precision

For disjoint exact response classes, half their minimum interclass gap is a sufficient uniform additive error margin for nearest-template classification. The six-query policy uses only the four specified disjoint pairs and diagonals. Exact rational comparisons give:

| Required classification | Minimum interclass half-gap |
|---|---:|
| Common off-diagonal class decoder, all pairs | 110716875/1079254588984 |
| Each of the four policy cross pairs | 2471911425/1079254588984 |
| Diagonal | 592950375/539627294492 |

The diagonal margin binds; it is approximately 0.001098814646798. Under the exact forward model, if every scalar error has absolute value strictly smaller than this bound, nearest-template classification is correct at every queried node. Induction along the decision tree establishes the same terminal count in at most six scalar queries. The bound permits arbitrary correlated errors within the per-scalar bound, but does not cover unknown gain, offset, model mismatch or unbounded noise. The approximately 10.71 ratio is a comparison of sufficient *classification* half-gaps, not a ratio of optimal noisy-policy margins or transcript tolerances. The spectral-dimension oracle in Section 3 has a different observable and error unit.

## 6. Exact arithmetic and reproducibility

The rational resolvent solver verifies exact linear residuals, with additional full-system residual checks for the hub reduction. The integer spectral certificate uses positive closed-walk coefficients bounded by $4^j$. For truncation order $K$, the tail of $F$ is bounded by the first omitted dominating term $(4t)^{K+1}/(K+1)!$ multiplied by $1/(1-4t/(K+2))$, whenever the denominator is positive. The $F'$ tail is bounded by four times that quantity. Integer outward rounding at internal scale $10^{30}$ and output scale $10^{15}$ encloses the ratio; rational times and exact scaled endpoints are authoritative. The original archive uses $K=384$; the five extended times use $K=2048$. Floating-point eigenvalue checks are supplemental, not the basis of the proofs.

The finite enumeration checks the policy across all 97240 worlds, while the adversary and completion arguments supply the lower bounds. The archive audit evaluates the tree's actual query-specific class alphabet rather than assuming the smallest global response gap applies to every query.

See [reproduction instructions](REPRODUCIBILITY.md) and the [literature audit](literature-audit.md). The historical results and certificate sources are linked in [the research report](../research/030-limits-of-knowledge.md). Targeted Node replay of the spectral modules matched the integer-certificate projection checksum with source blob hashes checked. Whole regenerated JSON byte equality has not been established: the locally regenerated input and output archives differ in bytes from committed archives, and complete source/archive checkout was blocked by DNS. The precise origin of all byte differences has not been isolated. Fresh-checkout verification subsequently succeeded: the [archived execution record](../research/results/paper-verification-001.json) records 13 reproduced geometry modules, 20,242 numeric comparisons, 12,162 exact comparisons, five passing observability tests, and a maximum numeric difference of $2.220446049250313\times10^{-16}$. The first workflow's browser job failed because of runner compatibility; the [retry on Ubuntu 24.04](https://github.com/gryszzz/HOLOS/actions/runs/49165541017) completed successfully. Those runs verified earlier revisions of the frozen scientific artifacts, not this editorial commit. A final tagged-release run remains a publication requirement. Exact integer and rational comparisons, rather than floating-point display strings, are the decisive certificate checks.

## 7. Discussion and scope

A target can be unidentifiable at exact precision yet attainable at a coarser precision. Better observation access changes the cost curve; a different scale changes the separation of response intervals. But more observations need not improve the worst-case resolution if one candidate dominates every pairwise separation. These facts are complementary manifestations of partial identification under declared information, rather than evidence of a universal physical law.

The model assumes known capacities and unrestricted membership, ideal graph responses and fixed permitted interventions. Global spectral trace data are not arbitrary local readings. No physical apparatus, continuum reconstruction, general multiscale advantage, optimal noisy decision tree, continuous-scale maximum or independent unknown-mechanism validation is claimed. The paper deliberately stops at the certified finite instances. The positive-gap budget is credited to established query complexity; novelty of the specific finite geometric instance relative to all prior work is not established. No additional scientific experiment is part of this draft.

## AI assistance and responsibility

AI tools assisted with code generation, draft writing and editing, proof-checking assistance, and literature search. The human author must review the final manuscript, confirm the scope of this disclosure, and accept responsibility for its claims, citations and artifacts before submission. Authorship remains to be confirmed; AI tools are not authors.

## References

1. Traub, J. F., Wasilkowski, G. W., and Woźniakowski, H. *Information-Based Complexity*. Academic Press, 1988.
2. Manski, C. F. *Partial Identification of Probability Distributions*. Springer, 2003.
3. Buhrman, H., and de Wolf, R. [Complexity measures and decision tree complexity: a survey](https://doi.org/10.1016/S0304-3975(01)00144-X). Theoretical Computer Science, 2002.
4. Engl, H. W., Hanke, M., and Neubauer, A. *Regularization of Inverse Problems*. Kluwer, 1996.
5. Huffstutler, T., Kapshikar, U., Miloschewsky, D., and Podder, S. [A Framework for Ruling out Quantum Speedups](https://doi.org/10.4230/LIPIcs.MFCS.2026.10). MFCS 2026, Definition 25 and Lemma 28.
6. Sakai, T., Seto, K., Tamaki, S., and Teruyama, J. [Bounded Depth Circuits with Weighted Symmetric Gates: Satisfiability, Lower Bounds and Compression](https://doi.org/10.4230/LIPIcs.MFCS.2016.82). MFCS 2016.

7. Tsitsulin, A., Mottin, D., Karras, P., Bronstein, A., and Müller, E. [NetLSD: Hearing the Shape of a Graph](https://arxiv.org/abs/1805.10712). KDD 2018. Cited for graph heat-trace representation, not for the particular dimension-mixture formula.

The manuscript bibliography is provisional and requires final bibliographic and related-work review before submission.
