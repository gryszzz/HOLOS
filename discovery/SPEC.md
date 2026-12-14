# M3.2 implementation specification — approval draft 0.1

**DO NOT IMPLEMENT UNTIL THE OWNER APPROVES THIS SPEC.** This is a proposed implementation contract, not an approved freeze, a recovery implementation, a feasibility result, or authorization to generate hidden laws. The controlling scientific protocol is M32-M33-PROTOCOL-DRAFT.md v0.10 at commit 863f02b0b942a6981758c34371d33cd9665bdb4e (blob 0c5d368602f7596803c828378c813a86b75cf8ba). Do not edit that protocol, its archives, the frozen kernel witness, or M3.3. No hidden populations, secret seeds, or confirmatory execution. Decisions below are explicit proposals for owner approval, not choices delegated to Codex.

## 1. Inputs, arithmetic, shared decision rule

- Input: a coordinate-indexed read-only observation oracle; ordered observations (u,z) acquired under section 2; dictionary D in lexicographic (i,j) order, x^i y^j with 1<=i+j<=12 (90 columns); exact matrix X[row,col]=m_col(u); A=(-2,-1,1,2) in numeric order; maximum six nonconstant terms; free intercept; epsilon=1/10; original G0 library as pinned by v0.10; one fresh Budget object (section 3). No hidden truth, stratum label, full unqueried observation vector, oracle seed, or scorer access.
- C is G0 union integer polynomials of support size 0..6 in D with coefficients in A. Zero is allowed only as an absent coefficient. The free intercept is not a seventh dictionary column for the sparsity cap.
- Use signed arbitrary-precision integers and reduced rational pairs (positive denominator) for authoritative arithmetic. No float-based rank, loss, tie, feasibility or certificate decision. Exact rational least squares uses centered columns and Gaussian elimination with first available nonzero pivot in row order; reject dependent columns, never introduce a ridge term. Floating point is allowed only for timing/display.
- Quantize(q): choose a in A minimizing |q-a|, ties by smaller signed a. Do not quantize the intercept. Do not drop a term just because an unconstrained coefficient is small. This quantizer is a diagnostic/proposal definition, NOT a replacement for v0.10 OMP's full prefix coefficient enumeration. CAGS's coefficients already lie in A or are absent.
- Centering: Xc[:,j]=X[:,j]-mean(X[:,j]), zc=z-mean(z); continuous support least squares minimizes ||zc-Xc[:,S] b||^2. Recover its descriptive free intercept as mean(z-X[:,S]b). No sqrt normalization is needed: normalized squared correlation is (Xc_j dot r)^2/(Xc_j dot Xc_j). Compare by exact cross multiplication, ties lexicographic. The winning sign is not forced by the correlation sign.
- For any materialized candidate shape h, compute its exact predictions on all acquired coordinates (reuse within this single evaluation). Residual d_i=z_i-h(u_i); L=max_i d_i-eps, U=min_i d_i+eps. Feasible iff L<=U. If feasible return interval [L,U] and deterministic reported intercept (L+U)/2. For search objective use centered SSE=sum_i(d_i-mean(d))^2; this is not the feasibility test. For rejected candidates no fitted intercept is a certificate.
- COMMIT must use scope=declared_class_observational_equivalence and an allowed candidate plus its checked interval. No global uniqueness claim. A verified feasible candidate from the fixed common 32-point prefix (and consistent with all acquired readings) is unique within C modulo intercept by the reproduced design certificate. Store the first feasible canonical identity plus its interval, not a list of redundant copies; if a distinct feasible identity is found, log an invariant violation and do not certify recovery. If choosing among duplicate encodings use G0's lowest ID first, then canonical polynomial order. Valid feasibility does not prove the actual truth belongs to C.
- Shared exact T: on the first 16 axis reads, w_j=(-1)^(15-j)*choose(15,j)*(1+(j-8)^2), T=sum w_j z_j. If |T|>16384, return CERTIFIED_INADEQUATE with exact T, threshold and witness coordinates after completing the required reads. Strict inequality. All methods use this public rule, not a search failure. A nonpassing T is NOT a membership certificate.
- Shared G0 scan: if T did not certify, evaluate G0 in increasing pinned library ID, using exact rational feature formulas (Q, C, R, H), not its legacy float evaluator. Return first fully checked feasible G0 candidate (unique in C under the common certificate). If none exists after the complete scan, proceed to method-specific polynomial search. G0-only control stops UNRESOLVED(no_fit) if no fit. All four methods pay identical accounting for this branch. No method receives a free truth-aware library lookup. Zero polynomial is already in G0.
- Exhaustion semantics: counter exhaustion is recorded and no further charged work is allowed; a previously fully validated feasible candidate can be committed if all required reads were completed and no invariant violation occurred. Otherwise UNRESOLVED(reason). Hard time/memory kill is UNRESOLVED and a failed represented recovery, not ABSTAIN or a fabricated partial output. Never report CERTIFIED_INADEQUATE without the exact witness. An exact local optimum is not an exhaustive proof of closure inadequacy.

## 2. Acquisition wrapper (same for all four methods)

Acquire all 48 distinct reads before search; charge wrapper, feature construction, T, G0 and search to the same per-case budget. Preserve raw rational observations. Never decide which branch to use from the hidden stratum. The 32 common ordered points are x=-8,...,7 with y=0, followed by:

(2,-4),(-7,4),(8,5),(-1,2),(-3,4),(4,6),(-3,-6),(2,8),(-1,8),(8,6),(-8,-6),(2,7),(-8,-7),(6,-8),(4,-5),(6,1).

Passive: append in lexicographic order the Cartesian product {-7,-3,3,7} x {-7,-3,3,7}; no repeated reads.

Proposed common active wrapper (new implementation choice; owner approval required). Use a single deterministic observation-dependent policy for all methods, isolating constructive search under matched data; it is not a claim of a HOLOS-specific acquisition advantage.

    while read_count < 48:
        center X and z on the reads so far
        rank nonzero columns by squared normalized correlation with zc
            decreasing score, then lexicographic monomial index
        choose up to 6 in that order, skipping columns dependent
            on the intercept and previously chosen columns
        F = matrix [1, chosen raw columns] at the observed points
        G = F^T F (exact and invertible by independence check)
        for every unused grid point u in lexicographic (x,y) order:
            v = [1, chosen monomial values at u]
            leverage(u) = v^T inverse(G) v
        query the unused u of maximum exact leverage, lexicographic tie
        append only the new oracle response

This is a correlation-screened leverage policy; scores use observed data only. The full grid coordinates and dictionary are public, but unqueried z values are not. When all correlations are zero, the same lexical tie and independence rule applies. Even without a feasible search proposal, acquire the full schedule unless a hard resource failure intervenes. Same case and acquisition mode imply same readings across arms; verify in tests. No cross-case tuning or cache of recovered laws.

## 3. Identical Budget object (proposed numbers)

Standard limits (each new case-arm, one process, no concurrency within arm):

    wall_seconds = 60
    peak_memory_bytes = 2147483648
    oracle_reads = 48
    candidate_materializations = 1000000
    candidate_coordinate_evaluations = 1000000
    candidate_feasibility_checks = 1000000
    independent_terminal_scorer_calls = 1  # after irrevocable output freeze

Half and double conditions change all three candidate-work counters to 500000 and 2000000 respectively; other caps unchanged. Every arm receives the same fresh object for the same condition. A terminal scorer result is never returned to the investigator. All in-search feasibility checks are local on acquired data, not hidden evaluator calls. No external search, network, delegated solver, worker farm, or hidden computation.

Counting rules (no implicit free branches):

- One materialization = every proposed complete or partial coefficient vector/support state that is instantiated for evaluation or pruning, even a duplicate, rejected, infeasible, zero or truncated one. A continuous LS refit model and a rounded diagnostic/proposal if instantiated as a candidate also count. Enumerating an index without instantiating/evaluating a model is logged as algebraic work. G0 candidates count identically.
- One candidate-coordinate evaluation = evaluating a materialized model or partial prediction at one queried coordinate, including delta/residual-based evaluation, not one full 48-row vector. Each evaluation of a new state on m rows costs m, even if implemented by an incremental update or cache. Reserve the full m units before a vector evaluation; no partial model can be accepted. Reusing that vector inside the same evaluation for loss and feasibility costs no second prediction; evaluating a duplicate later charges again. HOLOS bound checks on a partial prediction use its charged vector; every visited/pruned instantiated node is charged. Any extra candidate-prediction passes charge again.
- One feasibility check = invocation of the complete interval predicate on a full candidate. Every attempted check counts, including infeasible ones. Reserve before execution. Partial pruning predicates are not full feasibility checks, but their nodes, coordinate work and arithmetic are charged/logged.
- Log exact arithmetic work separately: integer/rational additions, subtractions, multiplications, divisions, comparisons, GCD/reduction, pivot/row operations, feature evaluations, correlation computations, pruning operations and peak operand bit-length. No unrestricted precomputed tables of candidate answers. Public dictionary/grid feature tables may be generated identically for each arm; their generation/allocation is charged to the per-case time/memory and arithmetic counts. A common immutable code/witness/library file can be loaded, but no secret or truth-derived lookup. Any future acceleration must preserve logical counts; an alternative accounting model requires prospective owner review.
- Reserve materialization, prediction and feasibility units before beginning an evaluation (feasibility only if intended). If any would exceed cap, stop without starting the operation, log the binding counter and previous fully evaluated state. Wall/memory may interrupt any work; interrupted candidate never accepted. Maintain counters monotonically, never reset after acquisition, G0, restart or sweep.
- Run each arm in a fresh isolated single-worker process with monotonic wall time from start (including initialization, acquisition and output serialization) until output freeze. Enforce 60s with external supervisor and 2 GiB process-tree memory using an OS-enforced limit (prefer Linux cgroup v2 memory.max and memory.peak); record exit reason, elapsed/CPU time, peak memory, all counts and exhaustion flags. No uncharged child computation. Freeze actual reference hardware/OS/runtime and accounting implementation before timing; no claim of measured compliance yet.
- Log a complete outcome for every case-arm, including kills, malformed output or inability to acquire all reads. Terminal scorer work is separately timed/logged, with no feedback; do not hide that cost in investigator measurements. Verify counters on deterministic traces and cap boundary tests before pilots.

## 4. OMP (v0.10 baseline, exact pseudocode)

The user-requested quantize-and-refit step does not replace prefix enumeration. Its mandatory diagnostic materialization is explicitly charged; this extra work can alter the truncation point and must be approved as part of this implementation specification. v0.10 requires exact LS residuals and every coefficient assignment at each nonempty prefix. A nearest-alphabet-only OMP or rounded-residual OMP would be a different comparator. Recommended approval: preserve v0.10, record the rounded proposal/refitted intercept as a mandatory diagnostic (charge it); do not change traversal order or use it to advance the residual. A separate rounded-only baseline would require prospective approval and protocol change, not silently substitute here.

    acquire; run shared T and G0 branch
    if shared branch returned an outcome: return it
    S = empty ordered support
    r = zc
    for depth = 1..6:
        eligible = unselected nonzero centered columns independent of Xc[:,S]
        if eligible empty: break
        j = argmax (Xc_j dot r)^2 / (Xc_j dot Xc_j)
            ties lexicographic dictionary index
        append j to S
        b = exact centered least_squares(Xc[:,S], zc)
        materialize and charge continuous fit and its residual evaluation
        r = zc - Xc[:,S] b   # continuous LS residual, never quantized
        rounded = Quantize applied to b in original monomial units
        materialize and charge rounded diagnostic model and predictions
        refit free intercept = mean(z-X[:,S]rounded)
        log diagnostic only; no priority or extra recovery credit
        for a in A^depth in lexicographic order of coefficients
            assigned to S sorted by dictionary index:
            materialize h with support S and coefficients a
            evaluate exact raw predictions and interval feasibility
            retain any verified feasible identity
        if resource exhaustion: use shared exhaustion rule
    return COMMIT if verified feasible candidate exists, else UNRESOLVED(no_fit)

Exact coefficient assignments at depths 1..6 total 5460 before diagnostics and G0. The complete prefix sweep is performed even if a feasible polynomial was found, unless a budget cap interrupts; the stored candidate is retained. No support swap or backtracking; no rounded coefficient fed into the LS residual. If the residual is zero, the defined lexicographic tie/independence rule still applies up to six or no eligible column. OMP may fail despite certified identifiability.

## 5. CAGS (coefficient-aware greedy search, v0.10 baseline)

Correlation guides the choice through exact centered SSE improvement, rather than imposing a new correlation-ranked traversal. This preserves the fixed single-before-swap lexicographic traversal under truncation. A separate correlation-ordered traversal changes the budget-limited algorithm and requires prospective owner approval. CAGS works directly with discrete legal coefficients; Quantize is identity on every nonzero legal coefficient, and zero means absent. No continuous refit or coefficient rounding is needed; free intercept is refit for every neighbor.

    acquire; run shared T and G0 branch
    if shared branch returned an outcome: return it
    a = all-zero vector; materialize and charge this search state
    r = zc - Xc*a
    loss = dot(r,r)
    repeat:
        best = NONE
        enumerate in fixed order:
            single changes: for j in dictionary order,
                for b in (-2,-1,0,1,2) in numeric order:
                    if b != a[j] and resulting support size <=6:
                        propose change j -> b
            swaps: for active j in dictionary order,
                for inactive k in dictionary order,
                    for b in A in numeric order:
                        propose j -> 0, k -> b
        for each legal neighbor a_prime, in that order:
            reserve and charge candidate state + all row evaluations
            delta = a_prime-a
            r_prime = r-Xc*delta
            loss_prime = loss-2*dot(r,Xc*delta)+dot(Xc*delta,Xc*delta)
            # exact residual-correlation improvement, including cross term
            evaluate raw predictions from same model, exact free intercept
            and feasibility interval; retain any feasible identity
            if loss_prime < loss and
               (best is NONE or loss_prime < best.loss):
                best = (a_prime,r_prime,loss_prime)
            # equal loss: first legal move in fixed enumeration wins
            if counter exhausted before next operation:
                retain best fully evaluated proposal in log
                return by shared exhaustion rule, no local-optimum claim
        if best is NONE: stop (strict local optimum only)
        a,r,loss = best
    return COMMIT if verified feasible candidate exists, else UNRESOLVED(no_fit)

Charge each row-level prediction once for the same neighbor vector; derive centered SSE and feasibility from that vector, or charge any separate prediction pass. The displayed correlation formula is an equivalent loss calculation, not authorization for free extra candidate passes. Strict improvement prevents cycles in accepted states. Keep feasible visited candidates even when they are not the lowest-SSE neighbor. No joint coefficient reoptimization, nonlocal search, or post hoc reorder. Never interpret local optimum as mathematical inadequacy.

## 6. HOLOS (proposed deterministic exact-discrete support search)

This is a new algorithm proposal, not a claim about existing HOLOS recovery code or performance. Approve this exact strategy or request changes before implementation. It uses the same G0/T branches and raw feasibility predicate as both baselines; it does not receive a hidden polynomial/rational indicator.

    acquire; run shared T and G0 branch
    if shared branch returned an outcome: return it
    y_int[u] = nearest_integer(z[u]-z[origin]), exact rational
        ties toward smaller integer (ties impossible for a true
        integer-polynomial shape under the hard bound)
    # Integer branch only; never round the G0 rational predictions.
    # Noninteger observed laws may round to integers too; no truth inference.

    interpolate unique univariate polynomial q(x) of degree <=12
        from the first 13 axis observations of y_int (x=-8,...,4)
        using exact rational elimination on powers x^0,...,x^12
    require q(0)=0 and exact agreement with remaining 3 axis values
    require all 12 nonconstant coefficients of q in {0,-2,-1,1,2}
    require support size s0 <=6
    if any requirement fails: return UNRESOLVED(integer_branch_excluded)
        # not an inadequacy certificate

    q fixes all pure-x coefficients for any possible integer candidate
    D_y = 78 monomials with positive y exponent
    remaining cap K = 6-s0
    reserve root materialization and all row prediction units
    materialize root vector q and compute its exact charged predictions
    target r0 = y_int-q on all queried points
    rank D_y once by descending squared normalized correlation
        (d dot r0)^2/(d dot d), raw anchored columns d, no intercept
        ties lexicographic; zero columns last (then lexicographic)
    order = fixed ranking (never reorder based on later nodes)

    DFS(partial a, residual r, next_index, remaining K):
        # Root and every entered child have already been charged and evaluated.
        if all r_i == 0:
            evaluate/check exact raw rational feasibility
                of the complete integer candidate using charged predictions
            if feasible: retain and stop success
            # Common certificate excludes another integer candidate with
            # same rounded values; do not assert outside-class inadequacy.
            stop integer branch unresolved
        if K == 0 or suffix empty: return
        for each acquired row i:
            bound_i = 2 * sum of K largest |d_j[i]| in remaining suffix
                (or all suffix terms if fewer than K)
            if |r_i| > bound_i: return (prune)
            g_i = gcd of |d_j[i]| in suffix, gcd(empty)=0
            if g_i == 0 and r_i != 0: return (prune)
            if g_i != 0 and r_i mod g_i != 0: return (prune)
        # These are necessary conditions; no approximate pruning.
        for j = next_index..last in fixed order:
            rank a_coeff in A by increasing exact
                ||r-a_coeff*d_j||^2
                ties smaller signed coefficient
                # compare via a_coeff^2*(d_j dot d_j)
                # -2*a_coeff*(d_j dot r), common r dot r omitted
            for b in that order:
                reserve and charge instantiated child support/coefficient state
                and all m queried-row predictions
                child_r = r-b*d_j
                DFS(a plus (j,b), child_r, j+1, K-1)
                if verified success or integer branch excluded or resource exhausted:
                    propagate stop through all recursion levels

    DFS(q,r0,0,K)
    if verified feasible: COMMIT
    else: UNRESOLVED(reason=no_fit or budget)

Pure-x interpolation is forced by the integer observation branch and the 16 distinct axis points; the q coefficient check is necessary for the sparse class (G0 was already scanned). The residual is origin-anchored and updated exactly. Every partial support has a unique increasing path in the frozen ranking. Row bounds allow any remaining coefficient sign/magnitude up to 2; gcd divisibility is necessary because residual and columns are integer. They can be weak, but cannot prune a valid completion. Compute coefficient ordering via scalar dot products; log exact arithmetic, and charge a candidate materialization and row evaluations if an actual trial vector is instantiated for ordering. Charge root/child vectors even if immediately pruned. Use depth-first stack and deterministic order, no unrestricted offline lattice decode, no secret truth or solver. For raw feasibility at a residual-zero node, reuse its already computed exact shape prediction (y_int-r); any extra model evaluation is charged. The global certificate plus integer rounding proves at most one integer shape can fit rounded values on the common prefix; the final raw feasibility check still controls commitment. A failed integer branch is UNRESOLVED, not an outside-C proof. This is a bounded search, not a claim of polynomial-time recovery.

## 7. Binary endpoints and structured independent scorer

Recommendation to owner: keep v0.10 primary binary endpoint. On unseen positives, a correct scoped commitment to the exact shape means all six support indices and their signed coefficients match the normalized truth; because the shape is in the declared class and the common prefix is injective, this is equivalent to exact normalized value match over the full channel. Require C membership, raw observation feasibility, valid output scope, and complete allowed acquisition. No partial credit, no wrong commitment counted as correct, no timeout excluded. Exact hidden numeric intercept equality is NOT required: free intercept is only set-identifiable under bounded noise. Requiring equality changes v0.10 and punishes valid shape recovery. Record true-intercept coverage of the interval and exact point equality separately. For correct shapes true-intercept coverage follows from the hard bound and is an integrity check. Original rational and other G0 shapes use exact normalized identity rather than a fictitious six-term support. Aliases use the represented counterpart g; scope is mandatory for every commitment, not a hidden-stratum recognition task.

Terminal record (one per case-arm, independent, no feedback):

    case_id, stratum, observation_kind(integer_polynomial/rational/other),
    method, acquisition_mode, budget_condition,
    output_status(COMMIT/ABSTAIN/CERTIFIED_INADEQUATE/UNRESOLVED),
    support_match: true/false/null,
    coefficient_match: true/false/null,
    value_match: true/false/null,  # exact normalized full-grid values
    symbolic_identity_match: true/false/null,
    intercept_match: true/false/null,  # exact point equality, diagnostic
    intercept_interval_covers_truth: true/false/null,
    raw_feasibility, candidate_in_C, valid_scope, certificate_valid,
    primary_recovery_success: true/false/null,
    correct_issued_commitment, incorrect_issued_commitment,
    permissible_abstention, false_inadequacy, missed_detectable_inadequacy,
    unresolved_reason, budget_exhausted, exhausted_counter(s),
    reads, materializations, candidate_coordinate_evaluations,
    candidate_feasibility_checks, arithmetic_counters,
    wall_time, cpu_time, peak_memory_bytes, scorer_time

Null = not applicable or no candidate, never silently turn null into success. Compare normalized candidate and truth on all 289 grid points exactly; check symbolic identity by cross multiplication when required for admission or representation. For integer-polynomial truth/candidate expand canonical monomial map and compare support and signed coefficients independently (coefficient match requires matching nonconstant map). Rational support/coefficients diagnostics null. On represented positives unresolved, abstention, wrong claim and timeout all fail the binary endpoint. On certificate negatives require valid exact T certificate; any C commitment wrong, unresolved/abstain miss. On aliased negatives correct scoped commitment to g or permissible explicit abstention; abstention is not recovery, invalid scope/wrong commitment fails conditional risk, false T is reported separately. No denominator changes: n=600 per represented stratum per arm, 22 primary reserved slots, pooled paired contrasts and descriptive decade bins as in v0.10. All malformed/invalid issued commitments count in issuance denominator. No changes to statistical gates.

## 8. Generator contract (implement only after approval)

Implement v0.10 exactly, no hidden execution. Public generator accepts explicit public seed and requested public case counts; separate production custody workflow remains disabled. Use exact normalized polynomial/rational expression representation; rational pair cross multiplication and exact full-grid evaluation, no legacy float law evaluator.

- Draw independently with replacement in each stratum, G0 uniformly by pinned ID; six distinct dictionary indices uniformly without replacement via partial Fisher-Yates, sort support, coefficients independently uniform A. J = fair 1/2 G0 + 1/2 sparse mixture. Near/larger certificate bands r=1001..1050 or 1051..1200 divided by 1000, a=r/5, sign +/-1; interpolate 17 axis values as v0.10, add nuisance g and subtract p(0). Alias add lambda product_{j=-8}^8(x-j), lambda uniform +/-1. Intercept numerator uniform [-1000000,1000000], noise numerator uniform [-100000,100000] independently per grid coordinate, both denominator 1000000. One private oracle per public case; same data across methods, query-only interface. No truth-aware preprocessing.
- Proposed deterministic public stream: SHA-256 of ASCII "HOLOS-M32-public-v1|" + seed_hex + "|" + budget_label + "|" + stratum_id + "|" + case_index_decimal + "|" + counter_decimal (no leading zeros except zero), interpreted as unsigned big-endian 256-bit integer; counter starts zero per case, advance per draw/rejection. Seeds are exactly 64 lowercase hex digits; labels fixed HALF/STANDARD/DOUBLE, strata G0/SPARSE/BOUNDARY/LARGER/ALIAS. For uniform [0,n), reject value >= floor(2^256/n)*n, else value mod n. Fixed draw order: shape (mixture selector if applicable; library ID or support draws then coefficients), sign/margin or lambda as applicable (sign before margin), intercept, then noises in lexicographic x,y grid order. This specifies public deterministic pseudorandom generation, not a proof of true iid entropy. Confirmatory seed/custody mechanism is a later independent freeze; sampling measure unchanged. No actual seed selection or case generation in this spec.
- Admission gate for every sparse positive: exact normalized identity in C and not G0, compare canonical polynomial/rational identities, not just a support-count heuristic. Alias: symbolically verify f outside C, g in C, lambda nonzero, exact equality over all 289 coordinates, including x=8. Certificate negative: check exact construction, Ttruth margin >32768, nuisance membership and hard bound. All cases: origin normalization, full grid defined, exact denominator/interval bounds, no hidden oracle exposure. On any invariant failure halt panel construction and log, never silently replace a law.
- Per-stratum manifest and aggregate log: integer-polynomial/rational/other counts; original grammar expected integer probability 6739/9339; alias expected integer probability 8039/9339, rational 1300/9339; report observed count minus n*p, realized fraction minus p, optionally exact binomial descriptive interval. Do not enforce a quota or reject on statistical deviation. Certificate negatives classified other, separately log nuisance type. No stratum/observation-kind labels available to investigators. Duplicates allowed and reported. Keep public manifest separate from investigator inputs even for public tests.

## 9. Required smoke/unit tests (before timing)

No hidden generator invocation. First reproduce existing frozen kernel and nine strict archives via node discovery/verify-m3.js (CI #72 reference); do not regenerate reduced basis. Then write deterministic public fixtures and test:

- Exact rational normalization, signed rounding/ties, all integer noise extremes +/-1/10 with origin subtraction, free intercept interval endpoints including equality and disjoint case; coefficient quantizer ties (0 -> -1; +/-3/2 -> lower signed neighbor).
- Known rational G0 R(x) with unit sign and zero base; at x=4 exact 60/17, add exact bounded errors and offset; confirm raw interval feasible, rounded value is not authoritative. Check exact G0 evaluation against polynomial expansion/rational formulas.
- Boundary negative at r=1001/1000, sign +/-1 and adversarial noise -sign(Ttruth)*sign(w_j)/10; exact |Tobs|=16416.768>16384; larger margin too; T equality threshold must not certify; T annihilates constant, degree-12 and all G0 families.
- Alias construction and exact symbolic exclusion with polynomial and rational g, all 289 equality checks; correct scoped commitment, invalid global claim, incorrect candidate, explicit abstain, false certificate and timeout each scored correctly. Verify nonzero grid-vanishing perturbation at off-grid point.
- Admission rejection for wrong coefficient, duplicate support, G0 identity masquerading as unseen, invalid alias lambda and malformed oracle response. No silent replacement.
- OMP normalized correlation ties/zero/dependent columns, exact LS residual and prefix assignment counts; CAGS exact move order, SSE-delta identity, strict improvement and truncated sweep; HOLOS pure-x interpolation, row/gcd pruning with known completions, support/coefficient traversal and exact final feasibility. Validate pruning by exhaustive enumeration on a small dictionary. Tests assert arithmetic and algorithm behavior, not a guarantee of unseen-law recovery.
- Budget: 48th read allowed, 49th denied, duplicate/unqueried values blocked, candidate limit exactly at boundary, one extra operation denied, partial evaluation cannot certify, duplicate model charged, G0/active wrapper included, exact outputs and counts deterministic across replay. Hard timeout and memory supervisor test; no terminal scorer feedback. Confirm all arms have same observation sequence within case/mode and raw values at shared coordinates. Validate all outcome/denominator records, zero-issuance undefined risk, support/coeff/value/intercept field semantics.
- Public end-to-end sanity: a represented easy G0 case must commit correctly in all C arms, known certificate negatives must certify under generous legal budgets; explicit out-of-class alias must not induce global uniqueness. No requirement that all three sparse search methods solve every six-term fixture. Report all failures.

## 10. Public feasibility runner and gate (proposed; no execution yet)

After owner approval and passing tests, first run a small public smoke panel (two independently generated cases per each of five strata, all eight arms, standard cap), preserving logs. Then run >=100 public cases per arm per budget condition, balanced 20 per each of the five v0.10 strata, independent public seed per condition, shared case/oracle across arms. Eight arms = G0/OMP/CAGS/HOLOS x passive/active. Minimum engineering pilot 2400 case-arm jobs across HALF/STANDARD/DOUBLE; smoke separate. These are public engineering runs, not the 2300-case hidden panel, and balanced pilot sampling is not a confirmatory risk estimate. Include public high-dynamic-range/correlation and cap-stress fixtures outside the random panel, separately identified. Exercise the shared evaluation kernel at caps if a method naturally stops early; do not misreport kernel microbenchmark as end-to-end time. Freeze public seeds, runner and reference machine before timing.

Per arm and condition report n, correct recovery on each represented stratum, overall scoped outcomes, wrong commitment/invalid scope, valid/missed T, exhaustion by reason, mean/p95 wall time (nearest-rank ceil(0.95*n), include failures at observed time), CPU time, max and per-case RSS/process-tree memory, candidate counters, scorer/generator cost, paired outcomes, observed polynomial/rational counts and decade bins. Publish machine metadata and raw per-case logs. Do not drop timeouts or crashes. Report natural search counter exhaustion separately from hard time/memory termination.

Proposed feasibility PASS for proceeding to independent custody:
1. All mandatory smoke tests, exact replay and accounting/identity/admission controls pass.
2. For each of eight arms at each budget condition, p95 end-to-end <=10 seconds and at least 95% complete without a hard time termination. No unaccounted counter exceedance, no memory-limit breach or memory kill, no invalid certificate or malformed accounting, and no concealed output. All caps enforced even if a case fails. Resource-counter exhaustion and UNRESOLVED with a valid record are legitimate completed computational outcomes.
3. Stress paths and boundary cases exercise the caps and produce valid logs; measured whole-experiment resource estimate and scorer/generator cost fit a separately approved execution allocation. No implicit budget increase if they do not.
4. No minimum comparative recovery or HOLOS superiority threshold on the public random pilot: those are scientific outcomes, not engineering acceptance criteria. Report poor recovery, including zero, without silently replacing a baseline or selecting hidden instances. Correctness sanity fixtures in section 9 remain mandatory. The v0.10 confirmatory recovery/risk gates are unchanged and apply only at the later appropriate experimental stage.

If engineering gate fails, stop, document and request prospective review; no hidden draws or confirmatory claims. Any design/algorithm/budget change requires owner approval, versioned spec and retesting before final manifest. If pass, request independent custody and approval of the final executable manifest; do not launch a blinded run automatically.

## 11. Approval decisions and explicit conflicts

Owner approval is required for this complete draft, particularly:
- Binary success: exact support and signed coefficient recovery for unseen positives, valid scoped commitment and free-intercept feasibility (exact hidden intercept point equality diagnostic only). Retains v0.10 normalized-value endpoint for other represented shapes and existing alias/negative scoring.
- Resources and feasibility gate in sections 3/10 (60s, 2 GiB, 48 reads, 1M each candidate counter at standard, one terminal scorer; p95 <=10s, integrity controls). The feasibility allocation/reference machine still must be selected and recorded before public timing.
- OMP: retain full coefficient enumeration and continuous LS residual; nearest-alphabet rounded/refit proposal diagnostic, not replacement. CAGS: exact correlation-based SSE improvement with fixed lexical traversal; do not introduce a new correlation-prioritized traversal or rounding-only method. If the owner wants rounding-only OMP or a different CAGS, approve a prospective protocol revision first. No silent reinterpretation of the fixed protocol.
- HOLOS exact axis elimination + deterministic bounded DFS and pruning, common active acquisition wrapper, exact public seed expansion, and measurement accounting are newly specified engineering decisions, not results.
- M3.3 explicitly out of scope. No implementation, test execution, hidden generator runs or benchmark execution until explicit approval. After approval, implement generator/scorer and smoke tests first, then recovery methods and public feasibility runner. Stop before custody/hidden generation.

End of approval draft.
