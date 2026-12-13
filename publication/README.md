# HOLOS publication workflow

This workflow is manual-only and never publishes a record. The user must review the actual record and click Publish in Zenodo. A draft is not a registered DOI or external validation. Existing GitHub-to-Zenodo release archival is separate; do not create duplicate software records.

## First package
M3 pilot, negative controls and scorer evidence, pinned at eee0d78187f3fe8dd60594b1f16abb050c1708c5. The archive is an allowlisted computational evidence dataset with MIT-licensed reproduction code. Metadata is proposed under the project maintainer's confirmed ORCID; the depositor must confirm creator attribution, license and scope before publishing. Paper 1 is intentionally excluded because its outside review and final author confirmation are pending. M3.1 is not completed.

## Run
1. In Actions, open Zenodo evidence draft, Run workflow on main. Leave upload_draft unchecked to verify and package without using any credential.
2. Inspect the downloadable archive and proposed metadata. To create a new unpublished draft, rerun with upload_draft checked. Do not rerun an upload blindly: each attempt creates a new draft, and a partial failure may leave a draft. Check Zenodo uploads and reuse or manually remove an unfinished draft first.
3. The action checks pinned SHA, reproduces the scientific archives byte-for-byte, packages only the explicit paths, adds SHA-256 and metadata, then compares Zenodo's file sizes and MD5 checksums.
4. Open the draft link in the workflow summary or https://zenodo.org/uploads. Confirm creators, license, publication date, description, files and provenance. Publish manually only when satisfied. No publication endpoint is implemented.
5. After publication, record the assigned DOI in the relevant research record and add the work to ORCID. Do not invent a DOI or describe an unpublished draft as published.

Only the upload step receives ZENODO_ACCESS_TOKEN. The token is never included in URLs, artifacts or logs; requests are HTTPS to zenodo.org only and redirects are rejected. For this draft-only workflow, a token with deposit:write is sufficient; prefer replacing the broader token with a draft-only token and revoke the old one. Restrict access to repository writes and Actions. No automatic schedules, releases or paid compute services. Actions minutes remain subject to account billing and runner availability.

API reference: https://developers.zenodo.org/
