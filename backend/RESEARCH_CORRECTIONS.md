# Offline research correction overlay

Sprint 1C preparation under E1. This tool applies owner-authorized conservative
**DRAFT** amendments to an exact, hash-bound consolidation release. It does not
approve law, validate product applicability, extract formal requirements, train
models, build an ontology, access the network or publish to PostgreSQL. Existing
synthetic-only database/API safeguards are unchanged. No dependencies were added.

## Run and test

Use the installed scoped D1 Node/TypeScript toolchain. From `backend`:

```powershell
npm.cmd run build
node --test dist/test/corrections.test.js
npm.cmd test
node dist/scripts/apply-research-corrections.js --help
```

The complete test command requires the existing documented local PostgreSQL setup
in [README](README.md). Overlay tests use generated synthetic research and temporary
external directories, without database or `.env` access. They cover all 42 fixture
identities, provenance, exact original values/absence, conflicts, combined changes,
order independence, unknown IDs/sources, blocked amendments, status overrides,
dependent-field holds, questions, original hashes, CSV round trips and CLI boundaries.

Application requires a reviewed overlay JSON kept **outside Git**, plus the prior
consolidation, review and original input directories:

```powershell
node dist/scripts/apply-research-corrections.js --base-dir "<validated-consolidation>" --review-dir "<sprint-1c-review>" --original-dir "<eight-originals>" --overlay "<reviewed-overlay.json>" --output-dir "<NEW-external-output>"
```

The parent must exist. Outputs cannot overlap the repository or input directories,
including through directory junctions. Existing output directories are refused.
Inputs are bounded to 10 MiB each, parsed with the consolidator's loss-aware JSON
parser and read only. Original/copy hashes must match the prior source manifest;
all input hashes are checked again before completion. Partial output after an I/O
failure is diagnostic only; require a complete valid `source-manifest.json` and
matching output hashes before accepting a run. Never delete old output to retry.

## Overlay contract

`schemaVersion` is `exportready.research-correction-overlay.v1`, with a stable
`releaseId`, DRAFT workflow, `isExecutable: false`, and review status
`DRAFT_AMENDMENT_PENDING_INDEPENDENT_REVIEW`. `inputHashes` pins exact base,
reconciliation register, proposals, source review and provisional map bytes.
Changed wording needs a new reviewed overlay release, not an edited original.

`correctionDispositions` accounts for every proposal, using `APPLIED_DRAFT`,
`PARTIAL_DRAFT_UNRESOLVED` or `BLOCKED_INSUFFICIENT_SUPPORT`, a reason, uncertainty,
review status and `publicationAllowed: false`. Unknown correction IDs are refused.
`openQuestions` must exactly preserve the register, including affected-publication
blockers. The requirement map remains provisional and covers every finding ID.

Each amendment contains `findingId`, original field name, exact `original.present`
and `original.value`, `action`, `correctedDraftValue`, combined `correctionIds`,
`sourceIds`, reason, remaining uncertainty, review status and publication restriction.
`REPLACE` supplies draft text/text lists; `HOLD` requires a null current value.
Original identifiers, dates, source passages, confidence and research verification
claims cannot be amended as interpretations. They remain historical metadata.

Only one amendment per finding/field is permitted. Authors must explicitly combine
RC-02/RC-06, RC-03/RC-06 and RC-02/RC-10 changes where relevant; sequential overwrite
semantics are refused. Every existing interpretation field of an affected finding,
including translations, labels, evidence and software suggestions, must be amended
or held. This intentionally retains unresolved dependent wording outside the current
draft view rather than guessing a complete legal or translated replacement.

## Outputs and use restrictions

- `corrected-research.json`: all stable identities; `records[].currentDraft` holds
  amended/unreviewed fields with provenance and separate held assertions. All
  records prohibit approved retrieval, rule publication and readiness execution.
  `historicalOriginalDataset` retains the entire prior dataset, including original
  records, CSV rows, provenance and document metadata. It is not current guidance.
- `corrected-research.csv`: the same current records in typed `record_json` cells;
  readable identity columns use spreadsheet-formula protection. Use the JSON for
  complete historical recovery, not the readable columns alone.
- `correction-overlay.json` and `correction-application-report.json`: reviewed input
  overlay and applied/held amendments, exact values, outcomes and resolved source
  metadata. Draft implementation does not resolve legal applicability.
- `unresolved-regulatory-questions.json`: unchanged questions and unresolved pair
  records. `provisional-requirement-map.json` is copied unchanged; no atomic count
  or quota of 25 is imposed.
- `source-reference-register.json`: canonical citation identities with exact section,
  observed source version, prior access date, original citation and actual capture
  method/failures. Replacing an unblock URL is not successful access, current-law
  verification or historical verification. No sources are fetched by this tool.
- `source-manifest.json`, `validation-report.json`, `inputs/`, `README.md`: hashes,
  technical results, byte-exact inputs and reproduction instructions.

All interpretations and translations still require independent review. Source
freshness, rights, actor/product applicability and policy gates remain open even
when wording is corrected. Never serve this dataset as approved regulatory RAG,
silently revive held text, or use historical verification strings as approval.
No administration, authentication or tenant-data capability is added by this CLI.
