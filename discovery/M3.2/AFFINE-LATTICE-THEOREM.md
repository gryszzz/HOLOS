# P1 — Certified affine-lattice reconstruction

Status: mathematical statement and proof, not yet Lean-checked; not a new benchmark arm or modification to protocol v0.10. The public smoke ledger is complete as recorded in run 49616796344, but formal feasibility, a representative timing platform, independent review of arithmetic coverage, third-party custody and confirmatory approval remain outstanding. The theorem is logically independent of those empirical gates.

## 1. General theorem (bounded affine-lattice reconstruction)

Let n=m+k, k>=1. Let A be an m-by-n integer matrix. Let B be a k-by-n integer matrix with independent rows b_1,...,b_k and C an m-by-n integer matrix. Assume

* AB^T=0;
* the stacked square integer matrix U=[B;C] is unimodular (det U=+1 or -1);
* H=AC^T is nonsingular over Q.

Use the ordinary Euclidean inner product on Q^n embedded in R^n. Let b_i^* be the exact, nonnormalized Gram-Schmidt vectors of the rows of B, D_i=<b_i^*,b_i^*> and mu_ji=<b_j,b_i^*>/D_i for j>i. Fix a real R>=0. Assume D_i>4R^2 for every i. Let y be an integer vector in Z^m.

Algorithm:
1. Solve H v=y exactly over Q. If v is nonintegral, return NO_INTEGER_SOLUTION.
2. Set p=C^T v. Compute c_i=<p,b_i^*>/D_i.
3. For i=k,k-1,...,1 set z_i=nearest_integer(-c_i-sum_{j>i} mu_ji z_j), with any fixed deterministic tie rule (the valid case never ties).
4. Form xhat=p+B^T z. Check Axhat=y and ||xhat||^2<=R^2 exactly whenever the bound is rational. Return xhat only if these conditions hold; otherwise return NO_BOUNDED_SOLUTION. If the radius is not computationally represented, the mathematical output is defined by the inequality; the executable version uses an exact rational squared radius.

**Claim:** If there exists x in Z^n with Ax=y and ||x||<=R, the algorithm returns x exactly, and x is the unique such vector. Conversely, either rejection certifies absence in the corresponding integer or bounded class under the stated hypotheses. Additional independently checked alphabet, support or group constraints may restrict the class further; failure of those checks excludes only that restricted class. For y outside the stated model, this is not a global assertion about other model classes.

### Proof

Unimodularity implies U^T is a bijection on Z^n, so each integer x has a unique decomposition x=B^T z+C^T v with integer z,v. Applying A gives y=Hv. Nonsingularity forces v=H^-1 y. Thus a nonintegral v rules out all integer solutions. For integral v, p is an integer particular solution, and the complete integer fiber is p+B^T Z^k. In particular B generates the saturated integer kernel, not merely a finite-index sublattice.

For any bounded solution x, Gram-Schmidt orthogonality gives

    <x,b_i^*>/D_i = c_i+z_i+sum_{j>i} mu_ji z_j.

All earlier rows are orthogonal to b_i^* and <b_i,b_i^*>=D_i. Cauchy-Schwarz gives

    |<x,b_i^*>|/D_i <= ||x||/sqrt(D_i) <= R/sqrt(D_i) < 1/2.

At i=k the only possible integer z_k lies strictly within 1/2 of -c_k. Descending induction forces the exact nearest integer at each remaining step, since the later coordinates have already been recovered. Therefore all coordinates of any bounded solution equal the deterministic computed coordinates. This proves recovery and uniqueness; there can be no tie for a bounded feasible solution. Conversely if the reconstructed point fails the bounded check, any hypothetical bounded solution would equal it, a contradiction. The case k=0 is trivial (solve H v=y and check the radius); the theorem above states the nontrivial case.

### What the theorem does not say

The separation condition is sufficient, not necessary. This is a certified instance of exact bounded-distance decoding using nearest-plane, not a new general algorithm for SVP, CVP, sparse recovery or MIP. No RIP hypothesis, arbitrary integer-programming tractability, universal nearest-point claim, or condition-number-independent bit-complexity guarantee follows. Unimodular completion and a sufficiently separated basis are hypotheses, not promised outputs for an arbitrary A. The proof allows any bounded coefficient class, not only sparse vectors; it does not assert that the bound itself identifies a physical law outside that class.

With a supplied verified basis, orthogonalization and linear system solve are finite exact algebra. After the c_i are obtained, there are k nearest-integer decisions and at most k(k-1)/2 triangular rational multiply-add terms, plus O(nk) reconstruction operations. These are algebraic operation counts, not a runtime bound under arbitrary operand sizes. The cold basis verification, matrix preparation, rational denominator growth, operand bit lengths and candidate checks must be accounted for separately. No enumeration of supports is required by this theorem. No bound is claimed for finding the basis or for the separate G0 scan.

## 2. Specialization to the frozen M3.2 design

Dictionary: 90 nonconstant bivariate monomials of total degree at most 12. Signal class: at most six coefficients from {-2,-1,1,2}, other coefficients zero, free real intercept. Normalize f(0,0)=0. Raw measurements z(u)=f(u)+c+e(u), |e(u)|<=1/10. The exact origin-anchored difference has error at most 1/5<1/2; since f(u) is integral on integer grid points, nearest-integer rounding recovers f(u) on every acquired coordinate. This is a deterministic bounded-noise guarantee, not a stochastic confidence assertion.

The first 13 distinct axis values uniquely determine the degree <=12 pure-x polynomial by the Vandermonde determinant. The remaining three axis values check that reconstruction. Subtract the pure-x evaluations from the 16 fixed off-axis measurements; the remaining vector t is A a where A is 16 by 78, a consists of positive-y-exponent coefficients. The frozen witness contains B (62 by 78), C (16 by 78), the integer-kernel and unimodular checks, and H nonsingularity. A bounded signal satisfies ||a||^2<=24 (a sharper bound is 24 minus the squared norm already assigned to the pure-x part).

The witness is m32-exact-kernel-witness.json, blob 11493fe31a176b427c28887babdfedbe0f0a228c. Exact replay gives rank 16, dimension 62, unimodular true, exactKernel true, no nonzero kernel vector in the separate squared-radius-1034 enumeration. That enumeration is not required by the general nearest-plane proof; it remains part of the earlier certificate for the larger class. The exact minimum D_i is the fraction recorded in witness.result.minSquaredGS. Cross multiplication verifies min D_i>96 (approximately 389.4816475889766). Thus the general theorem applies with R^2=24 and recovers all legal mixed coefficient vectors whenever the stated assumptions hold, not only the two public examples.

Full decoding still verifies the combined polynomial's alphabet, support, exact predictions and free-intercept interval [max_u(z(u)-f(u))-1/10, min_u(z(u)-f(u))+1/10] using all acquired readings. Valid output uses declared_class_observational_equivalence, never global truth outside the observed design. The theorem covers integer sparse represented laws and grid-equivalent aliases. It does not imply that an arbitrary rational G0 law can be decoded this way, that the true law lies in C, or that a rejected sparse branch certifies inadequacy of C. The public T certificate and G0 branch remain separate. Do not infer a physical model from this result.

## 3. Formal verification targets in order

1. Observational identifiability for a finite declared model class, including quotient by a free intercept. Establish exact conditions under which two consistent normalized shapes with bounded noise must coincide on the declared grid. A generic abstract injectivity lemma is not itself the full M3.1 research theorem.
2. Abstract triangular uniqueness lemma: integer vectors satisfying strict residual inequalities in a unit upper-triangular system are equal. Prove descending induction and nearest-integer correctness independently of matrix implementation.
3. Derive the inequalities from Gram-Schmidt and Cauchy-Schwarz; formalize integer-fiber decomposition from U unimodular, then specialize to bounded affine reconstruction.
4. Check the fixed witness in a proof-producing or kernel-checked exact representation. Do not declare the concrete certificate formally verified simply because an abstract theorem is proved or JavaScript tests pass. No sorry/axiom loopholes in accepted theorems. Resource feasibility is a separate empirical claim.

One later generalization is a positive-definite weighted inner product. Gram-Schmidt and Cauchy-Schwarz hold in that inner product, so the same proof works if all bounded signals lie in its R-ball and D_i>4R^2 in the weighted metric. Choosing a certified weight for a structured class, or discovering a transformation automatically, is a new research problem, not a demonstrated result. Do not begin hidden populations or M3.3 on the strength of this theorem alone.

## 4. Experimental provenance

Corrected public comparison source commit 8b1e4253ef18c937941da5479cbbc7e8c7fe0089, run https://github.com/gryszzz/HOLOS/actions/runs/49616796344. Permanent archive branch archive/m32-p0-49616796344-1, directory discovery/M3.2/archive/2026-12-15/run-49616796344-attempt-1. Report exit 0; 100 records, 10 arms, no reported exceptions; original raw artifacts and GRAVITY-01 included. Prior failed instrumented run 49606681066 remains archived. Independent exact orthogonalization schedule audit of the preceding P0 archive: run 49616984528, 20 case-modes, 160 discretionary decisions, no discrepancies. A post-run readback of the corrected archive confirmed report and archive status. None of these public repeats constitute independent discoveries. Formal feasibility and independent custody remain open; the original protocol and approved engines are frozen.
