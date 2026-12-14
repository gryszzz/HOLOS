# Geometry-first Discovery Engine — M3 discrete pilot

## Mission
Can an observer reconstruct the geometry of an unseen reality from the laws that emerge within it, and certify what cannot be inferred? Geometry and physics are jointly inferred. The state is a compatible set of (geometry, metric scale, dynamics) tuples, not a forced geometry estimate. Probabilistic priors and MDL rankings, when introduced, must be distinguished from identifiability and cannot remove a compatible world without an explicit assumption.

Paper 1 remains preserved at commit d005006cd285ff57ccba069501bc4ea25d0dd029 (branch paper-1-frozen). The pilot builds on REALITY 009's known rook/Shrikhande counterexample; neither the graphs nor cospectrality are novel. Paper 1's finite spectral crossing is distinct from full cospectrality.

## M3 pilot: exact discrete candidate family
Two connected 16-vertex graphs, rook and Shrikhande, with edge lengths ell in {1,2} and diffusivity D in {1,4}. Graph distance is ell times hop distance; diffusion generator is (D/ell^2)L for the unweighted combinatorial Laplacian L. This is a declared discrete toy model, not a general manifold discretization. Every adjacency satisfies A^2=4I+2J with degree six. On the zero-sum subspace its eigenvalues are ±2; trace zero gives multiplicities 6 and 9. The Laplacian spectrum is 0 (1), 4 (6), 8 (9). The two graph types are nonisomorphic: the six neighbors of any root induce two triangles in the rook graph and no triangle in the Shrikhande graph. These claims are checked in the executable.

The supplied exact diffusion spectrum cannot distinguish either graph type for any permitted rate. It also cannot distinguish (ell,D)=(1,1) from (2,4). The engine preserves every compatible tuple; there is no prior-based forced choice. Spectrum is provided as an exact packet and its physical acquisition cost is deliberately not modeled.

Additional observation menu (known resettable labelled distance access, exact calibrated distances; unit cost per distance read):
- rootDistances: 15 root-to-other-site distance reads, returns minimum positive distance.
- localMetric: 15 root distances, then 15 pair distances among the six nearest neighbors; returns metric scale and neighbor triangle count. Total 30 reads. The internal primitive calls are counted. It is invariant under root and relabeling.
- calibrateD: one ideal scalar measurement of diffusivity, if this calibration is accessible.

Each menu item is a non-reusable independent bundle; overlapping reads are not cached across bundles. The minimax recurrence minimizes query cost plus maximum child cost over informative bundles and stops only when the requested target is constant. For every supplied spectral class, localMetric alone identifies geometry and the joint tuple, because the spectrum fixes D/ell^2 and distance fixes ell. Any menu policy that omits localMetric cannot distinguish rook from Shrikhande. Thus 30 is optimal **within this declared bundle menu**, not over all possible individual distance queries or physically realistic experiments. The spectrum itself is not charged in this conditional cost. A separate future primitive-level optimizer should exploit early stopping and reuse.

## Run and verify
Run `node discovery/m3-pilot.js` from the repository root. No dependencies. The script checks exact integer identities, all eight candidate worlds, all three spectrum classes, all roots after a nontrivial relabeling, response cost, policy replay and empty-compatible-set rejection. The archived JSON is a deterministic result. The investigator is not an independently isolated blind system; precomputed candidate responses are visible to the solver, and the world family is authored. A matching replay does not establish external replication.

## Roadmap and gates
M0: noisy 1D metric loop calibration with coverage checks.
M1: finite 2D distance geometry with explicit embedding/metric assumptions; arbitrary smooth metrics are not identifiable from finitely many distances.
M2: spectral/growth/correlation dimension, clearly distinct; uncertainty and access assumptions.
M3: expand this pilot to primitive-level distance policies, bounded-error compatibility, independent evaluator custody and genuinely held-out graph families. Then consider continuum examples with rigorously justified isospectrality. This pilot is not full M3 completion.
M4: causal structure and conformal ambiguity under appropriate causal regularity, time orientation and dimension assumptions; scale recovery needs extra calibrated physics. Wave and geodesic data identify only model-dependent equivalence classes; do not assume universal conformal or projective reconstruction from arbitrary observations.
M5: controlled toy boundary-to-bulk reconstruction, explicit access and ambiguity, not evidence of physical holographic duality.

A finite solver can certify model-relative structural ambiguity or budget insufficiency, but must not call a search timeout undecidability or computational irreducibility. Report assumptions, counterexample pairs, observation costs and scope for every result. Physical tests and published holography replication remain separate. No scheduled jobs, paid compute, deployment or changes to frozen paper artifacts.

## M3.1 preparation: controls and independent scorer

Run `node discovery/m3-controls.js` and `node discovery/m3-scorer.js`. The first runs the original solver after removing all scale-sensitive measurement bundles, permitting only three exact spectral moments (functions of the already supplied spectrum). It reports zero jointly identified worlds out of eight. Four worlds have a unique scale **conditional on the original finite grid**, not because diffusion measures absolute length. The continuous model removes that artificial restriction: for any positive real ell and fixed observed rate r, D=r*ell^2 remains compatible. Scaling ell by lambda and D by lambda^2 preserves the labelled diffusion generator of a fixed graph, not necessarily the labelled heat kernel between different graph types. Measurements that depend only on the generator cannot resolve this scale direction. Five rational rates and seven rational lengths per rate across two graphs give 70 regression witnesses and 17,920 exact integer generator-entry comparisons; the analytic identity, not the sampled grid, establishes continuous invariance. A calibrated distance with known nonzero hop count or a known diffusivity resolves scale in this uniform model. Topology still needs distinguishing evidence.

The separate scorer rebuilds the graphs, checks common-neighbor counts and neighborhood triangles, derives spectra, reconstructs the eight worlds and enumerates every subset of the three measurement bundles (24 subset checks across three spectral classes). Each world has an opposite-geometry twin with identical responses to all cheaper bundles. Consequently any successful adaptive policy must use the 30-read bundle; it alone suffices. The scorer checks archived leaves, costs and class memberships without importing the original solver. The result is independently implemented, not independently authored/external replication.

`node discovery/verify-m3.js` verifies byte identity of all three JSON archives. The manually dispatched [discovery reproduction workflow](../.github/workflows/discovery-reproduce.yml) performs this on a fresh checkout; no schedule or automatic recurring compute. Until a workflow completes, do not claim GitHub fresh-checkout verification.

## Revised M3.1 gates (not yet executed)

1. M0 prerequisite: calibrate noisy metric inference, test likelihood compatibility separately from posterior credible interval coverage, freeze noise and priors before evaluation.
2. Commit generator/evaluator and investigator separately; use independent evaluator custody, secret seeds, process isolation, a declared observation API and a held-out family distribution. Unknown families must support an out-of-model/abstain outcome, not forced classification.
3. Continuous parameters: report posterior mass on a predeclared tolerance neighborhood or equivalence class, not on an exact real-valued world (which has zero mass for continuous densities). For bounded adversarial noise, report compatible sets; probabilistic calibration needs a specified sampling law. Bounded noise can still yield guaranteed discrimination when response sets are disjoint.
4. Pre-register identification/coverage thresholds, reliability bins and confidence intervals; compare with baseline and track accuracy, abstention, coverage and scale-direction honesty separately. A diffusion-only run must retain scale ambiguity unless another explicit assumption fixes it.
5. Compare primitive expected-information-gain selection and bundle policy with matched measurement costs and budgets; use a truth-aware discriminating certificate as a lower-bound comparator, not a deployable policy. No exact optimum claim for the continuous noisy problem.
6. Then advance to M1/M2 and continuum M3 examples; M4/M5 remain later stages. No general law discovery, physical validation or holography claim.

## Assumption-induced identifiability, quotient inference, and M0 calibration

The central result of the preceding control is named **assumption-induced identifiability**: four of eight finite-grid worlds have singleton absolute scale only because the parameter support excludes other observationally equivalent scales. A property is identified relative to a model and observation if it is constant on the entire nonempty observation fiber. Invariance under each declared observation-preserving symmetry is necessary, not sufficient: distinct orbits can share the same data. Relaxing a model assumption tests dependence on that assumption, rather than proving a conclusion is false or wholly supplied by it. Record model, symmetry, observations and ablation together.

Run `node discovery/quotient.js`. The scale group acts as (ell,D)->(lambda*ell,lambda^2*D), and the quotient parameter is r=D/ell^2 for a fixed graph. The supplied spectrum identifies r under the declared graph family but not graph type or absolute scale. The engine returns both quotient points and their full scale orbits; an explicit calibrated distance with known hop count breaks the scale symmetry but does not resolve graph type. All eight finite worlds and their ablations are checked. This is known-symmetry inference, not automatic symmetry discovery.

Run `node discovery/primitive-cost.js`. All 120 labelled scalar pair distances are allowed in a restricted subcase with candidate vertex labellings known, exact observations and supplied spectrum. A subset recurrence enumerates informative first measurements and recursively optimizes worst-case unit read count. For the four-world spectral class the optimum is two; for each two-world class it is one. Replay checks every world. These are not comparable access assumptions to arbitrary hidden labellings; the 30-read invariant bundle remains valid for the original bundle menu. The strict saving motivates primitive policies but does not establish the unrestricted optimum.

Run `node discovery/m0-calibration.js`. Synthetic positive one-dimensional metric scale with three known hop counts, continuous Uniform[1,3] prior and independent uniform bounded additive noise. The set-membership track intersects the exact observation inequalities; endpoints are feasible and active, proving sharpness under the stated model. The Bayesian track uses the exact uniform posterior on the prior-truncated intersection. Fixed-seed 12,000-trial calibration reports 50%, 90%, 95% marginal credible interval coverage, reliability for the event ell>2 and Brier score. The configured absolute coverage tolerance is 0.02; this is an authored regression test, not independently preregistered confirmation. One-at-a-time assumption ablations on every trial compare wider prior support, wider noise bound and the coarse grid (the latter deliberately misspecified). Report interval and logical-event changes; coarse-grid singleton and empty cases are tracked explicitly. Per-trial examples and deterministic replay are provided; summary rather than all raw trials is committed. The widened assumptions are sensitivity tests, not separately calibrated models. No automatic unknown-symmetry discovery, independently blinded M3.1, arbitrary 1D geometry or real experiment is claimed.

The discovery reproduction workflow is manual plus a narrowly scoped push trigger on its own workflow file to request an immediate fresh-checkout run. No schedule, paid service or publication trigger. Six archives are verified byte-for-byte by the same script. GitHub runner result must be checked independently.

## Matched-access primitive comparison

Run `node discovery/label-invariant-primitive.js`. Canonicalizing the actual hidden graph before choosing a query would leak unobserved structure. Instead use exactly the original root-local calibrated distance oracle with opaque, stable handles: survey the root distances and order the six nearest handles by an arbitrary observer-side order independent of the candidate topology. Include every possible permutation of the local neighborhood. Rook induces two disjoint triangles (10 distinct labelled templates), Shrikhande a six-cycle (60). The exhaustive minimax recursion over all 15 possible local pair measurements reaches an exact worst-case five-read optimum after the survey, verified against all 70 templates. It terminates on a constant graph type, not a fully identified local labeling. The 15-read root survey plus five reads costs 20 rather than 30 with matched observation access. Given the known six-near/nine-far shell sizes, the last root distance can also be inferred after 14 reads; this yields a 19-read upper bound. Root, scale and local permutation replay checks confirm both protocols. Since the supplied diffusion rate fixes D once the scale is known, the same policy identifies the joint target in all three spectral classes. The neighborhood optimum does not establish a global optimum allowing arbitrary interleaved pair measurements anywhere in the 16-vertex graph. No noise or unknown-family claims.

The earlier 1–2 read result relied on known candidate label correspondences and is not a matched-access baseline. This result isolates the cost of the original neighborhood bundle. The workflow now uses ordinary path-filtered pushes on discovery code plus manual dispatch, not a requirement to modify the workflow itself to request CI. No automated write-back, schedules or publication.

## Representation refinement and misspecification curves

Run `node discovery/m0-misspecification.js`. The same 12,000 continuous truths and uniform-noise observations from M0 are used for seven nested grids, starting at spacing 0.25 and ending at 1/256. Track exact discrete truth coverage, fixed epsilon-neighborhood coverage (epsilon=0.02), hull coverage, credible-set hull coverage, conditional nonempty widths, empty and singleton outcomes, and actual discrete credible mass. A grid point does not become the true continuous value merely because its hull or tolerance neighborhood contains truth. Each case is re-evaluated under refinement; nested grids cannot lose existing feasible points. Event changes, resolved empties and expanded singletons are recorded, with illustrative per-inference flags. The continuous reference is known for this toy; general unknown-family robustness is not established.

Noise-bound ablations use the same observations; prior-support ablations affect Bayesian support only, not the data-only set. Noise-family misspecification generates triangular bounded noise or Gaussian noise (same variance as the uniform baseline for Gaussian) while the investigator still assumes uniform bounded noise. Report unconditional coverage and conditional-on-nonempty coverage separately. Width is conditional on nonempty sets, not an implicit zero width for rejection. Empty/singleton and refinement sensitivity are observable diagnostics, not per-case knowledge of true calibration. The two grid failure modes arise from restricting continuous support, not from a general theorem about finer/coarser partitions; quotienting and restriction to a discrete subset are different operations. Any representation claim must specify its relationship to the observation fiber.

See [M3.1 evaluation contract](M3.1-EVALUATION.md) for proposed unknown-symmetry precision/recall, rank and finite-transformation validation, model-relative provenance, and matched-access design. Not implemented or independently executed.

## M3.1 entry experiments: survey bound, certainty law and undeclared symmetry

[Root-survey audit](root-survey.js): exhaustive enumeration of 5,005 near/far assignments and a 54-state minimax recurrence certify 14 root reads for full shell identification. After 13 reads an adversary can leave one near and one far handle unassigned. Combined with the five-read neighborhood optimum, 19 is achievable, not a global interleaved optimum.

[Certainty curve](certainty-curve.js): for a positive-width compatible interval W and independent uniform lattice phase modulo spacing h, P(empty)=max(0,1-W/h), P(singleton)=max(0,1-|W/h-1|). This follows by counting lattice points: N is floor(W/h) or ceil(W/h), with probabilities given by the fractional part. For fixed W, singleton probability peaks at h=W and vanishes at both limits. Mixtures need not have a single peak. A new 24,000-trial seed, ten spacings and randomized phase test this conditional formula; anchored-grid results are also recorded. Predicted and observed intermediate peaks occur at h=1/8. The original 8,058/12,000 threshold changes under nested refinement establish representation sensitivity with observations and continuous model held fixed. Exact membership of absolutely continuous truth in a countable fixed grid is a measure-zero event, not a calibration failure; use declared tolerance/equivalence coverage and distinguish it from exact membership. Prior support is deliberately used only in the Bayesian track, not as a hard constraint on the data-only set. Same-support likelihood misspecification can cause conservative overcoverage; narrow prior can fail Bayesian inference alone; underestimated bounds can fail both tracks.

[Worked symmetry experiment](symmetry-worked.js): separate generator, investigator and scorer modules. Positive monomial observations become linear in dimensionless log coordinates. Exact integer elimination recovers a kernel basis from channel exponents, without the generator ledger. Four authored fixtures include two diffusion rates with an unknown shared scale, a calibrated full-rank control, a coupled-product channel with a different direction, and a two-dimensional ambiguity. The ledger declares the true directions before investigator execution; independent rank/completeness checks and exact finite transformation witnesses score the claims. Scorer negative controls inject a missed direction and spurious direction, and contradictory data must be rejected. The subprocess regression passes only the public packet to the investigator, but both modules are in the same public repository; this is interface separation, not independently sealed custody or a security sandbox. The investigator knows the monomial forward equations and does not discover unknown laws or general graph families. M3.1 remains open.

## Reference note and finite equivalence scorer

[Representation robustness](REPRESENTATION-ROBUSTNESS.md) consolidates the discrete support failure, random-phase lattice-count proof, two-track misspecification evidence and limitations. [Finite equivalence scorer](finite-equivalence.js) compares actual compatible-set outputs on the eight-world pilot with a generator-side analytic reference ledger at three observation stages. It scores ordered distinct world pairs, truth retention and exact sets, and tests injected false uniqueness, false ambiguity, empty and malformed predictions. This is a closed-family calibration fixture, not independent blind validation. It does not call cospectrality a physical group action. The scale ablation remains model-relative.


The partition refinement is (4,2,2) → (2,2,2,2) → eight singletons. Root-only access resolves the finite scale ambiguity, never the graph-type ambiguity: every opaque root-shell assignment is available in both graph families at fixed scale. The 14-read lower bound follows from an adversary, not merely enumeration. The full 30-read bundle and the 19-read protocol solve joint identification, not shell recovery. Strict nonempty subset and strict superset controls are now included in the finite scorer. The continuous worked fixture receives equations, so its contribution is verification of exact transformation witnesses and scoring machinery, not unknown-law discovery.


## M3.1 process pilot

[Run the process pilot](m31-process-pilot.js) to test data-driven law selection within a declared positive monomial grammar. The hidden generator supplies continuous log parameters, 1,200 cases across matched, prior restriction, noise bound mismatch, detectable outside-grammar and observationally aliased outside-grammar regimes. The exact symbolic ledger is cross-checked independently of investigator claims. The investigator receives data and grammar rather than the true equation. [Metrics](m31-process-result.json) report two-sided model-inadequacy scores per track, truth retention, scalar credible coverage and symmetry recovery. The intentionally aliased outside-grammar case demonstrates a channel limit: silence of a compatibility alarm is correct when the true law is observationally indistinguishable from a grammar member. No unique-law claims occur in the 240 aliases. This is an authored process-separated pilot, not independent custody or completion of M3.1.


[Channel audit and active selection](M31-CHANNEL-LIMITS.md) separates certified aliases from other nonrejections, repeats matched calibration on 4,800 fresh trials, and tests restricted, separating and overlapping menus. The first permits an exact channel-insufficiency certificate; the second rejects the outside law in one selected read; the third does not justify an impossibility claim. Process separation, not custody; the extension itself uses in-process authored replay.


[Shuffled regime decisions](M31-REGIME-DECISIONS.md): 600 fresh authored cases test exact channel-equivalence certificates, guaranteed and probabilistic selection, and threshold-based abstention against a separate integration implementation. Compare random positive/eligible, fixed-first and old guaranteed-only policies at a common cost cap. Wrong unique-law claims and realized zero-elimination reads are explicitly retained. No independent custody or multi-step optimality.


[Structural objective audit](M31-STRUCTURAL-OBJECTIVE.md): replay historical denominators, score expected truth-aware loss with a privileged oracle, then compare null-test-aware and pure elimination objectives on an explicitly augmented synthetic measurement channel. Distinguish objective effects from added access, and report loss sensitivity and follow-up singleton audits. No independently held truth or general null-test guarantee.


[Structural robustness](M31-STRUCTURAL-ROBUSTNESS.md): extended penalty sweep, precision/commitment denominators, per-case selective audit, finite Pareto comparison and false-rejection-eligible statistical/noise-mismatch controls. The conditional audit uses an engineered alternative-sensitive instrument; discovering such instruments without prior alternative knowledge remains open.


[Finite grammar expansion](M31-GRAMMAR-EXPANSION.md) tests a generic polynomial dictionary and ordinary observation menu on 840 fresh authored truths, with proposal caps, a reserved validation read, random-acquisition baseline and out-of-dictionary controls. No alternative-specific null instrument, independent custody or unrestricted law discovery claim.


[Commitment and allocation audit](M31-ALLOCATION-AUDIT.md) records two-sided disagreement, audit targeting precision, randomized endpoint mixtures and two-step adaptive lambda controls. New finite grammar expansion is a distinct experiment without an engineered null probe; wrong extensions on cubic truths remain explicit.


[Recursive representation audit](M31-RECURSIVE-VALIDATION.md): all one-read wrong unique extensions occur in the cubic outside-dictionary stratum; three reserved reads remove them in the archived fixture. Weakly excited represented nonlocal truths show unresolved ambiguity. Exact penalty-disagreement case identities persist at all tested penalties >=1. Adequacy-sensitive acquisition and independent custody remain open.


[Validation-induced certainty](M31-ADEQUACY-VALIDATION.md): 14 ambiguous wrong active sets become wrong singletons after first validation. All surviving wrong laws agree exactly at the selected coordinate. Retrospective challenge selection reaches zero wrong extensions in two reads; simple transverse excitation in one. Independent unfamiliar-family evaluation remains open.


[Frozen design challenge](M31-DESIGN-CHALLENGE.md): explicit classical D-design and 1,200 fresh singleton-validation fixtures with rotated, boundary, capped, high-degree and rational alternatives. All 14 historical certainty creations were tie-break decisions among equally discriminative measurements. No selector dominates; shared challenge guard detects only 55/120 exact capped aliases at one read. Independent custody remains open.


[Regime and constructive ambiguity witnesses](M31-REGIME-WITNESSES.md): one-read regime oracle 572 vs best fixed 296; adequacy tie-break 26→8 wrong extensions at unchanged cost. Exact degree-three observation kernels witness 120/120 capped aliases, including all 65 missed by the earlier finite challenge. Degree enlargement exposes class-relative ambiguity even for correct nominal laws. Retrospective, no independent custody.


[Prospective geometry routing and acceptance](M31-ROUTING-EVALUATION.md): frozen lookup matches the four-policy regime oracle on 600 fresh same-geometry truths; paired coordinate swaps give zero lookup coverage. Four scoped outcomes, exact capped witnesses, conditional wrong-law counts and noise-bound stress are archived. No independent custody or transformation-invariant router claim.


[Symmetry-orbit routing](M31-INVARIANT-EVALUATION.md): 300 fresh paired cases preserve action IDs under axis swap, reflection and quarter rotation; non-orbit scaling falls back. Verified finite enumeration, degree/bound sensitivity and known-reference simultaneous calibration controls. No independent custody or global multiplicity claim.


[Unified decision procedure](M31-UNIFIED-EVALUATION.md): 300 fresh base truths, matched and nonexchangeable noise scenarios, exact orbit logs, verified finite search and predeclared sensitivity-based commitment. Stable primary commitments remain wrong in 22/52 uniform and 39/69 Gaussian cases. Extended audit eliminates all commitments. Calibration denominators reconciled; independent custody remains open.


[Representation selection](M31-REPRESENTATION-EVALUATION.md): frozen 9,339-law union, two 240-case cohorts; family selection recovers 284 correct and 71 wrong provisionals, union guard preserves 284 correct and reduces wrong to four. Neither cohort passes the predeclared 5% simultaneous upper-risk gate. No external structural validation.


[Confirmation probes](M31-REPRESENTATION-PROBE-EVALUATION.md): one expanded observation resolves all 67 original aliases and rejects four residual wrong equations, whereas two repeats do neither. Two fresh 640-case cohorts pass the provisional-risk gate with the baseline and expanded access. Expanded access yields 942 correct and zero wrong provisionals. No external validation.


[Acquisition × grammar factorial](M31-ACQUISITION-GRAMMAR-EVALUATION.md): exact capped signature classes, independent power calculation and cohort audit; sixth-degree extension alone does not repair weak cubic residuals, while explicit weak extension plus expanded access does. Fresh 640-case authored mixture includes one false rejection from calibration. No external custody.
