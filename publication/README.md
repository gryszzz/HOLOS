# HOLOS publication workflow

First proposed Zenodo record: Paper 1 computational evidence dataset, version 0.1.0-research, pinned at d005006cd285ff57ccba069501bc4ea25d0dd029. The manuscript remains under outside review and is excluded. The full software release archive is separate. No standalone M3 deposit is planned; the earlier M3 manifest is retained as an unused historical proposal.

1. Actions → Zenodo Paper 1 evidence draft. The narrowly scoped push trigger verifies and packages only when this workflow file changes; manual dispatch on main with upload_draft unchecked also verifies. Inspect the holos-paper1-zenodo-review artifact. It contains the explicit allowlist, extracted-archive reproduction results, metadata and checksums.
2. Once satisfied, manually dispatch on main with upload_draft checked to create a NEW unpublished draft. Check existing Zenodo uploads before any retry, since a failed upload may leave a draft.
3. Review the actual draft, confirm attribution, license, scope and files, and publish manually only when appropriate. No publish endpoint is implemented. Zenodo registers a DOI upon publication.
4. Record the DOI in HOLOS and add it to ORCID. Avoid duplicate records.

The token is supplied only to the explicit manual upload step. No automatic uploads, schedules, or paid compute services. GitHub Actions runner and billing limits still apply. Prefer a draft-only token. See https://developers.zenodo.org/.
