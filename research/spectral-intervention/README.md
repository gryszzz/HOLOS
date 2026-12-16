# Spectral intervention laboratory — pilot 01

Status: exploratory public mathematics, not a novel-theorem claim, not an autonomous discovery demonstration, and not a modification of the M3.2 protocol. This experiment is separate from unfinished formal reconstruction and confirmatory feasibility.

## Observation model
For a simple undirected graph G, D_r(G) is the multiset of adjacency characteristic polynomials of G-S over all r-element vertex subsets S. Vertex labels and subset identities are discarded. Let delta(G,H) be the least r at which these multisets differ, if such an r exists. This is an intervention *order*, not the number of experimental measurements needed. It does not describe labelled or adaptively chosen deletion queries. Equality is exact, not a numerical eigenvalue tolerance.

## Exact computational certificate
For a strongly regular graph with parameters (n,k,lambda,mu), adjacency matrix A satisfies A²=(k-mu)I+(lambda-mu)A+mu J. Write d(x)=x²-(lambda-mu)x-(k-mu). Then for x>k:
```
(xI-A)^(-1) = [(x-k)(x-(lambda-mu))I + (x-k)A + mu J] / [(x-k)d(x)].
```
Jacobi's complementary principal-minor identity gives det(xI-A[V\S])=det(xI-A) det((xI-A)^(-1)[S]). Thus, within a common SRG parameter family, the deletion polynomials agree iff the determinants of the displayed numerator restricted to S agree as polynomials. These have degree at most 2r; evaluating at 2r+1 distinct integer x>k is an exact signature by interpolation. All determinants use integer fraction-free Bareiss elimination; the program checks SRG identities at every entry and compares the complementary-minor formula to direct determinants on the first and last subset at two x values per full deck. These are executable checks, not a Lean formalization.

Consequently the first three deletion decks of any two SRGs with the same parameters agree: the induced graph counts on at most three vertices are determined by the parameters. For three vertices, triangles number nk lambda/6, induced paths number n binom(k,2)-3 triangles; the total number of edges counted over all triples is (n-2)nk/2, which determines the one-edge count and hence the empty count. The resolvent identity transfers these counts to complementary spectra.

## Results
- Rook vs Shrikhande, SRG(16,6,2,2): full decks agree for r=1,2,3; differ at r=4 (maximum remaining edges 30 vs 29).
- All six pairs in the four-member SRG(28,12,6,4) family: five separate at r=4. The two Chang graphs obtained by switching on C8 and C3 disjoint union C5 agree in their complete spectral decks for r=1,...,5; their sixth-order edge-count histograms differ, hence their sixth-order spectral decks differ. The complete sixth-order spectral histogram is not computed or needed to prove inequality.
- The latter pair has 376740 six-element subsets per graph. Three C3+C5 deletions leave 111 edges; no C8 deletion does. The sixth-order edge histograms have L1 count difference 504, total variation 252/376740=0.0006688963210702341 when a deletion subset is uniformly sampled and only the remaining edge count is observed. The unique 111-edge witness occurs with probability 3/376740=1/125580 under C3+C5. This is not a lower bound for the information in the entire sixth-order spectrum, nor for adaptive labelled observations.
- Total enumerated subset instances: 2001740 across the six graphs. All histogram records and graph edge lists are archived in result.json, including failed separations. Repeated subsets are not independent discoveries.

The calculation suggests a precise next target: quantify the gap between intervention order and observation/sample complexity for restricted observation classes. Explore known families beyond these controls and seek counterexamples to candidate generalizations before claiming novelty. Do not infer conclusions about continuous geometry or physics from this finite graph experiment.

## Provenance and prior work
The graph constructions are classical; see https://mathworld.wolfram.com/ChangGraphs.html and Brouwer & Haemers, *Spectra of Graphs*. The complementary-minor spectral relation is established in *The Spectra of Complementary Subgraphs in a Strongly Regular Graph* (1998), https://www.sciencedirect.com/science/article/pii/S0195669898902256 and https://arxiv.org/abs/2302.03854. A recent preprint explicitly reports identical induced five-vertex subgraph counts for the two Chang graphs, https://airr.science/papers/ARR-2026-6KEQVHJ0DK9H3832/ . That claim is related to our independently computed equality; we do not assert priority or that the preprint has been peer reviewed. The threshold result is a reproducible finite calculation and not a claim to solve the graph reconstruction conjecture. Related spectral reconstruction questions: https://www.sciencedirect.com/science/article/abs/pii/S0024379525003933 .

Replay: `node research/spectral-intervention/experiment.js > /tmp/holos-spectral-intervention.json` then compare with result.json. Initial execution was in a JavaScript isolate, not yet an independently reproduced Node CI run. The experiment uses no floating-point eigenvalues; subset counts and small integer adjacency/edge operations are exactly representable, determinants are BigInt.
