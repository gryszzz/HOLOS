# MEMBERSHIP 003 — Adaptive mixed scalar observations

## Comparison class

Same 97,240 physical worlds, known region sizes 9/9, exact diagonal and distinct-site cross responses at s=.3. One scalar component costs one query. The established disjoint rational response classes allow the policy to use R (same ring block), T (same torus block), C (different blocks) for cross responses, and R/T for diagonals. Discarding finer within-block position information is deliberate. The adversary may choose any world consistent with every response; the guarantee is worst-case, not an average with a prior.

## Lower bound for fixed mixed schedules

If a fixed schedule marks d distinct diagonal sites and includes e distinct cross pairs, delete the diagonal sites from the query graph. For each remaining edge delete at most one endpoint. At least 18-d-e sites remain, forming an independent set free of all marked diagonal sites. If d+e<=9, select nine such sites as one physical block. It has no type-sensitive query: every cross query touching it is cross-block and type-blind. Flipping its type leaves the entire transcript invariant while changing count. Thus at least ten scalar queries are necessary for any fixed mixed schedule. Ten diagonal queries suffice by MEMBERSHIP 001. The bound is independent of redundant queries, which cannot improve it.

The same type-flip argument applies to an adaptive path if some region has not been exposed by a diagonal or same-block cross query: flipping its type preserves every response and hence every deterministic choice on that path. Exact count identification requires both regions to be type-sensitive-observed, but not a reconstruction of their membership. A cross-block query by itself exposes neither type.

## Explicit adaptive upper bound

[Executable policy](../geometry/membership_mixed.js) · [Complete tree and evidence](results/membership-mixed-001.json).

Query disjoint pairs (0,1),(2,3),(4,5),(6,7) in order, with these branches:
- If the result is C, read both endpoints diagonally and return their sum of T indicators. They lie in different regions. This branch costs at most 4+2=6 queries.
- Otherwise record the observed type. If both R and T have appeared, return one.
- If four same-block queries have returned only one type, eight distinct sites are known to have that type. Query sites 8 and 9 diagonally, stopping if an opposite type appears. Otherwise ten distinct sites share a type, so both nine-site regions have that type.

Every leaf is proved correct by one of these arguments. Enumerate all 97,240 worlds, exposing only the certified observation class to the policy. All worlds return the correct count; all leaves expose both regions through type-sensitive interactions. The actual tree has 34 reachable leaves. Query depths 2,3,4,5,6 occur in 6,864; 53,064; 24,264; 7,674; 5,374 worlds respectively. The JSON includes the complete reachable tree with the query at each node, response-labeled branches, terminal count and world multiplicity.

This demonstrates an adaptive **upper bound of six** versus the proven optimal fixed mixed budget of ten (40% smaller worst-case scalar budget). It does not prove that six is the optimal adaptive depth: finer exact cross responses, different trees or both may improve it. The finite enumeration is a verification of a policy under the existing certified response abstraction, not an independent physical simulator or noise robustness result. No equal time or energy claim.

Run: node geometry/membership_mixed.js. Function and exhaustive assertions executed in the JavaScript evaluation environment; standalone CLI and CI not separately executed in this revision. No frozen THEORY changes; no independent score, hardware validation or novelty claim.
