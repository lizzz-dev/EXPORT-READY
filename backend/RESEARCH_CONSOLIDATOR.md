# Offline regulatory research consolidator

This bounded E1 preparation tool uses the approved TypeScript/Node toolchain and
Node standard libraries. It reads local JSON/CSV files, never fetches citations,
connects to PostgreSQL, starts a server or calls AI. Research records remain
`DRAFT` and `isExecutable: false`, regardless of their original verification text.
It implements neither regulatory approval nor the formal ontology or training.
Tool version 1.1.0 adds warning triage, ranked overlap queues and loss-preservation
checks; it does not approve research or change the canonical field meanings.

## Run

Use the existing installed backend dependencies and documented Node version.
From `backend` in PowerShell:

```powershell
npm.cmd run build
npm.cmd run research:consolidate -- --input-dir "<research-folder>" --output-dir "$env:TEMP\exportready-research-run-01" --generated-at "2026-11-24T12:00:00Z"
npm.cmd run test:research
```

Replace `<research-folder>` with the directory containing the eight original
files. The output parent must already exist and the output directory must be
new, outside the repository and separate from the input directory. Existing
outputs are never overwritten, including through a directory symlink/junction.
No `.env`, database setup or installation is needed for the tool or its tests.
Omit `--generated-at` to record the current UTC generation time; fix it to make
all output bytes reproducible for the same inputs/tool version. Normalized
content does not contain the generation time. Source hashes cover original
bytes, including BOMs and line endings, independently of normalized JSON hashes.

Required basenames (each needs both `.json` and `.csv`):

| Stream | Basename | Expected findings |
| --- | --- | ---: |
| IA76-01 | `ExportReady_IA76-01_Structured_Findings` | 10 |
| CLS | `ExportReady_Nayab_OutputC_Classification_Findings` | 9 |
| QMS | `ExportReady_Aleena_OutputC_QMSR_Findings` | 8 |
| REG | `ExportReady_OutputC_Structured_Findings` | 15 |

## Canonical structure and explicit mappings

`unified-research.json` has a schema/tool version, draft-only status,
`sourceDocuments` and `records`. Each source document retains all envelope
metadata, the record-container pointer, original CSV headers and all CSV rows.
Each record has a deterministic `stream:original-position` record key, draft status,
`canonical`, `fieldProvenance`, complete `originalRecord`, matched original CSV
rows and `unmappedOriginalFields`. Original finding IDs are not regenerated;
duplicate IDs remain separate records with distinct record keys.
Record keys are local to an input release, not ontology IRIs or identities across
reordered source versions; retain original finding IDs and source hashes for that work.

The authoritative copy-only mapping is [FIELD_MAP](src/research/consolidate.ts).
Every canonical field has either a filename/hash/JSON-pointer origin with
`verbatim-copy` semantics, or null provenance when absent. Empty original values
stay empty; absent values become null. Stream/position and draft-only software
status are derived metadata, not claims of original review. Restore parsed
documents with `restoreSourceDocument`; byte-exact files are in `original-inputs`.

| Original fields | Canonical destination / interpretation |
| --- | --- |
| `finding_id`, `topic` | `findingId`, `topic`; unchanged identifiers/text |
| `official_source_title`, `official_source_url`, `exact_section` | `sourceTitle`, `sourceUrl`, `exactSection`; presence/URL syntax checks, no verification of legal support |
| `source_version_or_date`, `accessed_date` | `sourceVersionOrDate`, `accessedDate`; copied strings, no date parsing or envelope fallback |
| `publication_access_date` | `combinedPublicationAccessDate`; no invented separate version/access date |
| `original_source_passage` | `originalSourcePassage`; a research-supplied claim of a passage, not an independently verified quotation |
| `source_evidence` | `unclassifiedSourceEvidence`; never assumed identical to `original_source_passage` |
| `conditions`, `exceptions`, `product_applicability` | Separate `conditions`, `exceptions`, `productApplicability` copies |
| `conditions_exceptions` | `combinedConditionsExceptions`; no automatic semantic split |
| `legally_required_evidence`, `suggested_supporting_evidence` | `reportedLegallyRequiredEvidence`, `suggestedSupportingEvidence`; research assertions remain unapproved |
| `fda_evidence_documentation` | `unclassifiedFdaEvidenceDocumentation`; not automatically mandatory or suggested evidence |
| `verification_status`, `status`, `review_notes`, `confidence` | `originalVerificationStatus`, `originalStatus`, `originalReviewNotes`, `confidence`; retain uncertainty and review wording |
| `explanation_en`, `explanation_roman_urdu` | `englishExplanation`, `romanUrduExplanation`; no translation or meaning changes |
| `proposed_kb_labels` | `proposedKbLabels`; original candidate labels, not approved ontology classes |
| `exportready_usage`, `exportready_recommendation` | `projectUsage`, `projectRecommendation`; original software recommendations, not regulatory requirements |
| `jurisdiction`, `responsible_actor` | `jurisdiction`, `responsibleActor`; original scope assertions, not validated applicability |
| Any other field / envelope metadata | Preserved without assigning new semantics; unknown record fields produce warnings |

## Validation and outputs

Outputs are local research material; do not add them or originals to Git:

| Output | Contents |
| --- | --- |
| `unified-research.json` | Normalized records, all original record/envelope fields and CSV rows |
| `unified-research.csv` | Readable canonical fields plus lossless typed `canonical_json`, provenance and originals |
| `source-manifest.json` | Relative filenames/copy locations, stream, original byte hashes/counts/schema, tool version, timestamp, warnings and output hashes |
| `validation-report.json` | Totals, counts, missing references, mismatches, triaged warnings/group summaries, errors and preservation checks |
| `overlap-candidates.json` | HIGH/MEDIUM `candidates` primary queue, separate `lowConfidenceCandidates`, ranking counts and evidence |
| `README.md` | Rerun instructions and output limitations |
| `original-inputs/` | Eight byte-exact preserved input files; source files are opened read-only |

JSON input accepts an object with an explicit `findings` array or a root array.
Other arrays such as `official_sources` remain metadata; the tool never guesses
which array contains findings. UTF-8/BOM, quoted CSV newlines/commas/quotes and
CRLF/LF are supported. Malformed encodings, JSON, quoting, headers and row widths
fail visibly. Duplicate object keys (including equivalent escaped keys), unsafe
integers, numerically lossy decimal serialization, nonfinite/underflow numbers
and negative zero are rejected rather than silently changed. Equivalent numeric
spellings such as `1.00` and `1e3` are allowed. Node 24's JSON reviver source
context supports this check; originals retain their exact bytes. Maximum nesting
is 128 levels. Reads are bounded to 10 MiB per file before full buffering; the
run is limited to 1000 findings. Missing source titles also fail validation.

CSV rows are matched by original finding ID. Both sides' counts/fields/values
are checked, including CSV-only IDs/columns and duplicate row ambiguity. Arrays
of strings accept the existing `; ` joining or JSON encoding; nested values
accept JSON encoding. This is an explicit representation comparison, not a
semantic interpretation. Empty cells for fields absent from some JSON records
are allowed only when those fields exist elsewhere in that input's JSON schema.
Original values and CSV rows remain available even on mismatch.

Exported nested values use JSON cells. `canonical_json` is the exact typed record
and distinguishes null from the literal string `null`; use it or unified JSON for
programmatic ingestion. Readable null columns use literal `null`. Spreadsheet formula
prefixes receive an apostrophe in CSV only, including after leading whitespace;
use JSON for exact programmatic text. CSV quoting alone is not formula protection.

Exit 0 means structural consistency with unresolved research warnings, **not
regulatory validation**. Exit 2 retains diagnostic artifacts for count, reference,
duplicate-ID or JSON/CSV failures; do not use them as an accepted dataset. Exit 1
means a configuration, malformed-input or I/O error; a partial new output folder
may remain and must not be used. No previous output is deleted to retry.

`lostOriginalFields` counts changed/missing original leaf values, including missing
empty containers. The old implementation counted failed documents under that
name; this was corrected. Complete source-document reconstruction is checked
independently. Original/copy SHA-256 checks verify byte preservation. CSV typed
records, row retention and reconstruction have automated tests.

## Warning triage and known unresolved issues

Each warning includes `review.classification`, `severity`, `rootCause` and
`affectsOntologyMapping`. `warningReviewSummary` groups all warnings by type,
stream, field and review metadata. Classes are A expected/source ambiguity,
B fixable implementation/normalization issue, C future human source/regulatory
review, D blocking data integrity. INFO records an expected absence; REVIEW_REQUIRED
must be examined before accepted ontology/regulatory use; BLOCKING prevents a
technical pass. Validation errors independently fail the run, regardless of warning
counts. These are workflow labels, not regulatory judgments.

All 120 historical warnings were reviewed; none was removed merely to lower a
count. For the supplied 42 records, all are in IA76-01 and remain unchanged:

| Warning/absent field | Before | After | Class / severity |
| --- | ---: | ---: | --- |
| Unclassified passage | 10 | 10 | C / review |
| Combined conditions/exceptions | 10 | 10 | A / review |
| Unclassified evidence role | 10 | 10 | C / review |
| Combined publication/access dates | 10 | 10 | A / review |
| Missing source version/date | 10 | 10 | C / review |
| Missing per-record access date | 10 | 10 | A / info |
| Missing separately identified original passage | 10 | 10 | C / review |
| Missing separate conditions | 10 | 10 | A / info |
| Missing separate exceptions | 10 | 10 | A / info |
| Missing legally-required evidence classification | 10 | 10 | C / review |
| Missing suggested-evidence classification | 10 | 10 | A / info |
| Missing optional review notes | 10 | 10 | A / info |

Retrospectively applying the same triage to the old report gives A 70, B 0, C 50,
D 0 both before and after; severity is 50 INFO / 70 REVIEW_REQUIRED / 0 BLOCKING.
Several warnings share a root cause: a combined field also produces unresolved
separate canonical fields. They are not 120 independent defects or missing original
fields. Optional review notes do not affect ontology mapping; the other 110 warnings
identify mapping/review limitations. No dates, quotations or evidence obligations
were invented to clear them. Source identity, currency, applicability, quotation
support and rights remain unverified by this software.

## Overlap ranking

The old detector admitted 272 of 372 pairs solely on broad topic cues. Those cues
now provide discovery access only. `candidateCount` counts all retained pairs;
`primaryReviewCount` and `candidates` contain HIGH/MEDIUM only. LOW pairs remain
available in `lowConfidenceCandidates`, never silently discarded.

- HIGH: same source and a non-generic exact section locator, or a shared specific
  CFR section plus a focused primary research topic.
- MEDIUM: a shared specific primary CFR section, a focused topic with product,
  source or condition/exception support, or explicit import-alert identity plus
  focused quality-system context.
- LOW: only broad parts, shared overview documents, background references,
  candidate product codes, lexical cues or unsupported context similarity.

Primary fields are topic, exact section, source URL and source title. Focused
topics distinguish exemption/applicability/design-control/listing/timing/agent
questions. Conditions/exceptions supply explicit four-token context phrases after
generic stopwords are excluded. Product codes are locator/scope cues, never proof
that LRW/GEN/HTD or other products are interchangeable. FDA/device/regulation/
requirement words and whole-part references cannot independently promote a pair.
CFR identifiers match exact base section numbers; subsection and version differences
remain in originals and need review. Evidence field locators distinguish e.g.
820.1 from 820.10. Confidence means possible-overlap priority, not legal certainty.
All tiers can have false positives/negatives; this is not calibrated recall or a
legal conflict detector. No finding is merged, deleted, promoted or resolved.

The optional Dots workbook is deliberately **not ingested** in this first tool:
no XLSX dependency is introduced. Its annotations and blank team decisions remain
separate review metadata; they cannot replace originals or confer rule approval.
Source validity/currency/applicability, rights/ISO permissions and human review
remain required before any approved corpus, ontology release or executable rule.

## Tests and next boundary

`npm.cmd run test:research` runs generated, clearly synthetic fixtures without
database/environment access. Tests exercise all four counts, lossless originals,
field provenance, combined-field ambiguity, missing data, duplicate IDs, CSV
differences/nesting/quoting, determinism/hashes, draft status, formula protection,
CLI outputs/refusal boundaries and overlap explanations. Hardening cases cover
weak-match exclusion, 510(k)/QMSR/history retention, numeric/key loss, typed CSV
round trips, exact CFR evidence locators, warning triage and oversized reads.
`npm.cmd test` also runs
the existing PostgreSQL backend regression suite with its documented local setup.
Real input validation is a separate CLI run, never a committed fixture.

The Sprint 1 technical quality gate passes only with passing consolidator/backend
checks, a fresh 42-record real-data validation, exact originals/provenance and
typed CSV round trips, repeatable artifacts, and no blocking integrity errors.
Review warnings remain visible. A pass permits supplying **draft research** to
the next sprint; it is not accepted ontology labels, expert legal approval or
permission to publish executable regulatory rules.

Next, human-review the consolidation warnings/corrections/overlaps and agree
competency questions, candidate labels and stable IRIs before building the OWL
artifact. Keep the PostgreSQL synthetic constraints and existing migration intact;
any real ingestion requires a separately reviewed forward migration. No ontology
runtime, SPARQL store, Transformer training or regulatory approval is selected here.
