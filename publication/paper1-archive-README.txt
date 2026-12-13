HOLOS — first computational evidence archive
Proposed deposit version: 0.1.0-research
Pinned source: d005006cd285ff57ccba069501bc4ea25d0dd029
Repository: https://github.com/gryszzz/HOLOS/tree/d005006cd285ff57ccba069501bc4ea25d0dd029
ORCID: https://orcid.org/0009-0000-5010-0219

This is Paper 1's finite-instance computational evidence, not a final article or full software distribution. The manuscript is excluded pending outside review and author confirmation. Historical reports may link to other files in the full pinned repository. No peer review, external replication, continuous-time optimum, full-rational adaptive optimum, or physical validation is asserted.

Extract holos-paper1-evidence.zip and run with Node.js 22:
  node tests/reproduce-paper.js
  node --test tests/observability.test.js

The 13-module replay compares integer counts and rational strings exactly, with absolute tolerance 1e-12 for noninteger display floats and documented historical projections. It does not promise byte-identical regenerated scientific JSON. verification.txt contains the output from replaying the extracted archive before upload; SHA256SUMS covers the archive and accompanying files. Historical verification provenance: research/results/paper-verification-001.json.

Files originate in the MIT-licensed repository. Depositor must confirm creator attribution, rights and scope. Zenodo registers the DOI upon publication.
