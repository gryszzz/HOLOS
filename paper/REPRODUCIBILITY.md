# Manuscript artifact verification

This document distinguishes a configured test from an observed successful execution. The frozen scope is [the manuscript](manuscript.md); no new scientific experiments are included.

## Local commands

From a clean checkout with Node.js 22:

```sh
node tests/reproduce-paper.js
node --test tests/observability.test.js
node tests/verify-frozen.js
```

The replay runner launches 13 standalone geometry CLIs, checks output shapes, integers and rational strings exactly, and checks floating-point display values to absolute tolerance 1e-12. Explicit historical archive projections are documented in the runner, and source-provenance fields are checked separately. A mismatch fails the job; do not change scientific values merely to pass a test.

For the local relative-link and Chromium audit (requires npm/network for dependencies):

```sh
npm install --prefix /tmp/holos-audit --no-save --package-lock=false markdown-it@14.1.0 playwright@1.55.0
/tmp/holos-audit/node_modules/.bin/playwright install chromium
AUDIT_DEPS=/tmp/holos-audit AUDIT_OUT=/tmp/holos-audit-output node tests/audit-paper.js
```

The audit checks relative file targets in nine documents and decodes local images in Chromium renders of the manuscript and README. It writes screenshot PNGs and a JSON record. It does not establish external-link availability, fragment validity, GitHub's own rendering, or human visual review. The workflow uses an ordinary public-repository Linux runner with bounded time and no scheduled runs.

## Evidence and unresolved checks

- [Spectral standalone Node record](../research/results/limits-multiscale-node-001.json): targeted replay, exact source blob checks and matched integer-certificate projection checksum. Full JSON byte equality not established.
- [Previous observability Node record](../research/results/observability-node-002.json): targeted tests, not a complete clean checkout.
- [Clean manuscript reproduction workflow](../.github/workflows/paper-reproduce.yml): configured for a bounded fresh checkout. See [workflow runs](https://github.com/gryszzz/HOLOS/actions/workflows/paper-reproduce.yml) for actual status.
- Local direct GitHub clone remains unavailable because github.com DNS resolution fails. The browser audit and full archive replay are not marked passed absent successful execution logs. Any CI failure must be investigated and disclosed.
- The scientific claim is reproducibility of exact witnesses and explicitly tolerated display floats, not byte-identical regenerated JSON. The exact cause of all earlier byte differences has not been established.
