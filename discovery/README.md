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
