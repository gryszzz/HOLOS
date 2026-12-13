# MEMBERSHIP 003 — Adaptive mixed scalar observations

## Comparison class

Same 97,240 physical worlds, known region sizes 9/9, exact diagonal and distinct-site cross responses at s=.3. One scalar component costs one query. The established disjoint rational response classes allow the policy to use R (same ring block), T (same torus block), C (different blocks) for cross responses, and R/T for diagonals. Discarding finer within-block position information is deliberate. The adversary may choose any world consistent with every response; the guarantee is worst-case, not an average with a prior.

## Fixed mixed optimum: vertex-deletion/type-flip adversary certificate

If a fixed schedule marks d distinct diagonal sites and includes e distinct cross pairs, delete the diagonal sites from the query graph. For each remaining edge delete at most one endpoint. At least 18-d-e sites remain, forming an independent set free of all marked diagonal sites. If d+e<=9, select nine such sites as one physical block. It has no type-sensitive query: every cross query touching it is cross-block and type-blind. Flipping its type leaves the entire transcript invariant while changing count. Thus at least ten scalar queries are necessary for any fixed mixed schedule. Ten diagonal queries suffice by MEMBERSHIP 001. The bound is independent of redundant queries, which cannot improve it. This is a universal combinatorial adversary proof over all fixed mixed schedules of size at most nine, not an exhaustive schedule search. It remains valid for the full exact rational response alphabet because membership is held fixed and changing the unexposed region's type cannot affect any queried component, by the type-blindness lemma in [MEMBERSHIP 002](027-membership-contrast-crossport.md).

The same type-flip argument applies to an adaptive path if some region has not been exposed by a diagonal or same-block cross query: flipping its type preserves every response and hence every deterministic choice on that path. Exact count identification requires both regions to be type-sensitive-observed, but not a reconstruction of their membership. A cross-block query by itself exposes neither type.

## Explicit adaptive upper bound

[Executable policy](../geometry/membership_mixed.js) · [Complete tree and evidence](results/membership-mixed-001.json).

Query disjoint pairs (0,1),(2,3),(4,5),(6,7) in order, with these branches:
- If the result is C, read both endpoints diagonally and return their sum of T indicators. They lie in different regions. This branch costs at most 4+2=6 queries.
- Otherwise record the observed type. If both R and T have appeared, return one.
- If four same-block queries have returned only one type, eight distinct sites are known to have that type. Query sites 8 and 9 diagonally, stopping if an opposite type appears. Otherwise ten distinct sites share a type, so both nine-site regions have that type.

Every leaf is proved correct by one of these arguments. Enumerate all 97,240 worlds, exposing only the certified observation class to the policy. All worlds return the correct count; all leaves expose both regions through type-sensitive interactions. The actual tree has 34 reachable leaves. Query depths 2,3,4,5,6 occur in 6,864; 53,064; 24,264; 7,674; 5,374 worlds respectively. The JSON includes the complete reachable tree with the query at each node, response-labeled branches, terminal count and world multiplicity.

This demonstrates an adaptive **upper bound of six** versus the proven optimal fixed mixed budget of ten (40% smaller worst-case scalar budget). Six is now proved optimal for the coarsened response alphabet, as shown below. Finer exact cross responses may improve the full rational-response adaptive optimum, which remains unresolved. The finite enumeration is a verification of a policy under the existing certified response abstraction, not an independent physical simulator or noise robustness result. No equal time or energy claim.

## Depth-six audit and coarsened adaptive optimum

[Tree audit](../geometry/membership_mixed_audit.js) · [Evidence](results/membership-mixed-audit-001.json).

The ten depth-six leaves account for 5,374 worlds:
- The fourth disjoint pair is the first cross-block result, following three same-type pairs: 2,880 worlds (1,350 count zero, 180 count one, 1,350 count two). The current policy reads both endpoints.
- Four same-type internal pairs and then one diagonal of that same type: 2,494 worlds (1,246 count zero, 2 count one, 1,246 count two). Nine distinct sites have that type; the tenth site resolves the count.
- Overall 5,192 are homogeneous and 182 mixed. These are hard paths for this policy, not a claim that every such world is hard for every policy.

For the coarsened R/T/C class, a universal adaptive lower bound matches the six-query upper bound. Answer R to the first four scalar queries of an arbitrary deterministic strategy, whether diagonal or cross. There are at most eight distinct queried sites, all of which can be placed in one ring block A of capacity nine. The responses are consistent with both RR and RT worlds. For the fifth query, if the total number of addressed sites is at most nine, answer R and place all those sites in A. Otherwise the first four queries have addressed eight distinct sites and the fifth is necessarily a cross pair of two new sites. Place one new site in A and the other in B, answer C, and complete the two nine-site memberships. In both cases the RR and RT worlds with that same membership yield the entire transcript, and no earlier stopping decision is justified. Repeated queries cannot help. Thus no depth-five deterministic strategy in this response class guarantees identification. The existing verified depth-six tree is optimal in this coarsened class.

This proof does not cover the full rational alphabet: within-block off-diagonal values also depend on relative internal position, which can constrain the possible memberships during the first four queries. Merely answering R there does not specify an exact value. The full-response optimum remains between two (the type-sensitive exposure lemma) and six, inclusive; a sharper lower bound needs a different argument.

Run: node geometry/membership_mixed.js. Function and exhaustive assertions executed in the JavaScript evaluation environment; standalone CLI and CI not separately executed in this revision. No frozen THEORY changes; no independent score, hardware validation or novelty claim.
