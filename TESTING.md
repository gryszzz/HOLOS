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
