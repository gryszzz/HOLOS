# TYPE COMPOSITION 001 — Coverage versus identification

This is a combinatorial consequence of the existing type-only observation model, not a new graph simulator.

## Assumptions and theorem

Let k regions have known positive capacities n_i, with N=sum_i n_i labeled physical sites, arbitrary unknown site-to-region assignment, independently selectable binary types and exact type-only queries at distinct sites. Target q is the number of type-T regions. No assumption on physical graph construction, spectral dimension, local structural features or noise.

For a set S of type-T regions, write W(S)=sum_{i in S} n_i and q(S)=|S|. After m distinct sites have been observed, with b observed type-T sites, the compatible counts are exactly

    Q(m,b) = { |S| : b <= W(S) <= b+N-m }.

Necessity is counting; sufficiency follows because arbitrary physical membership permits completing the observed type labels to W(S) T sites and N-W(S) R sites, then partitioning them into the declared region capacities. The identities of sampled sites and their order do not further restrict the set.

Define delta = min{|W(S)-W(T)| : |S| != |T|}. If delta=0, count is not guaranteed identifiable even from the entire site-type map. If delta>0, the exact worst-case threshold is

    m_identify = N-delta+1.

Proof of sufficiency: at that budget, the compatible weight interval has length delta-1 and cannot contain two weights from different counts. Proof of necessity (also for adaptive queries): choose distinct-count subsets with W1<=W2 and W2-W1=delta. At m=N-delta, an adversary can return a predetermined sequence with W1 T answers and N-W2 R answers, assigning queried distinct sites accordingly. At every prefix both worlds can be completed. Repeated queries add no information. For delta=0 the full maps can be identical. This argument is for deterministic worst-case guarantees, not expected cost or a noise model.

Separately, m_visit=N-min(n_i)+1 guarantees every region has been visited. Since delta<=min(n_i), this is a lower bound on m_identify. It is sufficient exactly when delta=min(n_i). Equal-sized regions have W(S)=n|S| and hence delta=n, for any k: the two thresholds coincide. Thus k>=3 alone does not force a gap. Unequal capacities can cause different-cardinality subset-weight collisions or near collisions.

| Capacities | m_visit | m_identify | Gap |
|---|---:|---:|---:|
| 9,9 | 10 | 10 | 0 |
| 6,6,6 | 13 | 13 | 0 |
| 4,6,8 | 15 | 17 | 2 |
| 5,6,7 | 14 | 15 | 1 |
| 3,6,9 | 16 | Not identifiable | — |

For 4,6,8 the counts one and two can have total T weights 8 and 10. At m=16, eight T and eight R site readings fit both; at 17 no distinct-count weights remain in a one-site interval. For 3,6,9, T weight nine can be the single size-nine region or both smaller regions, so even all site labels do not identify count. Both cases can visit all regions without identifying the target.

## Executable evidence

[Calculator](../geometry/type_composition.js) · [Archive](results/type-composition-001.json).

Enumerate every binary region-type assignment and every feasible transcript count at every budget; compare the first zero worst-case diameter to the formula above. Sweep all nondecreasing capacity vectors totaling 2 through 18 sites with 2 through 5 regions: 750 vectors, including 22 equal-size vectors (all gap zero); 331 no gap, 93 finite positive gap, 326 not identifiable even at full access. This is a census of this finite capacity set, not a probability of identifiability for physical networks. No new geometry, noise or independently authored challenge is implied.

Run: node geometry/type_composition.js. The computational function and assertions ran in the JavaScript evaluation environment; standalone CLI and CI not separately executed for this revision.

The next experiment-selection objective may use these exact compatible target sets, rather than treating region coverage as interchangeable with identification. For physical applications, a proposed unequal-size graph family must separately justify its type-only observation contract. Frozen THEORY sources untouched; independent challenge and physical validation pending.
