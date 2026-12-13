# Limits of Knowledge 001 — Certified instances of partial identification

This research track applies established query complexity, information-based complexity, partial identification and inverse-problem stability to HOLOS's explicit finite families. It does not introduce a new general theory of knowledge. The potentially distinctive contributions to investigate are the exact subset-weight formulas, rational/arithmetic certificates, a proved adaptive gap in a concrete graph family, and an algebraically certified spectral crossing. Priority and originality have not been established.

## Resolution-dependent query threshold

Assume known positive capacities n_i, N=sum n_i, arbitrary unknown site membership and exact binary type-only site measurements. Let W(S)=sum of capacities of type-T regions, q(S)=|S|, and let h>=0 be an integer allowed diameter of the compatible count set (not an estimator's absolute error).

After m distinct queries, b of type T, u=N-m, count q(S) is feasible iff b<=W(S)<=b+u: measured T and R sites fit those capacities, and arbitrary membership permits completing both type sets and partitioning them into regions. Thus two counts with difference >h can coexist in a transcript iff some length-u window contains their respective subset weights. Set delta_h=min{|W(S)-W(T)|: |q(S)-q(T)|>h}, with minimum of the empty set +infinity.

The exact worst-case threshold is m_h=N-delta_h+1 for finite positive delta_h; zero when delta_h=+infinity (the prior target set already has diameter <=h); no finite guaranteed budget when delta_h=0. Necessity: for a minimizing pair W1<=W2, answer W1 type-T and N-W2 type-R queries along an adaptive path of length N-delta_h. Both worlds remain completable at every prefix. Sufficiency: an interval of width <delta_h cannot contain a violating pair. Repeats add no information. This is a deterministic worst-case statement, not a sample-complexity claim for random labels.

| Capacities | h=0 | h=1 | h=2 |
|---|---:|---:|---:|
| 9,9 | 10 | 1 | 0 |
| 5,6,7 | 15 | 8 | 1 |
| 4,6,8 | 17 | 9 | 1 |
| 3,6,9 | Impossible | 10 | 1 |

For a scalar target and unrestricted real estimates, the optimal worst-case absolute error is exactly half the compatible-set diameter: the two extremes give the lower bound by the triangle inequality, and their midpoint attains it. Consequently the table is an exact information-based-complexity precision-cost curve: columns h=0,1,2 correspond to worst-case error 0, 1/2, 1 respectively. An integer-valued estimate would have a different rounding constraint.

## Policy-specific measurement margin

At s=3/10, g=1/18 in the existing equal-nine-site-block model, all margins below are HALF the minimum gap between different required response classes. The exact rational diagonal responses are 568759547927/3487922115392 and 13561007/84299072. Their difference is approximately .002197629293597; its half is 592950375/539627294492. This is not the approximately .001098815 raw gap between a ring and a torus off-diagonal value.

The archived 34-leaf adaptive policy uses only cross pairs (0,1),(2,3),(4,5),(6,7) and diagonal reads. Check the allowed exact responses for each pair against the full enumerated archive, not a global seven-value decoder. For adjacent addresses in one block the rank difference is one; the ring response is fixed, and torus responses can vary by row wrap. Their different-class half-gap is the same for each of the four pairs.

| Classification | Exact half-gap | Approximate |
|---|---|---:|
| All cross pairs, common template alphabet | 110716875/1079254588984 | .000102586429680 |
| Cross pairs actually used by tree | 2471911425/1079254588984 | .002290387690014 |
| Diagonal | 592950375/539627294492 | .001098814646798 |

Under the exact forward model, a uniform per-scalar additive error |e| strictly below the minimum of the last two half-gaps ensures nearest-template class decoding at each query is correct. By induction on the decision tree, every branch and terminal count is the same as in the noiseless execution; at most six scalar queries. This includes arbitrary correlated bounded errors but not model mismatch, unknown gain/offset or unbounded noise. No transcript-consistency tolerance beyond this bound or optimal noisy policy is proved. The ratio 10.711... compares the sufficient tree margin to the unrestricted cross-pair global class-decoder margin, not two optimal noisy acquisition policies. The raw off-diagonal gap cited in review is irrelevant to the tree's diagonal margin. [Rational audit and window enumeration](../geometry/limits_of_knowledge.js) · [Evidence](results/limits-001.json).

## Scale-dependent identifiability

For a finite world domain D, exact observable O(w,t) induces a partition P_t by equality of O. For target q, define R_q(t)=max over cells C of P_t of diam q(C). A completely target-blind scale is one at which R_q(t)=diam q(D) (worst-case complete ambiguity); distinguish this from the stronger condition that O is constant on D, or that every cell has the full target set. Partial blind scales can be defined by a prescribed ambiguity threshold or by maximizers of R_q on a declared scale domain. For nonordered targets use compatible target sets. Partitions on worlds need not induce equivalence relations on target values if nuisance membership causes possible-observation sets to overlap. If O factors through q, a partition of target values is well-defined.

Joint exact observation at scales in T induces the common refinement (intersection of the equivalence relations) of P_t, t in T. It is at least as fine as every component; strict refinement is not guaranteed, and a single injective scale already suffices. Worst-case target ambiguity cannot increase. In the nine-site spectral example, O=d_s(t) factors through torus count: all three values coincide at the certified crossing in [.999754985868,.999754985869], but are pairwise distinct at t=1 and 1.5. Thus the common refinement of the exact crossing and t=1.5 restores discrimination relative to the crossing, not relative to t=1.5 itself. The t=1 separation is small but nonzero. No demonstrated strict multiscale advantage over the best single scale; bounded-error compatibility sets, rather than exact partitions, are needed for a noisy multiscale claim. [Crossing proof](027-membership-contrast-crossport.md).

## Bounded-error multiscale audit — a negative result

Let y_t=O(q,t)+e_t with |e_t|<=epsilon, where each error may be chosen adversarially within its bound. The compatible targets for observed y are the intersection over queried scales of {q: |O(q,t)-y_t|<=epsilon}, not a partition. Exact identification in the worst case requires that every pair of distinct counts have at least one queried scale whose response gap exceeds 2epsilon. More generally, guarantee diameter <=h iff this holds for all pairs whose count difference exceeds h. Necessity follows from choosing a common midpoint response at each query for any pair whose intervals overlap everywhere, including along an adaptive path. Sufficiency follows because a jointly compatible pair must satisfy every interval constraint.

For the existing 19 archived candidate times, the integer endpoint enclosures establish that t=1.5 strictly dominates every other candidate in all three pairwise separations:

| Count pair | Gap at t=1.5 (approx.) | Largest other gap upper bound (approx.) |
|---|---:|---:|
| 0,1 | .069713056994957 | .062125708603588 |
| 0,2 | .142218450891603 | .125433646946366 |
| 1,2 | .072505393896646 | .063307938342779 |

The actual comparisons use exact scaled integer bounds, not the displayed decimals. Thus a single observation at t=1.5 has the same worst-case target-diameter guarantee as all 19 scales together, for every uniform epsilon. Adaptively choosing among these scales cannot beat it either: any unresolved pair at the dominant scale has overlapping response intervals at every candidate, and an adversary can return common midpoint readings throughout. Repetition does not shrink the adversarial bound. This is not equality of every realized compatible set, nor a claim about continuous times, scale-dependent uncertainties, correlated error constraints, stochastic averaging, or arbitrary graph families.

The critical uniform error for exact count recovery is enclosed in [.034856528497478,.034856528497479]; for diameter <=1 it is enclosed in [.071109225445801,.071109225445802]. Below the respective lower endpoint the guarantee holds, at or above the upper endpoint no permitted scale strategy can guarantee it. These are errors on the ideal dimension observable, not physical voltage tolerances.

[Exact archive audit](../geometry/multiscale_limits.js) · [Integer witnesses](results/limits-multiscale-001.json). No strict multiscale advantage over the best single candidate is demonstrated. The meaningful next question is whether another physically justified observable family, or a justified scale-dependent uncertainty model, admits complementary pairwise separation. Do not introduce a hand-picked noise schedule merely to manufacture a positive example.

### Extended late-time check (24 candidate scales)

The original set already spans 0.01–16, with t=1.5 interior. To rule out an endpoint/truncated-range explanation, evaluate the five requested additional times 5,10,25,50,100 with the same walk-series enclosures. Increase the truncation order from 384 to 2048 (the original default and archive remain unchanged); the geometric tail ratio 4t/(K+2) is below one throughout. All 15 additional pairwise upper bounds are strictly smaller than their corresponding t=1.5 lower bounds.

| t | Gap 0–1 | Gap 0–2 | Gap 1–2 |
|---:|---:|---:|---:|
| 1.5 | .069713056994957 | .142218450891603 | .072505393896646 |
| 5 | .000508374194494 | .001016773022840 | .000508398828346 |
| 10 | 2.6157275e-8 | 5.2314550e-8 | 2.6157275e-8 |
| 25 | <=1e-15 | <=1e-15 | <=1e-15 |
| 50 | <=1e-15 | <=1e-15 | <=1e-15 |
| 100 | <=1e-15 | <=1e-15 | <=1e-15 |

The late-time upper bounds are at the 10^-15 endpoint resolution, not exact zeros. The 24-point set now spans 0.01–100, with 69 strict pairwise dominance comparisons (54 original, 15 additional). The pair-overlap argument gives a theorem on this finite candidate set, not an assertion that the continuum has a global maximum at t=1.5. In fact, all pairwise maxima need not share a continuous-time maximizer. If any candidate separates a pair under the uniform error bound, the dominant candidate also separates it; the converse is not implied. Failure at the dominant candidate implies failure at every candidate. The same midpoint adversary covers fixed and adaptive selection.

At t=1.5 the certified order is RR > RT > TT, with the mixed value strictly between the other two. The count-diameter-one threshold is half the extreme (0,2) gap; the exact-count threshold is half the minimum pair gap. Their ratio is approximately 2.04005, a ratio of allowable observable errors, not query budgets. A discrete target can be identified exactly in the presence of nonzero observable error if the response intervals are separated. Hence an error bound .025 on the ideal observable still yields zero count-estimation error in this model.

The limiting behavior follows from the finite Laplacian spectrum: P(t) tends to 1 at t=0 and to the zero-eigenvalue multiplicity divided by the vertex count at infinity (not a decaying exponential alone). The logarithmic derivative vanishes at both limits. These are asymptotic and sampled-scale results; no claim of monotonic contrast or a unique continuous peak.

[Extended sweep code](../geometry/multiscale_extended.js) · [Integer evidence](results/limits-multiscale-extended-001.json) · [Standalone Node replay](results/limits-multiscale-node-001.json). Node 22.16.0 ran both contrast and extended-sweep CLIs successfully with matching source Git blob hashes and matching integer-certificate projection checksum; whole regenerated JSON hashes differ from the archives, and no full checkout or clean CI has yet been verified.

## Literature positioning — initial orientation, not novelty review

- Harry Buhrman and Ronald de Wolf, [Complexity measures and decision tree complexity: a survey](https://www.sciencedirect.com/science/article/pii/S030439750100144X) (2002): worst-case decision-tree query complexity.
- Burr Settles, [Active Learning Literature Survey](https://research.cs.wisc.edu/techreports/viewreport.php?report=1648) (2009): selecting informative queries; statistical learning settings are distinct from our deterministic adversary.
- Charles F. Manski, [Partial Identification of Probability Distributions](https://link.springer.com/book/10.1007/b97478) (2003): identification regions under maintained assumptions.
- J. F. Traub, G. W. Wasilkowski and H. Woźniakowski, [Information-based Complexity](https://dblp.dagstuhl.de/rec/books/daglib/0069073.html) (1988); Traub and Woźniakowski, [Measures of uncertainty and information in computation](https://www.sciencedirect.com/science/article/pii/002002559290123P) (1992): cost of approximation from partial information and radius of information. For real-valued scalar targets, the best worst-case absolute error given a bounded compatible set is half its diameter, using its midrange.
- H. W. Engl, M. Hanke and A. Neubauer, [Regularization of Inverse Problems](https://doi.org/10.1007/978-94-009-1740-8) (1996): stability and ill-posedness under data perturbation.

Additional adaptation context: Bshouty and Haddad-Zaknoon, [Adaptive Exact Learning of Decision Trees from Membership Queries](https://proceedings.mlr.press/v98/bshouty19a.html) (2019), and [On the adaptive and continuous information problems](https://www.sciencedirect.com/science/article/pii/0885064X89900307) (1989) illustrate longstanding study of adaptive/nonadaptive information complexity in other problem classes. The 6-versus-10 separation should be reported as an exact constant for our specific geometric query model, not novelty of adaptivity itself. A targeted comparison to graph-query models and subset-sum identification remains necessary before priority claims.

These sources establish the general intellectual setting, not priority for our formulas or a comprehensive review of related graph inverse problems. The research contribution should be described as specific certified instances, with comparisons to prior work before asserting novelty.

## Reproduction and scope

Run: node geometry/limits_of_knowledge.js. The new function was executed against the two committed archives, traversing all 34 leaves and checking each example's window thresholds against exhaustive subset/transcript calculations. The multiscale audit was also executed against the committed 19-time archive. Standalone CLI and clean CI have not been run for these modules. This is an analytical bound and archive audit, not a noisy simulator trial. Frozen THEORY untouched; independent challenge and physical validation remain unavailable.
