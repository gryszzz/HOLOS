# Reproducibility and testing

Run locally using Node.js 22, without dependencies:
```sh
node --test tests/reproduce.test.js
node tests/verify-frozen.js
node tests/reproduce.js
node theory/challenge.js --smoke
```
The runner launches nine explicit JS entrypoints with a three-minute per-script timeout and a bounded output buffer. Compares numeric fields at absolute tolerance 1e-6, exact nonnumeric values and array lengths. THEORY 001–002, UNIFIED 001 and INSTRUMENT 001–002 compare full archive structures. REALITY 018–021 archive only selected per-case fields and one example ledger; those checks explicitly compare archived projections, not all newly emitted observations. No archive is rewritten automatically. The comparator unit tests cover finite numbers, tolerances, missing fields, changed arrays and explicit projections.

The archived THEORY 002 and UNIFIED 001 results were reproduced exactly in the JavaScript evaluation environment, comparing 10,985 and 8,219 numeric fields respectively. Seven additional script function-body reruns matched all archived fields (including projections where appropriate), with zero numeric discrepancy. [Initial reproduction evidence](research/results/reproduction-001.json). This does not establish Node CLI or GitHub Actions execution; the new CLI and workflow have not been independently run here. Python and the rest of the experimental scripts are outside this regression manifest.

The workflow is manually dispatched from Actions > Reproduce research results. No push, pull request or scheduled triggers, to avoid automatic usage; one bounded job with read-only repository permissions. Review account usage before running. Local commands are preferred. For automatic PR CI, opt in separately.

The frozen THEORY v2 source remains unchanged, including its dense formatting. New verification and challenge code uses explicit named functions. Refactoring historical numerical code should occur on a separate version after these gates pass, with no numerical or scientific change bundled into formatting changes.

## External review follow-up

The reviewer reports that all four local Node 22 commands passed before the baseline-aware challenge revision, with 41,995 numeric fields compared and a maximum difference of about 7e-8 (within the 1e-6 tolerance). The earlier conversational report misstated the total as 40,995. Zero difference refers specifically to the original JavaScript evaluation environment, not a cross-runtime exact equality claim. The GitHub workflow remains unrun. The revised challenge smoke test additionally checks low-signal zero-predictor reporting and frozen V1/V2 comparison; its function bodies passed in the evaluation environment. The updated Node CLI has not yet been independently rerun.

## Observability consolidation

```sh
node --test tests/observability.test.js
node geometry/observability.js
node geometry/refinement.js
python experiments/certify_joint.py research/results/identifiability-002.json > joint_certificates.json
python experiments/certify_joint.py --verify joint_certificates.json
```

See [observability report](research/025-observability-calculator.md). JS computational functions and the original fixed/separation-aware replay passed in the evaluation environment; the standalone Node test runner was not separately executed in this pass. Python endpoint witnesses were generated and verified locally with exact rational/integer arithmetic; the verifier rejects a deliberately tightened invalid endpoint. This does not constitute independent challenge validation.

### Observability follow-up

Actual Node v22.16.0 `node --test tests/observability.test.js` passed all four tests with no failures. Three copied JS sources matched repository blob hashes; the replay input was a verified projection of the archived fields actually used. Full checkout was unavailable due to DNS; no CI run claimed. The updated tests include exact contraction-ratio checks and rejection of nonpositive shifts. [Evidence](research/results/observability-node-001.json).

### Membership follow-up

Actual Node v22.16.0 `node --test tests/observability.test.js` passed 5/5, including the 97,240-world membership enumeration and explicit coupling and tail-subtraction assertions. The four local JS files matched the repository blob hashes exactly; the original schedule replay uses the previously checked archive projection. This is a targeted local run, not CI or a full checkout. [Evidence](research/results/observability-node-002.json).
