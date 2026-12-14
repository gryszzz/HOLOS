<p align="center">
  <img src="./docs/visuals/holos-research-lab-banner.svg" alt="HOLOS — Computational research laboratory" width="100%">
</p>

<h1 align="center">HOLOS</h1>

<p align="center"><strong>An independent computational research laboratory exploring the hidden mathematical structure of reality.</strong></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-66d9cc?style=flat-square" alt="MIT license"></a>
  <a href="TESTING.md"><img src="https://img.shields.io/badge/Runtime-Node.js%2022-91adff?style=flat-square" alt="Node.js 22"></a>
  <a href="https://github.com/gryszzz/HOLOS/actions/workflows/discovery-reproduce.yml"><img src="https://github.com/gryszzz/HOLOS/actions/workflows/discovery-reproduce.yml/badge.svg" alt="Discovery reproduction"></a>
  <a href="theory/INDEPENDENT_CHALLENGE.md"><img src="https://img.shields.io/badge/Independent%20challenge-pending-f1be76?style=flat-square" alt="Independent challenge pending"></a>
</p>

<p align="center">
  <a href="#scientific-method">Method</a> ·
  <a href="#research-highlights">Research</a> ·
  <a href="#current-research-frontier">Current frontier</a> ·
  <a href="#run-the-laboratory">Quickstart</a> ·
  <a href="#reproducibility">Verification</a> ·
  <a href="#research-roadmap">Roadmap</a>
</p>

---

HOLOS (from Greek *hólos*, meaning whole or entire) is an independent, open-source computational research laboratory for investigating hidden physical systems through restricted observations. Its research spans geometry, observable physics, information, inverse problems, effective dynamical equations, experimental design, holographic models and programmable artificial matter. Geometry-first discovery is an active research direction, not the limit of the laboratory's mission.

> **Which geometric properties are forced by observable physical laws, under specified structural assumptions, measurement access and uncertainty?**

An observer can predict every available measurement without uniquely recovering the world that produces it. HOLOS makes that distinction executable: identify what is forced by the evidence, retain what remains compatible, and determine which additional interaction might resolve the ambiguity.

**Research status:** Working computational laboratory with exact finite-model certificates, joint geometry–physics inference pilots, calibration and representation-ablation experiments. Results concern specified classical mathematical models and simulated measurements. Independent unknown-family discovery, physical validation, published holographic replication and spacetime reconstruction remain unverified.

## Scientific method

![Scientific research loop: observations constrain coupled geometry and physics, epistemic audit and experimental design](docs/visuals/discovery-pipeline.svg)

THEORY and GEOMETRY are distinct computational responsibilities, not an obligatory inference sequence. In general, geometry and physical parameters constrain one another. The discovery pilot represents compatible joint pairs, tests observation-preserving symmetries and records which conclusions depend on assumptions. The following modules have different implemented scopes; the full joint laboratory loop remains a research objective:

| Branch | Purpose | Executable entry point |
|---|---|---|
| **THEORY** | Fit competing effective equations and challenge frozen predictions on withheld observations. | [theory/run.js](theory/run.js) |
| **GEOMETRY** | Bound target properties over all compatible worlds without relying on a point-fit spectrum or inferred microscopic equation. | [geometry/observability.js](geometry/observability.js) |
| **DISCOVERY / EPISTEMIC LIMITS** | Audit joint geometry–physics ambiguity, known symmetries, measurement costs and model sensitivity. | [discovery/README.md](discovery/README.md) |

The [instrument layer](instrument/README.md) supplies controlled voltage stimuli, timed and frequency-domain readouts, calibration, uncertainty intervals, bounded acquisition and a replayable record. [HOLOS LAB](lab/README.md) connects all six divisions through that contract. The current simulator and offline capture replay are implemented; a live hardware adapter is not.

![Six integrated scientific research responsibilities](docs/visuals/research-divisions.svg)

## Citation and research identity

Project maintainer: Anthony Gryszkin — [ORCID 0009-0000-5010-0219](https://orcid.org/0009-0000-5010-0219).

For software citations, use [CITATION.cff](CITATION.cff) or GitHub's **Cite this repository** option, specifying the exact commit or release used. [Zenodo release metadata](.zenodo.json) and a [publication workflow](publication/README.md) are prepared. The proposed first deposit is the verified Paper 1 computational evidence archive, not a final manuscript. The [archive preparation run](https://github.com/gryszzz/HOLOS/actions/runs/49176859185) passed; no registered DOI or publication status has been verified. Manuscript authorship, the final version and publication metadata remain subject to author confirmation.

## Research manuscript

[**Certified Spectral Blindness and Precision–Cost Tradeoffs in Finite Geometric Observation Models**](paper/manuscript.md) — frozen-scope draft for review; preserved at [paper-1-frozen](https://github.com/gryszzz/HOLOS/tree/paper-1-frozen). [Prior-work audit](paper/literature-audit.md) · [Artifact verification and limitations](paper/REPRODUCIBILITY.md) · [Clean-checkout workflow status](https://github.com/gryszzz/HOLOS/actions/workflows/paper-reproduce.yml).

## Research highlights

### 01 — Exact observability and minimal refinement

![Exact partition refinement: one indistinguishability cell becomes 256 singleton cells as distinct block ports are observed](docs/visuals/observability-partitions.svg)

For a finite allowed world family, HOLOS partitions worlds by equality of their complete observation signatures. In the eight-block ring/torus family, the common hub reveals no block types. Given known membership and the certified type-separating local interactions, observing $k$ distinct blocks gives $2^k$ cells of size $2^{8-k}$.

The proof uses observation locality and an exact resolvent-separation certificate. A separate compatibility calculation handles bounded errors, because overlapping noisy compatibility sets are not equivalence classes.

[Mathematical result and assumptions](research/025-observability-calculator.md) · [Calculator](geometry/observability.js) · [Complete partition evidence](research/results/observability-001.json)

### 02 — Geometric identification without membership recovery

![Worst-case count and spectral-dimension uncertainty as distinct physical sites are measured under known or unknown membership](docs/visuals/membership-uncertainty.svg)

For two equal nine-site blocks and exact type-only diagonal measurements, unknown physical membership increases the guaranteed count-identification budget from two distinct sites to ten. Relabeling blocks does not change the target uncertainty.

![Three geometric target cells remain identifiable despite thousands of indistinguishable homogeneous memberships](docs/visuals/target-partitions.svg)

Even complete local observation leaves homogeneous memberships ambiguous. The full observation partition strictly refines the three-cell target partition; the count and the chosen intrinsic dimension induce the same target partition. The total torus count is nevertheless fixed. Intrinsic spectral dimension at the chosen diffusion time is almost degenerate across the three type counts, and is a secondary numerical check—not evidence of a robust dimensional contrast.

[Membership theorem and adversarial argument](research/026-membership.md) · [Enumerator](geometry/membership.js) · [Results](research/results/membership-001.json)

### 03 — Scale-dependent contrast and cross-port access

![Spectral contrast across diffusion times and fixed diagonal versus cross-port query counts](docs/visuals/scale-crossport.svg)

The nine-site intrinsic dimension targets are now enclosed by integer-arithmetic certificates. A certified common sign-changing crossing lies strictly between t=0.999754985868 and 0.999754985869; the contrast at t=1.5 is much larger. This is scale dependence, not a demonstrated physical noise advantage.

Across all 153 distinct site pairs and 97,240 known-size physical membership worlds, no single off-diagonal normalized resolvent query identifies total torus count. At s=.3, the optimal fixed cross-only schedule needs 12 scalar responses, versus 10 for diagonal type-only access. The optimal fixed mixed budget is also 10. An explicit adaptive mixed tree identifies count in at most 6 scalar queries on the entire family. Six is optimal for the coarsened R/T/C response alphabet by a five-query adversary argument; the optimum for the full exact rational alphabet remains open. Region sizes are known (9/9); arbitrary unknown sizes are a different model.

[Study and proofs](research/027-membership-contrast-crossport.md) · [Spectral evidence](research/results/membership-contrast-001.json) · [Cross-port evidence](research/results/membership-crossport-001.json) · [Refined crossing certificates](research/results/membership-crossing-001.json) · [Adaptive mixed tree](research/029-membership-mixed.md)

The abstract type-only multi-region model also has an exact identification threshold determined by the minimum gap between total occupied-site weights of different type counts. Equal capacities have no cover-to-identification gap; unequal capacities may introduce a gap or make the count impossible to recover even with all site labels. [Composition theorem](research/028-type-composition.md) · [Evidence](research/results/type-composition-001.json).

### 04 — Limits of Knowledge: certified partial identification

The count-resolution threshold extends to a specified compatible-set diameter via subset-weight gaps. The existing six-query mixed tree also has a sufficient bounded additive error margin of 0.0010988146468 in the normalized exact forward model, certified from the half-gaps of its actual query classes. This is not hardware precision or an optimal noisy-policy result. A separate integer audit shows that one sampled diffusion scale, t=1.5, dominates all other 23 archived scales spanning 0.01–100 in every pairwise target gap; no multiscale worst-case improvement is possible within that candidate set under uniform bounded additive error on the dimension observable. The research is positioned within established query complexity, partial identification and inverse problems; novelty has not been established.

[Theorem, policy margin and literature](research/030-limits-of-knowledge.md) · [Executable audit](geometry/limits_of_knowledge.js) · [Evidence](research/results/limits-001.json) · [Multiscale audit](research/results/limits-multiscale-001.json) · [Extended late-time certificates](research/results/limits-multiscale-extended-001.json)

### 05 — Conditional spectral-dimension certificates

![All eight relative interval-width reductions, with a median reduction of 22.3 percent and all 16 endpoints checked](docs/visuals/spectral-certificates.svg)

For global normalized resolvent observations, joint linear optimization bounds the spectral ratio rather than fitting an individual spectrum. All eight archived joint intervals are narrower than their separate numerator/denominator counterparts; the exact-arithmetic verification accepts all sixteen endpoints under the recorded assumptions. This proves conservative bounds, not optimality. Arbitrary local measurements cannot be substituted for global trace data.

[Joint inference](experiments/identifiability_joint.py) · [Arithmetic verifier](experiments/certify_joint.py) · [Verification record](research/results/observability-certificates-001.json)

### 06 — Theory generation and the limits of generalization

![V1 and V2 benchmark retention alongside reproduced mechanism stress tests showing degraded performance](docs/visuals/theory-validation.svg)

THEORY generates sparse discrete-time recurrence candidates, compares memory orders and nonlinear terms, and evaluates complete withheld trajectories. The family-informed benchmark improves from 40/64 to 51/64 retained cases. However, the improvement is concentrated in the mechanisms targeted by new terms; reproduced sensor and frequency perturbations substantially reduce retention.

The engine and its dependencies are frozen before the independent challenge. The evaluation harness includes V1, V2, simpler model baselines and zero-predictor controls. No independent score has been obtained.

[Theory engine and scope](theory/README.md) · [Frozen manifest](theory/frozen-v2.json) · [Independent challenge protocol](theory/INDEPENDENT_CHALLENGE.md)

### 07 — Calibrated scientific acquisition

The multi-port pilot learns a reusable linear time-invariant step-response operator through the common instrument interface. On eight simulated fixtures, 576/576 delayed-pulse interval comparisons are consistent. Mean pulse prediction error is 1.613 µV under the simulator's idealized calibration assumptions; that number is not demonstrated physical instrument precision.

A persistent injected calibration drift invalidates the investigation. Offline replay reproduces the example scientific events. Active experiment selection has not established a general efficiency advantage.

[Unified laboratory](lab/README.md) · [Acquisition and replay](instrument/README.md) · [Archived results](research/results/unified-001.json)


## Current research frontier

The next question is not just whether an observer can infer a hidden system, but whether it can distinguish information supplied by observations from information imposed by its representation.

Four research capabilities: **reconstruction** of compatible worlds; **epistemic auditing** of identifiability and observation limits; **symmetry discovery** within proposed laws; **representation auditing** of support restrictions and model adequacy.

| Result | Scope and evidence |
|---|---|
| **Joint geometry–physics ambiguity** | In the exact rook/Shrikhande pilot, spectra alone identify 0/8 joint worlds. Four apparent absolute-scale identifications disappear when finite parameter support is relaxed. [Quotient audit](discovery/quotient-result.json) |
| **Matched-access experiment design** | With unknown candidate vertex correspondence, a 15-read root survey and an optimal five-read neighborhood policy cost 20 rather than 30 distance reads. A separate exact root-only minimax audit certifies 14 reads for full shell recovery; the combined 19-read protocol is achievable, not a global interleaved optimum. [Survey certificate](discovery/root-survey-result.json). [Policy and evidence](discovery/label-invariant-primitive-result.json) |
| **M0 calibration** | Across 12,000 authored continuous-scale trials, the data-only bounded-error set retains all truths; nominal 90% Bayesian intervals cover 90.31% under the matched prior and likelihood. [Calibration archive](discovery/m0-calibration-result.json) |
| **Representation failure** | A coarse discrete support yields 7,576 empty fits (63.13%) and 4,424 singleton fits (36.87%) despite valid continuous observations. Refinement initially shifts rejection toward artificial certainty; 8,058/12,000 trials change threshold category. Exact membership on a fixed countable grid has probability zero for continuous truth. [Representation-robustness note](discovery/REPRESENTATION-ROBUSTNESS.md) |

The random-phase lattice model predicts an intermediate singleton peak: 70.48% predicted versus 70.25% observed at spacing 1/8 in a separate 24,000-trial seed. [Analytical certainty curve](discovery/certainty-curve-result.json). The exact monomial-channel investigator also recovers the declared reference nullspace without receiving the ledger in four authored fixtures, including a full-rank control. [Worked symmetry experiment](discovery/symmetry-worked-result.json). An [eight-world reference scorer](discovery/finite-equivalence-result.json) evaluates observational equivalence separately from continuous symmetry, including injected false-identification, false-ambiguity and empty-set controls.

The eight-world observation partitions refine from (4,2,2) to (2,2,2,2) to eight singletons. All root distances agree across rook/Shrikhande at fixed scale, so even a complete root-only survey cannot resolve topology in this family. The 14-read survey certificate solves shell recovery, not joint identification; 30 reads suffice for the original bundle, and 19 suffice for the two-stage adaptive protocol. No general local-metric sufficiency claim.

The uniform-scale action $\ell\mapsto\lambda\ell$, $D\mapsto\lambda^2D$ preserves $r=D/\ell^2$ and the diffusion generator for a fixed graph. Known symmetry invariance is necessary, not sufficient, for identifiability; distinct orbits can share observations. The engine reports compatible sets and model-relative provenance rather than forcing a unique answer. Bounded-error compatibility and Bayesian calibration are separate evaluations.

**M3.1 process pilot:** [first executable benchmark](discovery/m31-process-result.json) tests 1,200 authored noisy cases, data-driven selection within a supplied equation grammar, and two-sided inadequacy diagnostics. Generator, investigator and scorer execute as separate processes: **process separation, not custody**. Independent custody and held-out model families remain open. [Channel audit](discovery/M31-CHANNEL-LIMITS.md): all 240 outside-grammar aliases are observationally indistinguishable under x-only access and produce zero unique-law claims. An expanded menu enables one-read rejection; a weak overlapping menu warrants uncertainty, not an impossibility certificate. Fresh matched-model calibration achieves 90.25% coverage in 4,800 trials. [Shuffled regime decisions](discovery/M31-REGIME-DECISIONS.md) test 600 new authored cases, including useful overlapping measurements, exact finite-menu channel certificates, and cost-normalized expected elimination against random and fixed baselines. The decision threshold is explicit; independent custody and multi-step design remain open. [Structural objective audit](discovery/M31-STRUCTURAL-OBJECTIVE.md) shows elimination utility reduces conditional unique-law precision (101 correct/42 wrong vs 98/24 for guaranteed-only); truth-referenced loss and an explicitly augmented synthetic null-test channel separate class refutation from candidate elimination. [Structural robustness](discovery/M31-STRUCTURAL-ROBUSTNESS.md) documents the selective 42-wrong-claim refutation conditional on that engineered instrument, loss sensitivity, cost–value tradeoffs, and false-rejection-eligible noise controls. [Finite grammar expansion pilot](discovery/M31-GRAMMAR-EXPANSION.md) tests data-conditioned alternative proposals and validation using a fixed generic polynomial dictionary and ordinary observations, with out-of-dictionary and restricted-channel controls. Unrestricted alternative generation and independent custody remain open.

**Next gate:** [M3.1 evaluation contract](discovery/M3.1-EVALUATION.md) — independently controlled hidden families, continuous parameters, noise, unknown-symmetry precision/recall, model-relative abstention and matched-access experiment design. This is a specification, not a completed blind benchmark.

[Discovery research program](discovery/README.md) · [Reproduction workflow](https://github.com/gryszzz/HOLOS/actions/workflows/discovery-reproduce.yml)

## Mathematical foundation

For symmetric graph diffusion, let $L$ be the hidden Laplacian and $B$ describe the accessible ports. The response is

$$
G_B(s)=B^{\mathsf T}(sI+L)^{-1}B
=\int \frac{d\mu_B(\lambda)}{s+\lambda}.
$$

Exact observational equivalence is relative to a declared interaction set $M$ and allowed world domain $\mathcal D$:

$$
w\sim_M w' \iff \Phi_M(w)=\Phi_M(w').
$$

A target $q$ is identifiable on a compatible cell precisely when it is constant there. The worst-case target ambiguity is

$$
R_q(M)=\max_{w\in\mathcal D}\operatorname{diam}
\{q(w'):w'\in\mathcal D,\ \Phi_M(w')=\Phi_M(w)\}.
$$

This makes experiment selection an optimization problem over the permitted observations. For noisy data, the observation constraint is replaced by the stated measurement-error model.

The intrinsic spectral dimension of the declared hidden graph is scale-dependent:

$$
P(t)=\frac{1}{n}\operatorname{tr}(e^{-tL}),
\qquad d_s(t)=-2t\frac{d}{dt}\log P(t).
$$

Local return probabilities are not generally equal to the global trace. The target, coupling, allowed graph family and accessible measurements must be specified before interpreting dimension or curvature.

## Run the laboratory

Clone HOLOS and use Node.js 22. The JavaScript core requires no third-party packages, cloud subscription or API key.

```sh
git clone https://github.com/gryszzz/HOLOS.git
cd HOLOS

# Common instrument and six-division laboratory
node lab/unified.js --simulate > evidence.json

# Effective theory discovery
node theory/run.js > theory-evidence.json

# Exact partitions and unknown physical membership
node geometry/observability.js > observability.json
node geometry/membership.js > membership.json

# Joint ambiguity, calibration and representation audits
node discovery/quotient.js > quotient.json
node discovery/label-invariant-primitive.js > primitive.json
node discovery/m0-misspecification.js > misspecification.json
node discovery/verify-m3.js
```

Python spectral optimization uses NumPy and SciPy:

```sh
python -m venv .venv
# Activate .venv for your operating system
python -m pip install numpy scipy
python experiments/identifiability_joint.py
```

For offline external acquisition, export the fixed protocol with `node lab/unified.js --plan` and replay a matching capture using `node lab/unified.js --replay capture.json fixed`. This is an abstract measurement plan, not instructions to wire or energize hardware.

## Reproducibility

```sh
node --test tests/reproduce.test.js
node --test tests/observability.test.js
node tests/verify-frozen.js
node tests/reproduce.js
node theory/challenge.js --smoke
```

The expanded observability suite passed all five tests on Node.js 22 in a targeted local run with Git blob-verified sources and the checked refinement-input projection. [Execution evidence](research/results/observability-node-002.json).

The [paper clean-checkout verification record](research/results/paper-verification-001.json) documents 13 reproduced geometry modules and 5/5 observability tests; the [Ubuntu 24.04 retry](https://github.com/gryszzz/HOLOS/actions/runs/49165541017) passed. The pinned Paper 1 evidence ZIP was separately verified after extraction in the [publication preparation run](https://github.com/gryszzz/HOLOS/actions/runs/49176859185). The [discovery reproduction run](https://github.com/gryszzz/HOLOS/actions/runs/49179344978) passed byte-identical replay of eleven discovery archives, including the root-survey certificate, analytical certainty curve and worked monomial symmetry experiment. The [finite reference scorer run](https://github.com/gryszzz/HOLOS/actions/runs/49179771498) also passed deterministic replay of twelve archives; this verifies reproduction, not independent scientific replication. These are different verification scopes: paper exact certificates and tolerated display floats versus discovery archive byte equality. The historical nine-archive runner uses an absolute numeric tolerance of $10^{-6}$. Manual and path-filtered push verification are available; no scheduled jobs or automatic publication are introduced. External replication and independent evaluation remain pending.

To regenerate and verify the spectral-ratio endpoint witnesses:

```sh
python experiments/certify_joint.py research/results/identifiability-002.json > joint_certificates.json
python experiments/certify_joint.py --verify joint_certificates.json
```

[Testing record and limitations](TESTING.md) · [Scientific verification gates](SCIENTIFIC_ARCHITECTURE.md) · [Independent evaluation](theory/INDEPENDENT_CHALLENGE.md)

## Research library

| Resource | Contents |
|---|---|
| [REALITY](REALITY.md) | Mathematical and experimental research history |
| [Research architecture](SCIENTIFIC_ARCHITECTURE.md) | Evidence requirements and integration |
| [LAB](LAB.md) | Scientific divisions and common protocol |
| [Geometry](geometry/) | Exact finite-family partitions and membership analysis |
| [Discovery](discovery/) | Joint ambiguity, quotient inference, calibration and acquisition design |
| [Publication](publication/) | Pinned scientific evidence and draft-only archival workflow |
| [Theory](theory/) | Frozen symbolic recurrence engines, benchmark and challenge |
| [Instrument](instrument/) | Calibration, controlled stimuli, raw evidence and replay |
| [Experiments](experiments/) | Reproducible numerical research programs |
| [Research results](research/results/) | Archived JSON numerical evidence |
| [Engineering foundation](research/ENGINEERING_FOUNDATION.md) | Earlier RF, compiler, reservoir and circuit investigations |
| [Historical README](research/README-archive.md) | Full previous research overview and references |
| [Browser workbench](docs/index.html) | Early experimental interface; open locally |
| [Visual documentation](docs/visuals/README.md) | Figure sources, interpretation and design conventions |

## Research roadmap

| Priority | Open question | Evidence required |
|---|---|---|
| **M3.1 — blinded discovery** | Can the engine discover undeclared degeneracies and reject misspecified models? | Independently held truth, symmetry precision/recall, calibrated uncertainty and matched-cost experiments |
| **Identifiability** | Can the full rational response alphabet beat the optimal six-query coarsened policy, and how does bounded noise change these results? | Explicit measurement class, exact compatible sets and matched scalar costs |
| **Independent challenge** | Does the frozen theory engine generalize to independently authored mechanisms? | Sealed measurement bank and published outcomes, including failures |
| **Continuous-time laws** | Can effective equations predict intermediate and future times? | Independently verified predictions and stronger standard baselines |
| **Experimental design** | When does adaptive branching genuinely reduce target uncertainty? | Best fixed comparator, declared budget and worst-case or prior-based objective |
| **Physical worlds** | Do frozen predictions survive real calibrated electronics? | Independent circuit and bench verification |
| **Holography** | Can published curved-space circuit results be replicated? | Original data, conventions and uncertainty accounting |

No roadmap item is marked complete based only on an implementation or promising simulation.

## Contributing and license

HOLOS is released under the [MIT License](LICENSE). Contributions are welcome, particularly independent numerical reproduction, counterexamples, mathematical certificates, documented benchmark failures and improved experimental controls. Please preserve frozen test versions and state all assumptions before promoting a scientific claim. Third-party material remains subject to its own applicable rights.

---

<p align="center"><strong>Observe what is available. Infer only what is justified. Test what remains uncertain.</strong></p>


<!-- Recursive validation research update -->
[Recursive representation audit](discovery/M31-RECURSIVE-VALIDATION.md) traces wrong unique extensions to out-of-dictionary cubic truths, tests validation power (26 active errors after one read, 10 after two, zero after three in the archived suite), and measures unresolved ambiguity for nonlocal represented laws under weak observation access. These are conditional authored experiments, not general validation guarantees.


[Validation-induced certainty](discovery/M31-ADEQUACY-VALIDATION.md) traces the pre/post-validation inversion to local aliases. On the archived menu, simple transverse excitation matches the historical three-read outcomes with one reserved observation; the broader challenge-sensitive objective needs two. Both are retrospective authored comparisons, not independently held unfamiliar truths.


[Frozen validation designs](discovery/M31-DESIGN-CHALLENGE.md) compare regularized greedy D-optimal design and challenge-sensitive selection on 1,200 fresh authored singleton-validation fixtures. Classical D-design matches the archived one-read result; unfamiliar alias geometries expose complementary failures and limited challenge-relative abstention. All 14 historical certainty creations excluded truth and selected aliases through discrimination-score ties. No independent custody or general dominance claim.


[Regime and ambiguity witnesses](discovery/M31-REGIME-WITNESSES.md) quantify the policy-routing opportunity (296 vs 572 one-read rejections) and construct exact polynomial kernel witnesses for all 120 capped aliases. Higher-degree spaces also witness ambiguity for correctly specified controls, showing why class-relative nonidentifiability is distinct from model rejection. No independent custody or universal identifiability claim.


[Prospective geometry routing](discovery/M31-ROUTING-EVALUATION.md) matches the tested regime oracle on fresh draws with familiar observation geometries, but exact-coordinate lookup fails on paired axis swaps. A scoped acceptance policy distinguishes finite conditional identification, witnessed ambiguity, unresolved adequacy and joint-model rejection. External custody and invariant routing remain open.


[Symmetry-orbit routing and sensitivity](discovery/M31-INVARIANT-EVALUATION.md) demonstrates acquisition equivariance under tested signed coordinate permutations, not general geometric invariance. Finite completeness certificates, nested degree/noise sensitivity and simultaneous calibration controls make identification and rejection assumptions explicit.


[Unified decision procedure](discovery/M31-UNIFIED-EVALUATION.md) integrates declared symmetry, finite enumeration, known-reference calibration and sensitivity-based conditional commitment. Fresh tests show stable commitments can still be structurally wrong and wider audit spaces can eliminate correct as well as incorrect commitments. No unrestricted identifiability or independent custody claim.


[Representation selection and provisional risk](discovery/M31-REPRESENTATION-EVALUATION.md) compares four finite languages using held-out interventions and a frozen risk gate. Union-wide uniqueness exposes cross-representation ambiguity, preserves 284 correct provisionals and leaves four wrong. Neither cohort passes the multiplicity-adjusted 5% upper-risk gate; no structural commitment claim.


[Acquisition-conditioned adequacy](discovery/M31-REPRESENTATION-PROBE-EVALUATION.md) tests untouched interventions after representation selection and reports the original gate's power. Expanded access resolves exact aliases and exposes weak unrepresented equations on this authored population; two new cohorts pass the declared conditional-risk gate. No general structural validation claim.


[Acquisition and representation factorial](discovery/M31-ACQUISITION-GRAMMAR-EVALUATION.md) separates detectability from repair. Exact alias classes, power and cohort checks, irrelevant vs relevant grammar expansion, and frozen-input Gaussian replay strengthen the scope of the provisional results. No autonomous missing-law discovery or external validation claim.
