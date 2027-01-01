# Sprint 2A quality gate and Sprint 2B handoff

For the subsequent targeted hardening and finding dispositions, see [Sprint 2B validation status](../../ontology/STATUS.md).

This is the historical 2A.2 handoff. The owner subsequently authorized the scoped Sprint 2B tooling and implementation in the [local semantic guide](../../ontology/README.md). Technical evidence from 2B applies to schema and synthetic validation only.

The corrected `2a.2` design is ready for owner review. Sprint 2B requires owner authorization and scoped tooling choices under D1. The existing PostgreSQL synthetic read slice remains the only implemented application knowledge interface. D5, independent regulatory review, rights and language review govern future real-data use.

## Deliverable inventory

The external bundle is `D:\fyp\exportready-ontology-sprint-2a`. It contains the design input, offline generator and targeted regression tests at its root. The `release-2a.2` subdirectory contains the corrected outputs. The original `release` remains intact. `baseline-2a.1` holds the original catalog, generator and design input bytes for hash verification. Keep the bundle external to the Git repository.

| File | Contents |
| --- | --- |
| `release-2a.2/competency-questions.json` | CQ-001 through CQ-016, including reified citation, translation/review, private export rejection and reference-only ISO expectations |
| `release-2a.2/traceability.json` and `traceability.csv` | 73 typed record mappings, including 91 reified source links, translation eligibility slots and 16 ISO attachments across 12 records |
| `release-2a.2/sources.json` and `findings.json` | 31 version-pinned source identities, exact locators, permitted-use metadata, temporal state and stable links to all 42 original findings |
| `release-2a.2/relationships.json` | Ten existing directed relationships, four proposed citation additions, 19 qualified audit topics and a scoped firm observation with 11 dated category rows |
| `release-2a.2/held-and-unresolved.json` | 79 original-value hashes and dispositions, 11 original questions and two overlap pairs with stable issue IDs, plus prohibited-inference specifications |
| `release-2a.2/validation.json` | Structural results and SHA-256 input/output hashes |
| `quality-gate-2a.2.json` | Targeted regression and byte-for-byte replay evidence, preservation checks and repository scope |

All CSV cells are JSON-encoded to preserve typed arrays, objects, booleans and nulls. Proposed held values stay in the original immutable artifact and are referenced by finding and field. The ontology mapping adds selective hold boundaries alongside any broader finding-derived dependency, with no adoption permitted by this release.

## Design checks and limitations

| Check | Evidence |
| --- | --- |
| Accepted Git checkpoint | Local `main` and `origin/main` both resolved to `612c06e`; the accepted hardening branch was clean at `229edbd`. Feature branch created from `main`. |
| Preservation | Original Sprint 2A outputs match the original replay receipt. Its original catalog, generator and design inputs are hash-verified from the baseline copies. Consumed research inputs match the accepted manifests and previous input hashes. |
| Complete accounting | 73 unique record IDs and semantic keys, 42 findings with reciprocal record links, 31 source identities, and 91 original record-to-passage references with matching locators. JSON and CSV round-trip equality. |
| Held and open boundaries | 79 unique held keys with original hashes and disabled adoption. Eleven open questions and two overlap pairs match the accepted corrected and Sprint 1D registers. |
| Schema and path checks | 54 classes form a rooted acyclic hierarchy, 31 object and 45 datatype properties have valid domains/ranges, the structural inverse is reciprocal, and all 13 current SQL kinds have catalog mappings. Typed mapping paths and all ten original relationship endpoint types pass ancestry validation. |
| Review and partition checks | All 73 mappings retain draft restrictions. Python regressions cover stale or held translations, mismatched review scope/digest, private classes, tenant binding and origin metadata, and excluded references in both shared knowledge partitions. The checks exercise mapping and policy design, with deployment enforcement reserved for Sprint 2B. |
| Audit and listing | Targeted official audit-topic inspection provides item locators for the proposed extension, with all 19 items under the original qualified heading. The accepted separate supplement supplies the 11 exact listing categories and dated firm/facility scope. Both need independent review. [FDA Import Alert 76-01](https://www.accessdata.fda.gov/cms_ia/importalert_224.html) |
| Reproducibility | Eight targeted Python tests passed. Two fresh builds of the corrected release match byte for byte across all eight generated files, including the manifest. A write attempt to an existing release was rejected. |

The targeted FDA inspection on 2027-01-01 located the audit-topic list in the official web-tool view. Display line numbers are locators for that view. The inspectable section heading and topic ordinal accompany them. The full page and its exact version at that retrieval are outside this capture, so the new topic mapping uses its own version and unresolved page-version metadata. No substantive regulatory currency review or independent legal determination was performed. Earlier application test results are checkpoint evidence, and this documentation increment did not rerun application tests. The structural gate does not exercise an OWL reasoner, SHACL engine, SPARQL runtime, importer, publication store or application permission checks.

Reproduce with the existing inputs and Python standard library. The output directory must be fresh. Compare its manifest and each file with `release-2a.2`.

```powershell
Set-Location D:\fyp
python -B exportready-ontology-sprint-2a/test_mapping.py -v
python -B exportready-ontology-sprint-2a/build_mapping.py D:/fyp/exportready-ontology-sprint-2a/replay-2a.2
```

## Pending verification handoff

| Existing task | Sprint 2A evidence to review | Remaining closure evidence |
| --- | --- | --- |
| PV-S1D-001 | Agent contact proposal with original reference and new version identity | Exact contact fields, change timing/context and triggering scope signed off |
| PV-S1D-002 | Annual listing window proposal with original reference | Fiscal-year window and unchanged-listing confirmation reviewed |
| PV-S1D-003 | Pre-use labeling inspection proposal | Exact inspection/device-file scope and documentation distinction reviewed |
| PV-S1D-004 | Operative import precondition proposal | Foreign establishment/actor scope and Part 812 exception reviewed |
| PV-S1D-005 | All eleven questions and both QSR/QMSR pairs with unchanged IDs | Individual qualified dispositions and versioned rationale |
| PV-S1D-006 | 79 held dispositions, including 20 supported-restoration and 32 qualified-rewrite proposals awaiting selective adoption | Evidence and reviewer decision per finding/field and original-value hash |
| PV-ONT-001 | Separate 19 audit topic IDs, item locators, evidence expectation and qualification | Review exact source version and each topic/evidence link for appropriateness |
| PV-ONT-002 | General criteria versus private dated decision contract | Implement and test unknowns, actor/product scope and tenant isolation |
| PV-ONT-003 | Legal, guidance and engineering evidence classes and draft mappings | Review source, scope, evidence type and no-mandatory-upload denial fixtures |
| PV-ONT-004 | Ten captured register relationships, provenance and typed directions | Independently review exact edge support; test inference and direction |
| PV-ONT-005 | Separate dated and scoped firm observation proposal | Review firm/category/product applicability and prohibited status inferences |
| PV-ONT-006 | Five temporal dimensions plus precision and missing states | Review dates by source version and test temporal edge cases |
| PV-ONT-007 | Proposed profile and 16 competency questions | Run local profile checks, reasoner, shapes and selected fixture queries with expected/actual results |
| PV-ONT-008 | Proposed partitions, promotion manifest and failure cases | Implement denial controls and independently verify that promotion and retrieval are bounded |

PV-REG-001 through PV-REG-008 continue to govern Pakistan law, the QSR/QMSR crosswalk, source history, ISO rights, detailed applicability, qualified approvals, translations and future imports. Zero binding or conditional Pakistan obligation records is a research coverage observation. The original questions and overlap pair IDs preserve the incomplete evidence. Existing E1 milestone, decision and pending-task statuses require their own closure evidence.

## Sprint 2B implementation order

1. **Scope the tool work.** Review the catalog, namespace, cardinalities and expected inquiry results. Approve pinned editor, OWL implementation/profile checker, reasoner, SHACL validator and any local query tool. Protégé Desktop is a candidate editor and HermiT a candidate OWL 2 DL consistency and classification cross-check. Verify RL conformance independently using a pinned OWL API profile check or equivalent. If an RL materializer is selected, compare its permitted entailments on fixed examples. Keep the review workspace local and use an explicit, network-disabled import closure. [Stanford Protégé Desktop](https://protege.stanford.edu/software/) · [OWL 2 Profiles](https://www.w3.org/TR/owl2-profiles/)
2. **Implement a schema-only TBox and synthetic ABox.** Validate allowed constructs and IRI stability. Save and reopen in the selected editor, compare semantic content and inspect the inferred hierarchy. Exercise a malformed explicit type so domain/range cannot silently repair the input. Verify no unintended aliasing, reciprocity, transitivity, approval or verdict entailments. Keep real research mappings in quarantine and test only authorized synthetic fixtures.
3. **Validate structure before reasoning.** Use SHACL Core for asserted types, cardinalities, enums, value patterns, locale and tagged-value missing-state checks. Use scoped SHACL-SPARQL or application checks for path endpoint ancestry, version/hash joins, release membership, cycles, rights and hold dependencies. Run negative fixtures for direct record-to-passage edges, invalid intermediate types, ISO pointer upgrades, unapproved or stale translations, private nodes and private references in shared exports, and unknown or forged provenance. The authorized export adapter checks ownership before graph creation. Record pass/fail and rejected or inferred statements against versioned fixtures.
4. **Evaluate competency queries.** Use local SPARQL 1.1 `SELECT` for source retrieval, review issues, typed evidence and date-scoped listings, and `ASK` for structural fixtures and prohibited triples. Explicit named-graph selection and a fixed dataset configuration bind the graph allowlist. Run asserted-only queries by default; label any schema inference view and test it separately. Treat empty matches as absent from the selected snapshot and return matching explicit unknown states. Parameterize approved query templates, limit execution, and record query hash, graph/release, role and result rows. Include a negative fixture with matching draft and synthetic facts outside the allowed store. Runtime service and federation are separate decisions. [SPARQL 1.1 Query](https://www.w3.org/TR/sparql11-query/)
5. **Specify the eventual PostgreSQL bridge.** PostgreSQL remains the authoritative versioned registry and assessment datastore. Use stable keys for IRIs and pin SQL identity/version row IDs, source section and hash, predicate version, kind, authority and release in export mappings. Derive a named graph or read-only artifact from an explicit release. An independently authorized importer begins with dry-run, FK/endpoint/reference checks, duplicate/version conflict and permission checks, then commits a fixed reviewed version transactionally. Preserve historical PostgreSQL and graph joins. Reject cross-tenant references and superseded or conflicting dependencies. No sync or import route is assumed by this design.
6. **Return reproducible evidence for review.** Provide profile and reasoning reports, SHACL positive/negative results, CQ fixture outcomes, pinned versions and artifact hashes, source-rights exclusions and unresolved items. Keep production retrieval/project activation, deterministic assessment and legal publication gated by their own acceptance criteria.

## Consumer interfaces

| Future consumer | Versioned contract |
| --- | --- |
| Local RAG / Copilot (E5/E6, F11) | Resolve approved knowledge and source/span/release citation IDs, authority, scope and locale eligibility. Retrieve only rights-approved material and abstain on missing or conflicted support. Citations, answer language and indexing eligibility have separate review. |
| Mock FDA Audit (M13) | Read reviewed, qualified topics and expectations with source and applicability versions. Join private authorized evidence within the app. Surface unknowns and applicable gaps as advisory preparation. Evidence sufficiency and real inspection outcomes remain outside the ontology. |
| Deterministic assessment (F07) | Consume approved PostgreSQL rule/policy versions and reproducible private input/evidence snapshots. OWL output can inform candidate lookup through authorized interfaces. Outcomes remain engine-owned. |
| Future Transformer research | Resolve stable ontology and versioned source-span references into a separately approved annotation pipeline. Per-use rights, task design, splits and adjudication are separate gates. Predictions re-enter research review as prospective candidates. |

Owner review should decide the bounded profile, provisional namespace, tooling scope and synthetic query evaluation. Independent regulatory and translation review, unresolved law/coverage, selective held-field adoption, repository staging and subsequent implementation remain separate owner or reviewer decisions.
