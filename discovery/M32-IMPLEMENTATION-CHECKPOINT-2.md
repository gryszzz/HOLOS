# M3.2 implementation checkpoint 2 — scorer and logical accounting

This checkpoint extends checkpoint 1 on research/m32-implementation. It does not modify the approved SPEC.md, protocol v0.10, or archived evidence.

## Implemented

- m32-terminal-scorer.js: separate terminal evaluator, importing no recovery method. Reconstructs candidate polynomial/rational expressions independently of the generator's expression builder; verifies exact full-grid values, symbolic cross products, support and signed coefficients, raw bounded-error feasibility, reported interval and midpoint, scope, acquisition transcript, and exact axis certificate. Uses shared BigInt rational primitives and the pinned G0 library definition. Records malformed attempted COMMITs in issuance denominator, distinguishes alias equivalence from symbolic truth, handles explicit abstention and hard failure, and leaves zero-issuance conditional risk undefined.
- m32-scorer-smoke.js: 406 assertions passed in this session's isolated JavaScript runtime, loading actual branch foundation, generator and original library source. Includes rational aliases, sparse recovery, wrong coefficients, malformed/global claims, timeout, incomplete reads, false and valid certificates.
- m32-budget.js: monotone logical counters for all three budget conditions, atomic full-vector reservations, read cap and uniqueness, sticky exhaustion, separate repeated prediction/feasibility charges, arithmetic counter hooks, frozen output and single terminal scorer call.
- m32-budget-smoke.js: 54 assertions passed in the same isolated runtime after tightening whole-vector accounting. Includes all three caps, an exact-cap accounting fixture, maximum whole 48-row vectors, rejection of partial candidate charges, duplicate/extra evaluations, atomic refusal and terminal freeze.

The scorer's candidate output encoding (G0 ID or sorted sparse term list, exact rational interval/midpoint, scoped COMMIT, or structured certificate/abstain/unresolved) is an implementation serialization choice, not a changed scientific endpoint. It must be adopted consistently by the investigator and supervisor. The initial aggregate function is descriptive only; inferential aggregation must be separated by stratum/arm/condition and enforce all frozen denominators.

## Limitations and required next gates

- Local Node 22.16.0 is available but git ls-remote failed with DNS resolution for github.com. Full fresh-checkout Node replay and actual Node SHA-256 integration test have not been executed. No new CI result is claimed.
- Logical ledger is not an OS-enforced supervisor. Hard wall-time/RSS isolation, trusted transcript capture, irrevocable output transfer, one external scorer invocation, complete arithmetic instrumentation, scorer timing and resource log validation remain to implement. A recovery method must not have access to the private case or evaluator. The scorer checks the common prefix, passive sequence and raw oracle values; replay of the active selection policy and cross-arm equality remain to implement.
- The current scorer and ledger are development components, not the completed feasibility gate or independent external replication. Tests are assertions on public/controlled fixtures, not benchmark outcomes.
- Next: implement counted rational operations and shared active/passive acquisition; shared exact T/G0 scan; OMP full prefix enumeration; CAGS fixed single/swap traversal; HOLOS exact axis elimination and bounded DFS. Validate pruning exhaustively against tiny dictionaries. Freeze reference machine, public seeds and explicit compute allocation before public timing. Do not launch hidden generation, M3.3, or confirmatory experiments without the later gates.

No changes to main, paper-1-frozen, Zenodo, existing workflows or published archives. No scheduled jobs, paid compute, or hidden experiment execution.
