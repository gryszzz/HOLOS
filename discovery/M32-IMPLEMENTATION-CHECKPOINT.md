# M3.2 implementation checkpoint — 2026-12-14

Owner approval to proceed with the existing SPEC.md was given in chat ("Let's do those"). This records the assistant's interpretation of that instruction as approval of the existing proposal, without modifying the protocol, specification, or frozen artifacts. It is not a signed approval or a preregistration.

Base commit: 927270692640cd2c9300bc0517b2a0bdd6669d7a.
Specification blob: c9788d2832305f9aeeeeac53f9ae27b7c11ab82a.
Baseline evidence: [reproduction run #76](https://github.com/gryszzz/HOLOS/actions/runs/49276228802), completed successfully at that base commit, including node discovery/verify-m3.js. No fresh local full-repository replay was performed because the session's local container could not resolve github.com.

## Implemented on this branch

- m32-exact-foundation.js: reduced BigInt rationals, exact interval feasibility, anchored nearest-integer rounding, lexicographic dictionary and acquisition points, exact T witness, exact original-library evaluation, sparse evaluation and rational interpolation.
- m32-foundation-smoke.js: deterministic foundational tests; 9,690 assertions passed in an isolated JavaScript runtime with a reproduced pinned-library constructor.
- m32-public-generator.js: exact polynomial/rational expression operations, G0 identity index and rational cross-product exclusion, controlled public draw stream interface, public SHA-256 stream adapter, all five public case constructions, admission checks and query-only API.
- m32-generator-smoke.js: 922 assertions passed in that isolated runtime using controlled draw fixtures across five strata. The actual Node crypto adapter check is written but has not run. No public randomized pilot was executed.

These counts are unit/fixture assertions, not independent scientific observations or benchmark trials. The oracle closure is not an OS isolation boundary. The new code has not passed a full Node checkout or complete SPEC.md smoke gate.

## Next implementation gates

1. Run node discovery/verify-m3.js on the branch; then run node discovery/m32-foundation-smoke.js and node discovery/m32-generator-smoke.js on Node 22. Record failures, if any, without changing the frozen evidence.
2. Complete an independent terminal scorer (including symbolic identity, scope, malformed output, all outcome denominators, hard failure records) and verify the public generator against the frozen probability measure and admission requirements, including rational alias fixtures and independent public hash/rejection tests.
3. Implement monotone budget and exact arithmetic accounting, process-supervised resource limits, common acquisition, and shared T/G0 decisions.
4. Implement OMP, CAGS and HOLOS precisely as approved. Test pruning exhaustively on small dictionaries. Do not silently change comparator traversal.
5. Freeze reference machine and public pilot seeds before actual timing; obtain a separate execution allocation for the feasibility pilot.
6. Stop before independent custody, hidden generation, or confirmatory evaluation. M3.3 remains out of scope.

No changes to main, paper-1-frozen, published archives, existing workflow definitions or Zenodo. No workflow dispatch, paid compute, hidden data or claim of discovery.
