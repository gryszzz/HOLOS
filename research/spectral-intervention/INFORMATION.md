# Spectral information laboratory — pilot 02

Status: exact public enumeration and integer-certified finite comparison; no novelty or physical discovery claim. Independent replay is required. Prior pilot 01 replay passed (run 49680599967). No changes to frozen M3.2.

## Question and access contract

Which intervention/readout pairs make a hidden geometry identifiable with the fewest measurements? Fix the two classical Chang graphs obtained by switching on C8 and C3 disjoint union C5. The unknown graph is one of these two with equal prior probability. On each trial a fresh identical copy is available, an r-element subset of vertices is sampled uniformly, and only the specified unlabeled readout of the remaining graph is retained. Trials are independent with replacement across copies. There is no persistent vertex correspondence, adaptive access, measurement noise, or unknown third graph. Each trial consumes one reset and r vertex removals; readout and reset costs are not asserted equal in a physical implementation.

Enumerate r=6,7,8 for remaining edges E and joint (E,T) where T is remaining triangles, plus the complete remaining adjacency spectrum at r=6. Total 9,337,770 subset instances across both graphs. E(G-S)=168-12r+E(G[S]); inclusion-exclusion gives T(G-S)=336-36r+6E(G[S])-T(G[S]). For r=6, the full spectrum is represented by the exact 13-point determinant signature established in pilot 01. Enumeration uses exact small integers and BigInt determinants. Every histogram is retained in information-result.json, including observations with very small separation. The r=6 edge histograms are checked against the prior archive. No full spectral decks at r=7 or 8 are computed.

## Statistical guarantee

Let P,Q be the exact readout distributions under the two fixed hypotheses and B=sum_x sqrt(P(x)Q(x)). For N IID experiments the affinity is B^N. With equal priors the optimal average error is (1-TV(P^N,Q^N))/2. The elementary inequalities 1-B^N <= TV <= sqrt(1-B^(2N)) imply

    (1-sqrt(1-B^(2N)))/2 <= optimal error <= B^N/2.

The first TV inequality follows from min(p,q)<=sqrt(pq); the second from Cauchy-Schwarz applied to |sqrt(p)-sqrt(q)|(sqrt(p)+sqrt(q)). Therefore, for 5% average error and D=-ln B>0,

    ceil(ln(100/19)/(2D)) <= optimal sample count <= ceil(ln(10)/D).

These are bounds, not the exact optimal count or separate 5% false-positive/false-negative guarantees. The upper bound guarantees existence of a likelihood-ratio decision rule, not a claim that it has been deployed.

The integer certificate bounds each square root of the product of counts at scale 10^18 using floor integer square root and a one-unit enclosure. It bounds log constants using the positive atanh series with a rational geometric remainder. For h=1-B, use h<=-ln(1-h)<=h/(1-h). Combining the intervals conservatively gives exact integer bounds with no floating-point rounding assumption. The raw numerical calculations are kept separately.

## Certified comparison

| Removed | Readout | Necessary N | Sufficient N |
|---:|---|---:|---:|
| 6 | edges | 90,789 | 251,756 |
| 6 | edges + triangles | 26,839 | 74,426 |
| 6 | complete spectrum | 15,623 | 43,322 |
| 7 | edges | 185,225 | 513,626 |
| 7 | edges + triangles | 7,011 | 19,443 |
| 8 | edges | 405,325 | 1,123,959 |
| 8 | edges + triangles | 2,459 | 6,821 |

Because the intervals do not overlap, two strict finite statements follow:
1. For edge-only readout, eight removals require more independent trials than six removals. In fact, 405,325 > 251,756. The eight-removal readout is also worse in total number of removed vertices, under the stated additive cost.
2. Eight removals with two spectral moments (edges and triangles) require fewer trials than six removals with the complete remaining spectrum: 6,821 < 15,623. Even counting the number of removed vertices, 54,568 < 93,738. This comparison crosses two intervention designs and is not a violation of data processing: the two observations are not functions of the same random deleted subgraph. Cost of acquiring each readout is not measured.

Thus a minimum separating intervention order does not by itself determine a useful experiment design or sample complexity. The edge-only TV at r=7 even exceeds r=6 while the affinity bound indicates a worse exponent; no strict optimal sample-count ordering between r=6 and r=7 follows from the overlapping intervals.

## Limitations and next research questions

This is a finite certified counterexample to monotonicity of information under the specified intervention/readout access. Known statistical inequalities are used; no novelty is asserted for them or for the specific graph pair without a dedicated literature and priority review. It is not an adaptive algorithm, a reconstruction theorem for arbitrary graphs, or evidence about continuous spacetime. The candidate next direction is a theorem explaining when uniform intervention/readout distributions become less distinguishable as intervention order increases, and how experiment design under an explicit cost can exploit this effect. Extend beyond the chosen pair; compare matched access; preserve all negative results. Investigate nested interventions or other access only with a new explicit contract.

Replay:
- node research/spectral-intervention/information.js
- node research/spectral-intervention/information-certificate.js

Source counts and the rigorous integer certificate are archived, with floating-point metrics retained for inspection. This is not a formal Lean proof of the enumeration or bounds.
