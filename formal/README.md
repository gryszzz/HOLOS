# HOLOS formal foundations — P2

This is a separate proof package pinned to Lean 4.19.0 with no external mathematical libraries. It does not modify the frozen JavaScript benchmark or its protocol. Run `lake build` from this directory and `lake env lean Holos/Foundations.lean` to print the assumptions of each theorem.

First scope: a sufficient anchored-observation identifiability criterion for exactly scaled integer observations and free offsets, strict-half integer uniqueness, and descending triangular uniqueness. The boundary example demonstrates why the strict inequality matters. This is not yet a formal verification of M3.1's concrete certificates, rational representation transfer, the lattice basis, or the decoder implementation. The full P1 result requires exact integer-fiber decomposition, rational-to-integer scaling, Gram–Schmidt separation and a proof that the implemented decoder computes the forced coordinates. A proof that two bounded solutions coincide is not by itself a proof of existence or correct implementation.

Acceptance requires a successful kernel build and printed axiom audit, not merely checked-in source. No admissions, new axioms or external oracles are permitted. Empirical and physical validity remain independent questions.
