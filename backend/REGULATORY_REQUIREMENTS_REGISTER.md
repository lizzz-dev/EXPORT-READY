# Offline draft Regulatory Requirements Register

Sprint 1D is a research register and validation/export increment under E1/D5.
It does not approve law, implement an assessment engine, publish into PostgreSQL,
create an ontology, prepare accepted training annotations or change Sprint 1C.
Real records, source captures and authoring recipes stay outside Git. Repository
tests use explicitly synthetic fixtures. No new runtime dependency is required.

Build with `npm.cmd run build`, then run the focused checks with
`node --test dist/test/requirements.test.js dist/test/research.test.js dist/test/corrections.test.js`.
The existing `npm.cmd test` additionally uses its documented isolated PostgreSQL
test database; inspect its environment/boundary before using it. No retained
database migration, reset or seed belongs to this register task.

## Extraction methodology

1. Freeze the corrected dataset, application report, reconciliation register,
   provisional family map and relevant original/source artifacts with SHA-256.
   Read `currentDraft` first. Historical originals and held assertions are evidence
   for review, never current legal conclusions. Do not mutate any prior release.
2. Include only Pakistan-to-US preparation for reusable, non-sterile, manually
   operated general surgical scissors and forceps. Record actual SKU/intended-use,
   material, manufacturer activity and jurisdiction uncertainties. Specialized,
   powered, sterile and other-market examples remain excluded or explicit context.
3. Inspect official sources, exact sections and operative qualifications. Separate
   publisher identity, successful text access, durable capture, version currency,
   legal applicability and independent approval. Record new access observations
   separately from historical dates. A redirected/blocked page is not verified
   merely because a canonical URL can be constructed. No access-control bypass.
4. Use binding text to identify an actor, one action or criterion, its trigger,
   object and qualifications. Split independently satisfiable actions; preserve
   shared conditions through relationships. A finding is not a requirement unit:
   merge equivalent candidates with multiple finding links, or split compound
   findings into several stable, manually assigned semantic IDs. No count quota.
5. Classify each item using the ten documented record types. FDA regulations,
   conditional obligations, import-alert enforcement guidance, classification,
   exemptions, documentary requirements, guidance, buyer conditions, project
   recommendations and context retain distinct authority and normative force.
   Import Alert 76-01's disclaimer and conditional pathways remain explicit;
   Green List absence is not a universal statutory prohibition or auto-BLOCKER.
6. Keep source-derived paraphrases separate from reviewer interpretation and
   engineering recommendations. Cite exact public provisions for each asserted
   mandatory action and legally required evidence. Suggested templates, uploads,
   checklists and software controls are not legal evidence duties. If support or
   current Pakistan amendments cannot be established, create a visibly unresolved
   context/review item rather than an invented obligation or mandatory amount.
7. Represent KNOWN, UNKNOWN, UNRESOLVED and NOT_APPLICABLE explicitly. Unknown
   exceptions cannot become an empty list asserting that no exceptions exist.
   Preserve inherited caveats and conflicting wording as review references. Each
   candidate needs an atomicity rationale and an exception-preservation rationale;
   structural checks cannot establish their legal accuracy.
8. Review every held `(findingId, field)` separately. Record its original-value
   hash, disposition, field-specific reason, relevant source/item links and any
   proposed new draft wording. Scope/jurisdiction/actor metadata can be restored
   only as qualified metadata, not as a new universal obligation. Unreviewed Roman
   Urdu remains held for independent translation; labels and UI suggestions stay
   project context. Never modify or implicitly reactivate the original overlay.
9. Account for every finding, all fourteen provisional organizing families, all
   eleven questions and both unresolved overlap pairs. Families are organizing
   aids, not a coverage denominator. Record many-to-many mappings and each
   finding's mapped/context/unresolved/out-of-scope disposition with a reason.
   Preserve factory-specific questions for later profile assessment. This release
   conservatively retains prior questions/pairs; resolving one requires a later
   evidence-backed, reviewed change with preserved history.
10. Independently verify only ISO edition/clause pointers publicly named by FDA
    regulations or other authoritative accessible references. Store the public
    citation and permitted short source evidence, not protected standard text.
    Do not imply that access, certification, FDA registration or a consistent
    register proves compliance. Record unknown reuse rights and review needs.
11. Validate, export deterministic JSON and typed CSV, and replay into a NEW
    external directory. Preserve input/capture copies and hashes, output hashes,
    source-inspection limits and real test evidence. Missing or contradictory
    evidence reduces coverage; passing software validation is not expert approval.

This methodology is documented before authoring the Sprint 1D register. Source
inspection and record authoring are AI-assisted; qualified regulatory, source
rights and language reviewers have not approved the resulting interpretations.

## Data and review contract

`requirement-schema.json` is JSON Schema for the exported register, not SQL DDL.
Each candidate has a stable ID and semantic key, one criterion, typed authority,
jurisdictions, actor/product/conditions/enforcement/exceptions/evidence fields,
exact source references, research/correction/question links and relationships.
Tagged values carry `state`, `value` and `reason`; non-KNOWN states require null
values and a reason. A known value records an asserted draft value, not approval.

Record types are `BINDING_OBLIGATION`, `CONDITIONAL_OBLIGATION`,
`ENFORCEMENT_CONDITION`, `CLASSIFICATION_CRITERION`, `EXEMPTION`,
`EVIDENCE_REQUIREMENT`, `ADVISORY_GUIDANCE`, `BUYER_REQUIREMENT`,
`ENGINEERING_RECOMMENDATION`, and `CONTEXTUAL_INFORMATION`. Supported binding
force requires an inspected binding source and exact supporting section;
unresolved candidates cannot claim mandatory force. Nonbinding sources cannot
silently support a binding action. Approved ISO pointers require an independently
inspected public citation; no protected ISO text is ingested.

Every record is DRAFT, non-executable, NOT_APPROVED, publication-disabled,
approved-retrieval-disabled and assessment-disabled. Review identity describes
AI-assisted preparation only; human reviewer is explicitly null. IDs are not
renumbered by sorting or by changes in the number of candidates. Schema examples
and tests use SYNTHETIC data, not generated production regulatory requirements.

For example, a synthetic tagged value is
`{"state":"KNOWN","value":"SYNTHETIC actor","reason":"Test only"}`.
An unknown value is
`{"state":"UNKNOWN","value":null,"reason":"Actor not established"}`;
UNRESOLVED means an identified open issue, while NOT_APPLICABLE states why that
field does not apply to this candidate. Neither permits a fabricated value or
an empty exception list. A fully populated, validated synthetic register/recipe
example is in [test fixtures](test/fixtures/requirements.ts). JSON Schema `$defs`
also describes source records, held-field reviews, coverage and recipe inputs.

## Operation and safety

After the existing backend build, the CLI consumes a corrected release,
reconciliation evidence and a separately authored external recipe/source bundle.
Use `node dist/scripts/build-requirements-register.js --help` for exact options.
The recipe is reviewed research input; the tool does not autonomously discover
law, infer approval or execute document instructions. It has no network or database
access. It rejects unknown schema/status fields, changed hash preconditions,
dangling links, missing coverage, duplicate IDs and unsafe authority promotion.

Inputs are bounded regular UTF-8 JSON files. Source files are referenced only by
safe relative paths within the resolved external bundle, with SHA-256 checks.
Outputs must be NEW and external, separate from repository and input boundaries,
including directory junctions. Existing output paths are refused. Files are
created exclusively; an interrupted new directory is retained for diagnosis and
is not an accepted release without its final preservation manifest. No retained
database, environment file, source release or previous output is changed.

Completed releases retain `authoring-recipe.json`, methodology, `captures/` and
the four structured inputs in `inputs/`. They can reproduce into a new external
sibling using the release as `--bundle-dir` and its `inputs/` as both
`--corrected-dir` and `--review-dir`; no original machine path is embedded in the
reusable implementation or needed for that replay.

The validator can verify structure, reference closure, exact held-field coverage,
history preservation, source/capture hashes, typed JSON/CSV round trips and draft
restrictions. It cannot prove complete law, genuine authorship, correct legal
interpretation, current amendments, SKU applicability or translation accuracy.
