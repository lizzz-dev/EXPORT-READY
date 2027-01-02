# ExportReady Milestone Traceability

Prepared 2026-11-12; aligned 2026-11-22 for owner/supervisor review. Execution evidence refreshed **2027-01-02** for **Sprint 3B revision `v2` isolated PostgreSQL draft persistence (`PASS_ISOLATED_DRAFT_METADATA`)** following **Sprint 3A revision `3a.2` offline enriched draft-quarantine metadata projection (`PASS_OFFLINE_DRAFT_ENRICHED_METADATA`)** and **Sprint 2B revision `2b.2` synthetic semantic implementation (`PASS_SYNTHETIC_ONLY`)**, with Sprint 2A, Sprint 1D, Sprint 1C and November evidence retained below. This register tracks the [Implementation Plan](IMPLEMENTATION_PLAN.md), existing merged evidence and confirmed requirements; it approves no pending decision or percentage. Read the [Constitution](ENGINEERING_CONSTITUTION.md), [System Design](SYSTEM_DESIGN.md), [Decision Log](DECISION_LOG.md), [Threat Model](THREAT_MODEL.md), [Secure Development Playbook](SECURE_DEVELOPMENT_PLAYBOOK.md) and [Pending Verification Register](PENDING_VERIFICATION_REGISTER.md). The working [V2.1 proposal](ExportReady_V2_1_Multilingual_Updated.docx) retains F01-F20 and source/locale/completion criteria, adds EXT-AI-01 and preserves the ambiguous historical executive heading.

## Scope, identifiers and status rules

E0-E7 and M0-M17 retain their meanings. `REQ-*` records are requirements, not milestones; `VFY-*`, `SEC-*` and `ABUSE-TH-*` are scenario labels. Some existing tests use these labels for a bounded subset; new labels remain planned, not existing scripts. Do not duplicate E/M/D IDs or count the same acceptance criterion twice.

The historical 2026-11-22 source inspection at PR #5 merge `1ab0cf57b2e03b7b8a27020e5dd036d03a1a5f2f` confirms the synthetic PostgreSQL/Express slice, 12 `kb` tables and three-language React Explorer. Partial records below now reference those artifacts and historical package test reports. No auth, tenant/private-data, reviewed regulatory rule, RAG, external AI or training implementation exists. No application tests were run in this documentation review and no full requirement is marked VERIFIED. Pending decisions block only dependent work; reviewer assignments/acceptance and an approved denominator remain absent.

| Implementation status | Meaning and evidence threshold |
| --- | --- |
| NOT STARTED | No implementation evidence for this requirement. A written specification alone does not change this status. |
| IN PROGRESS | Referenced code/data/contract work exists, with unfinished acceptance criteria and limitations listed. |
| BLOCKED | Work cannot proceed on a documented dependency; identify the specific blocker, owner and independent work that can continue. |
| IMPLEMENTED | Reviewable implementation/content artifacts and necessary contracts/migrations exist; testing/acceptance may still be incomplete. This is not completion credit. |
| TESTED | The defined applicable tests have actual passing results against a recorded revision/environment; acceptance/reviewer verification remains pending. |
| VERIFIED | Applicable functional/security/source/locale criteria, reproducible evidence and accountable review are complete for the bounded requirement. This is not production or official regulatory approval. |

Test status is NOT RUN, PARTIAL, FAIL or PASS. Record failed/skipped cases and reasons; PASS requires all applicable normal, boundary, failure, denial and integration cases. A manual review does not stand in for an automated authorization/regression test, and software tests do not validate an unsupported legal interpretation. If a verified dependency changes, mark affected evidence stale and reopen the record until reassessed.

## Common acceptance and evidence contract

Each requirement inherits proposal section 23: written/source-backed acceptance, explicit ambiguities, real API validation/error contracts, active-user/role/factory/object/file authorization where applicable, necessary migrations/integrity/audit/history, loading/empty/error/stale/success UI, three-locale meaning/RTL/accessibility, normal/boundary tests, dependency/isolation tests and a reproducible synthetic fixture. Regulatory and RAG behavior requires original citations, source/rule/index versions and safe unknown/refusal states. All applicable [feature gates](SECURE_DEVELOPMENT_PLAYBOOK.md#mandatory-feature-security-gates) must pass; a screen or generated code is insufficient.

Every evidence package must identify requirement/criterion/test IDs, revision/environment, decisions, fixture/source/rule/guide/index/model versions, actors, actual command/protocol/results/time, failures/skips, safe locator/hash and reviewer/limits. Use protected private storage and only permitted synthetic/redacted Git references. Existing file links below establish artifacts and recorded reports, not independently accepted full gates. Expected packages on untouched records remain future deliverables.

### Existing bounded evidence, inspected 2026-11-22

- **Backend:** [migration](../backend/migrations/001_kb_foundation.sql), [read API](../backend/src/app.ts), [parameterized repository](../backend/src/repository.ts), [synthetic fixtures](../backend/src/fixtures.ts) and [14 test definitions](../backend/test/foundation.test.ts). PR #4 merge is `fbc2757938aa88d8d61bef4bf56bba778e5db574`; the [backend README](../backend/README.md) reports its original execution and 2026-11-17 rerun.
- **Frontend:** [routes](../frontend/src/app/routes.tsx), [API guards](../frontend/src/api/knowledge.ts), [locale provider/catalogs](../frontend/src/i18n/I18n.tsx) and [browser tests](../frontend/tests/explorer.spec.ts). PR #5 merge contains this work; the [frontend README](../frontend/README.md) reports 13 Chrome tests, build, audit and screenshot checks on 2026-11-17.
- **Limits:** Those historical reports are not today's results, retained independent review, real regulatory approval or complete two-factory tests. Local synthetic boundary tests do not implement tenant isolation. No new completion credit or percentage is calculated.

### Sprint 3B bounded technical evidence, updated 2027-01-02

- Revision `v2` isolated PostgreSQL draft persistence ([README](../ontology/postgres/README.md), `ontology/postgres/001_draft_quarantine.sql`, `002_identity_checks.sql`, `003_finding_dispositions.sql`, `004_harden_draft_boundary.sql`, `import_draft.py`, `test_import_draft.py`, `test_database_v2.py`, `.gitattributes`) verifies the pinned `3a.2` release/replay/2A.2/2B.2/1D manifests and persists `367` entities and `1,094` links inside no-network container `exportready-pg-draft-3b-v2`: `73` draft identities (`53` `QUARANTINED_DRAFT_MAPPING`, `20` `REFERENCE_ONLY`), `91` citations across `72` unique passages, `42` finding dispositions, `79` held boundaries, `13` open issues (`11` `QUESTION`, `2` `OVERLAP_PAIR`), `16` ISO attachments, `10` relationship envelopes, `31` sources/captures, `0` approved/executable real records, `1` admission & `1` release (`9b59a32b...`), and `0` synthetic negative-test probe rows (`D:\fyp\exportready-sprint-3b-v2`, `manifest.sha256` `dfb58bc73a900e7c9f1a2ae54c6ecae0bf87f3f61dcc6b53136312e82331dbba`).
- `004_harden_draft_boundary.sql` resolves both Sprint 3B `v1` independent-review blockers: (1) enforces single root (`release_single_root` partial unique index) + unique predecessors + `READ COMMITTED` only (`0A000` on `REPEATABLE READ`/`SERIALIZABLE`) + locked compare-and-set, verified across independent competing root/successor/identical-replay sessions; (2) adds UTF-8 payload re-hashing, duplicate-key (`22023`) and `exact_keys()` / `validate_bundle()` checks across all `17` direct SQL denials, `10` `reject_mutation()` triggers (`55000`), `LF`/`CRLF` migration ledger verification + rollback (`22012`), Unix socket `peer` auth (`nobody -> draft_importer`, `daemon -> draft_auditor`, sibling DBs denied), and `7/7` unit + `7/7` Sprint 3A compatibility checks.
- Original migrations `001`–`003`, historical `D:\fyp\exportready-sprint-3b-v1` (`manifest.json` `beba3503...`), and retained `exportready_kb` (`12` `kb` tables, `24` triggers, `logicalDumpSha256` `a17169ce...`, `0` real sources, `0` executable rules) remain unchanged. Deferred external English master labels (`englishMasterLabel`), source locators (`SourcePassage.locator`), URI resolution (`sourceUri`), and separate issuing-authority (`issuedBy` / `RegulatoryAuthority`) relationships carry forward as controlled-retrieval prerequisites; grants zero regulatory approval, runtime retrieval, serving DB import (`PV-REG-008`), or percentage credit.

### Sprint 3A bounded technical evidence, updated 2027-01-01

- Revision `3a.2` offline draft-quarantine metadata integration ([DRAFT-INTEGRATION](../ontology/DRAFT-INTEGRATION.md), `ontology/draft_graph.py`, `ontology/draft-shapes.ttl`, `ontology/queries/draft-*.rq`, `ontology/test_draft_graph.py`) reconciles Sprint 2A `2a.2` (`baa5cd90...`) and Sprint 2B `2b.2` (`bea02bdb...`) pinned manifests (explaining `catalog.json` `d0261d3b...` -> `c3807ca2...` LF, `45 -> 47` datatype properties, plus `001_kb_foundation.sql` `41a08b85...` and all `29` Sprint 2B LF files), removes duplicated release suffixes from `DocumentVersion`/`ImportAlertVersion` capture IRIs (`version:source-version:<sid>:<release>` with explicit `identityMigration`), and projects `53` mapped draft records into `urn:exportready:ontology:graph:quarantine` (`4,360` asserted triples + `1,632` `d:*` annotations in `D:\fyp\exportready-ontology-sprint-3a-v2`, `validation.json` SHA-256 `390edd5a6d3a9691e9dffd969c5a80b5d5f79639e647a2c534598fbadd9a5285`).
- Materializes eligible non-held metadata (`englishMasterLabel` `53`, `SourcePassage.locator` `54`, `permittedUse`/`sourceUri`/`issuedBy` across `18` docs / `3` authorities, `90` `TemporalValue`s, `31` findings, `13` issues, `69` `HeldFieldBoundary` wrappers, `16` ISO attachments / `12` unique `ISOClausePointer`s without ISO text, `10` reified `RelationshipAssertion`s with `materializePredicate: false`, and typed `ApplicabilityCriterion`/`Condition`/`Exception`/`EvidenceExpectation` wrappers). Keeps all `20` `REFERENCE_ONLY` records (`27` ref-only citations, `13` sources, `10+1` findings, `10` ref-only holds), `79` held payloads, substantive draft prose (`er:statementText maxCount 0`), `146` translation slots, `ReviewEvent`, `contentDigest`, `4` proposed citations, `19` audit topics, and Electromed outside normative/OWL assertions (`field-coverage.json`).
- ROBOT OWL 2 RL profile validation, HermiT reasoning (`--axiom-generators "SubClass ClassAssertion PropertyAssertion"` deriving `54/54` `MATCHED` `passageInVersion` inverses vs. `54` `MISSING_INVERSE` pre-reasoning), Jena SHACL (asserted, reasoned, and `19` targeted negative fixtures), `prohibited.rq` pre/post checks (`[]`), `13` draft SPARQL queries + `4` leak canaries (`true`), `7` draft unit tests (`0.016s`), `ontology/build.py --check`, `8/8` `test_mapping.py` compatibility checks (`0.008s`), and deterministic replay (`34/34` canonical data/report files byte-identical in `D:\fyp\exportready-ontology-sprint-3a-v2-replay`) all passed (`PASS_OFFLINE_DRAFT_ENRICHED_METADATA`). Preserved historical `3a-v1` (failed) and `3a-v1-final` (superseded) untouched; grants zero regulatory approval, PostgreSQL import, API exposure, or percentage credit.

### Sprint 2B bounded technical evidence, updated 2027-01-01

- The reviewed Sprint 2B revision `2b.2` implementation under [ontology](../ontology/README.md) (`build.py`, `validate.py`, `schema.ttl`, `schema.owl`, `shapes.ttl`, `shapes-domains.ttl`, `fixtures/*`, `queries/*`, `STATUS.md`) paired with the catalog/doc alignment (`masterStableId` & `translatorId` in `docs/regulatory-ontology/catalog.json` and `CONTRACT.md`) provides bounded synthetic semantic evidence under E1/REQ-SEMANTICS/REQ-SOURCE/REQ-ISO/REQ-GOVERNANCE/REQ-LOCALE (`PASS_SYNTHETIC_ONLY`).
- Using project-scoped D1 semantic tooling in `D:\DevData\semantic-tooling` (`Temurin JRE 21.0.13.1+2-LTS`, `Protégé Desktop 5.6.9`, `ROBOT 1.9.11`, `Apache Jena 6.4.0`), `D:\fyp\exportready-ontology-sprint-2b-2b.2-final` (`validation.json` SHA-256 `bea02bdb1bcd22e507864d50eb944aede8eeabe58b6efb42f00461cebe7d930f`) verifies `54` classes, `31` object properties, `47` datatype properties, `612` equivalent triples (`0` imports, `containsPassage` ↔ `passageInVersion`, `LegalEvidenceExpectation` ⊥ `GuidanceEvidenceExpectation`), `39` synthetic nodes (`266` assertions), OWL 2 RL profile pass, HermiT reasoning + negative controls, Protégé local open check, positive + `39` negative SHACL fixtures, `16/16` competency queries (+ reasoned `CQ-014` & `CQ-001` proposal controls), `10/10` prohibited-inference checks (+ `7` hardening canaries), `14` partition-adapter denials, graph isolation (`g:approved` & default empty), and `8/8` Sprint 2A `2a.2` compatibility tests (`test_mapping.py -v`), with `release-2a.2` and `2b.1-gate` artifacts intact.
- Does not authorize real regulatory ingestion, PostgreSQL schema changes, publication, or Transformer annotation/training, and promotes no full `REQ-*` record to `VERIFIED` or percentage credit.

### Sprint 2A bounded technical evidence, updated 2027-01-01

- The reviewed Sprint 2A conceptual ontology specification (revision `2a.2`) under [docs/regulatory-ontology](regulatory-ontology/README.md) (`README.md`, `METHODOLOGY.md`, `CONTRACT.md`, `HANDOFF.md`, `catalog.json`) provides bounded design evidence under E1/REQ-SEMANTICS/REQ-SOURCE/REQ-ISO/REQ-GOVERNANCE/REQ-LOCALE without executing OWL, reasoner, SHACL or SPARQL tooling (`reasonerShaclSparql: "NOT_RUN"`, `assertionEligibilityFromThisRelease: false`).
- External bundle `D:\fyp\exportready-ontology-sprint-2a` (`release-2a.2` and `quality-gate-2a.2.json`) remains outside Git and verifies `54` classes, `31` object properties, `45` datatype properties, `16` competency questions (`CQ-001`..`CQ-016`), `10` prohibited inferences, `73` quarantined records (`assertedInOwl: false`, `DRAFT`, `NOT_APPROVED`), `91` reified `SourceLink` references, `16` reference-only ISO attachments (`12` records), `19` IA 76-01 audit topics (`observedPageVersion: "UNKNOWN"`), `4` citation proposals, Electromed observation (`11` category rows), `79` held boundaries, `11` questions, `2` overlap pairs, `TenantBoundRecord` / `partitionExclusions`, and **8/8 passing Python contract checks** (`test_mapping.py`, `PASS_DESIGN_ONLY`).
- Aligning `masterStableId` and `translatorId` in `docs/regulatory-ontology/catalog.json`'s `datatypeProperties` is recorded as a Sprint 2B prerequisite before SHACL generation.
- On 2027-01-01 the restored local environment verified `80` backend tests and `13` Playwright Chrome tests against the synthetic PostgreSQL/Express/React slice; this preservation task edits documentation only and does not promote any full `REQ-*` record to `VERIFIED` or claim OWL/SHACL/SPARQL/Transformer/publication completion.

### Sprint 1D bounded technical evidence, updated 2026-12-14

- The [offline register implementation](../backend/REGULATORY_REQUIREMENTS_REGISTER.md) and requirements extraction methodology are technically complete under E1/REQ-SOURCE/REQ-RULES/REQ-SEMANTICS/REQ-GOVERNANCE/REQ-QA. The external release has 73 draft knowledge items, 25 obligation candidates and eight evidence requirement candidates; this is not 73 approved requirements or completion of those broader REQ records.
- All 42 findings are accounted for; all 79 held fields have individual review dispositions. Ten correction dispositions, eleven questions and two pairs remain preserved. Thirty-one source identities and 91 valid record-to-passage references pass the accepted structural review; source/capture/currency and independent regulatory/translation limits remain.
- Accepted 2026-12-13 execution: backend build and 80 backend tests PASS (17 register, 49 prior research, 14 PostgreSQL/API). Prior 13 browser tests passed on 2026-12-10 and were not rerun in Sprint 1D or this closure. The 54-file self-contained replay matched paths/sizes/SHA-256. This preservation task runs documentation/integrity checks only, no application or database operations.
- Independent artifact review and the focused addendum are accepted with limitations. Four supporting-passage proposals and the Electromed dated observation remain separate, unapplied evidence. All 73 items remain draft, non-executable and publication-disabled; no full REQ becomes VERIFIED or receives new percentage credit.
- Sprint 2 bounded draft OWL is next after scope authorization. Formal ontology/SPARQL, formal Transformer annotation methodology/data preparation and training remain NOT STARTED. See [pending verification](PENDING_VERIFICATION_REGISTER.md) and [external recovery inventory](PROJECT_STATUS.md#current-evidence-and-external-artifact-recovery).

<details>
<summary>Historical Sprint 1A-1C checkpoint as of 2026-12-12; superseded above</summary>

### Sprint 1A-1C bounded technical evidence, updated 2026-12-12

- Sprint 1A consolidation, Sprint 1B quality hardening and Sprint 1C correction tools are technically complete within the offline DRAFT-only scope. See [consolidator](../backend/RESEARCH_CONSOLIDATOR.md), [corrections](../backend/RESEARCH_CORRECTIONS.md) and [current status/evidence inventory](PROJECT_STATUS.md#current-evidence-and-external-artifact-recovery). This is progress under E1/REQ-SOURCE/REQ-RULES/REQ-GOVERNANCE/REQ-QA, not completion of those broader requirements or new E/M/D IDs.
- The corrected external release has 42 unique drafts, ten dispositions, 29 replacements and 79 held fields. Eleven questions and two QSR/QMSR pairs remain unresolved. Independent regulatory/translation approval, source rights/capture review and independent backup remain pending; no real dataset is committed or published into the KB.
- Accepted 2026-12-10 evidence: backend/frontend builds PASS; 63 backend tests PASS (32 consolidation, 17 correction, 14 PostgreSQL/API); 13 browser tests PASS; retained database preservation PASS with 12 KB tables and 24 immutability triggers. The current preservation checks match the accepted source hashes. Tests were not rerun for this documentation/preservation task.
- The external evidence manifest's incorrect self-entry is documented by `EVIDENCE_INTEGRITY_ADDENDUM_20261212.json`, which separately records the original manifest hash and verifies all 13 other payload hashes. Historical evidence is unchanged. Docker management API timeouts remain deferred independently of the passed PostgreSQL/application checks.
- Sprint 1D Regulatory Requirements Register is next on the research track after separate authorization, **NOT STARTED**. Formal OWL, formal Transformer annotations/training-dataset preparation and fine-tuning remain NOT STARTED. No full requirement is promoted to VERIFIED and no achieved percentage is calculated.

</details>

## Implementation requirement register

### REQ-SOURCE — FDA Source Library

- **Purpose/source/deliverable:** E1, early M3/F15; proposal sections 24/26 and Constitution section 5. Persist a curated official-source ledger with exact identity, source versions/sections, dates, applicability, permitted use and review status.
- **Dependencies:** E0 contracts and applicable D5 source/rights policy; public research can start independently. E2 authorization and D1-D3 precede exposed administration.
- **API/data/UI:** Authorized registry/review/read operations; PostgreSQL source/version/section relationships and permitted snapshot references/checksums. Localized admin/Explorer states preserve original titles and citations; no final SQL schema is selected.
- **Security/knowledge:** `SEC-SOURCE`, TH-12/TH-13; restrict acquisition destinations, editing and publication; separate FDA obligations, guidance and other authority categories.
- **Acceptance/tests:** `VFY-SOURCE-AUTO` checks persistence, missing dates/rights, duplicate/version integrity, unsafe acquisition targets and wrong-role edits. `VFY-SOURCE-MAN` verifies exact original sections, source currency/scope and lawful reuse. Unverified records remain ineligible.
- **Status/evidence/limits:** IN PROGRESS; PARTIAL (historical synthetic-only tests). Evidence: linked migration/API/fixtures/backend test definitions and package report above. Stable source/version/section records and reads exist; application acquisition/review/administration remain unimplemented. All four research collection/source-checking streams are owner-reported complete externally, but the new research files are not imported/ingested and no approved source publication is credited here.

### REQ-RULES — Structured FDA Rule Base

- **Purpose/source/deliverable:** E1/E4, M3/M5, F07/F15 and proposal sections 19/24/26. Target approximately 25 individually source-verified requirements within the selected scissors/forceps scope, with conditions, evidence expectations and source-linked uncertainty.
- **Dependencies:** REQ-SOURCE, REQ-SEMANTICS, REQ-GOVERNANCE and D5 device/applicability/policy review. A reviewed subset can progress without waiting for every target rule.
- **API/data/UI:** Authorized rule authoring/read contracts; stable rule IDs, immutable published versions, source links and fixed rule-set membership. Localized explanations retain original rule meaning and version identity.
- **Security/knowledge:** `SEC-RULE`; no invented threshold, expiry blocker or regulation; only applicable validated published rules decide findings. Human source review is distinct from code correctness.
- **Acceptance/tests:** `VFY-RULES-AUTO` rejects unsupported/unpublished conditions, validates dependencies and tests every decisive predicate. `VFY-RULES-MAN` reviews each requirement's authority/applicability and expected outcomes; report verified/draft/unresolved coverage and actual count.
- **Status/evidence/limits:** IN PROGRESS; PARTIAL (historical storage/denial subset). Evidence: migration/fixtures/backend `VFY-RULES-AUTO` definition and reported pass. Synthetic draft versions/source links exist; real data, approval/publication and execution are blocked. Approved FDA rules: zero; source/policy/scenario review still absent. Roughly 25 remains a research target, not training sufficiency or completion credit.

### REQ-ISO — Verified ISO Clause Pointers

- **Purpose/source/deliverable:** E1, F15 and Constitution section 5. Maintain independently verified applicable ISO 13485 edition/clause-number references and mapping explanations.
- **Dependencies:** REQ-SOURCE and D5 authorized reference access, content rights and applicability review; do not fabricate mappings when sources are unavailable.
- **API/data/UI:** Reviewed pointer/mapping operations and versioned links to rules/knowledge; display authorized references and localized explanations without reproducing restricted text.
- **Security/knowledge:** `SEC-SOURCE`/`SEC-RULE`, TH-12/TH-22; permission checks and documented reuse limits. A valid number alone is not proof of applicability or certification.
- **Acceptance/tests:** `VFY-ISO-AUTO` rejects missing/wrong-edition/unverified pointers and unauthorized publication. `VFY-ISO-MAN` independently checks authorized references, mapping rationale and rights for each included pointer.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: edition/pointer/rights/reviewer records and negative fixtures. Missing rights or applicability remains unresolved, not a generated reference.

### REQ-SEMANTICS — Applicability and Knowledge Relationships

- **Purpose/source/deliverable:** E0/E1/E4, F07/F15 and System Design structured-rule contracts. Represent product/intended use, jurisdiction, operations, applicability, exceptions, dependencies, evidence expectations and related concepts.
- **Dependencies:** D5 reviewed semantics, REQ-SOURCE and per-example classification. Representation/precedence is not settled merely by a diagram.
- **API/data/UI:** Bounded typed condition and relationship contracts, versioned source/rule/policy links and integrity constraints; Explorer explains conditions/unknowns in all locales.
- **Security/knowledge:** No arbitrary SQL/scripts; distinguish source validity/currency, legal applicability and project policy. Confirmed buyer mappings remain tenant-owned.
- **Acceptance/tests:** `VFY-SEMANTICS-AUTO` covers applicable/nonapplicable/unknown facts, exceptions, units/dates, dangling references and unsupported cycles. `VFY-SEMANTICS-MAN` approves source-grounded precedence and explanations without invented obligations.
- **Status/evidence/limits:** IN PROGRESS; PARTIAL (historical relational subset plus Sprint 2A `2a.2` design, Sprint 2B `2b.2` synthetic semantic suite, Sprint 3A `3a.2` offline draft-quarantine metadata projection, and Sprint 3B `v2` isolated PostgreSQL persistence). Evidence: migration, parameterized traversal, synthetic concepts/predicates, backend `VFY-SEMANTICS-AUTO` definition/report, Sprint 2A `2a.2` [docs/regulatory-ontology](regulatory-ontology/README.md), Sprint 2B `2b.2` [ontology](../ontology/README.md) (`54` classes, `31` object properties, `47` datatype properties, `612` triples, `PASS_SYNTHETIC_ONLY`), Sprint 3A `3a.2` ([DRAFT-INTEGRATION](../ontology/DRAFT-INTEGRATION.md): `53` mapped / `20` ref-only records, `4,360` asserted triples, `54/54` inferred passage inverses, `19` negative SHACL fixtures, `13` draft SPARQL checks, `prohibited.rq` pre/post `[]`, `D:\fyp\exportready-ontology-sprint-3a-v2`), and Sprint 3B `v2` ([isolated adapter](../ontology/postgres/README.md): `367` entities / `1,094` links in `exportready-pg-draft-3b-v2`, `001`–`004` migrations, `17` SQL denials, competing-session & trigger checks, `D:\fyp\exportready-sprint-3b-v2`). Substantive prose, held fields (`79`), ISO text (`PV-REG-004`), deferred external `englishMasterLabel`/`locator`/`sourceUri`/`issuedBy` retrieval fields, real `73`-item regulatory/rights/language review (`PV-REG-*`), serving KB ingestion (`PV-REG-008`), runtime retrieval, deployed authorization, and applicability execution remain pending; synthetic/offline/isolated checks do not establish legal inference or dataset approval.

### REQ-GUIDE — Beginner-to-Exporter Guide V1

- **Purpose/source/deliverable:** E1/E5/E6 with E7 evidence; owner-approved guide subsection and Constitution guide safeguards. Produce an independently authored, reviewed end-to-end starter manual for selected instruments and ingest approved sections.
- **Dependencies:** REQ-SOURCE/REQ-ISO where applicable, D5 source/rights/role/product review, REQ-INGEST/REQ-RETRIEVAL/REQ-COPILOT for RAG delivery and reviewed language content. Pakistan-side sources and reviewers are separate dependencies; missing papers do not block independent FDA work.
- **API/data/UI:** Versioned guide/releases/steps with prerequisites, conditional branches, action labels, source/date/reviewer/rights/uncertainty links and guide-to-chunk provenance. Reviewed English/Roman Urdu/Urdu-script explanations; no personalized progress/filing schema or interface.
- **Security/knowledge:** Preserve all eight planned research areas; distinguish binding, conditional, guidance and recommended actions. Never invent Pakistan-side legal steps or call registration/listing/ISO/Green List status FDA premarket approval.
- **Acceptance/tests:** `VFY-GUIDE-AUTO` checks release/step/source integrity, draft/held exclusion, branch-preserving chunk retrieval and citation resolution. `VFY-GUIDE-MAN` reviews eight-area coverage and equivalent beginner questions, missing-role/product clarification, unsupported claims and refusal in all three locales.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: reviewed manual, coverage/limitations and source/step/index/Q&A evidence. Incomplete sections may progress, but cannot establish completed end-to-end coverage or export readiness.

### REQ-GOVERNANCE — Source Review and Rule Versioning

- **Purpose/source/deliverable:** E1/E4/E5, M3/F15. Implement draft/review/approval/publication/supersession and historical references for sources, rules, guide content and knowledge releases.
- **Dependencies:** E0/E2, D1-D3 for APIs and D5 role/reviewer/currency/eligibility policy. Source and rule publication are distinct gates.
- **API/data/UI:** Authorized transition contracts with reviewed hash/version preconditions, atomic fixed-dependency publication, immutable published payloads and actor/history records; localized admin review/diff/stale states.
- **Security/knowledge:** `SEC-SOURCE`/`SEC-RULE`, TH-07/TH-20; ingestion is not publication authority, and source updates do not rewrite earlier assessments.
- **Acceptance/tests:** `VFY-GOVERNANCE-AUTO` tests wrong-role publication, edited-after-review content, concurrent publishes, v2 supersession and old-history mutation. `VFY-GOVERNANCE-MAN` reviews actual peer/source/rights evidence and hold behavior.
- **Status/evidence/limits:** IN PROGRESS; PARTIAL (historical append-only/denial subset). Evidence: migration and backend governance test definitions/report. Fixed source/ontology/draft-rule versions and review-event storage reject mutation; human auth/roles, real source review, approval/publication/supersession and assessment history workflows remain absent. F18 stays deferred.

### REQ-INGEST — Local Parsing and Section-Aware Chunks

- **Purpose/source/deliverable:** E5/F11/F15 and System Design ingestion pipeline. Parse/clean approved source and guide documents locally into reviewed chunks with exact original provenance.
- **Dependencies:** REQ-SOURCE/REQ-GOVERNANCE, D6 parser/chunker benchmark/selection and E2 authorization for exposed operations; rights before processing. Private evidence OCR remains separate.
- **API/data/UI:** Bounded ingestion job/failure contracts, source/item/guide/step/section/chunk hashes and tool versions, protected temporary artifacts; localized processing/review/error states.
- **Security/knowledge:** `SEC-RETRIEVAL`, TH-08/TH-11/TH-13; untrusted text cannot give instructions or publish; no unscanned/restricted content bypasses its processing gate.
- **Acceptance/tests:** `VFY-INGEST-AUTO` covers supported/corrupt/empty/oversized content, tables/negation/section/exception boundaries, no partial success and unauthorized jobs. `VFY-INGEST-MAN` checks extraction quality, exact locators and guide branch preservation.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: permitted corpus, transformation/chunk manifest and failure/provenance fixtures. Broad OCR is not silently added to this increment.

### REQ-RETRIEVAL — Local Embeddings and Semantic Retrieval

- **Purpose/source/deliverable:** E5/F11 and D6. Evaluate embeddings and implement a consistent, versioned approved retrieval index with source/citation traceability.
- **Dependencies:** REQ-INGEST/REQ-GOVERNANCE, representative reviewed multilingual questions and D6 selected local model/store/thresholds. PostgreSQL is core; pgvector is only a candidate.
- **API/data/UI:** Authorized search/index-build/activation contracts, corpus/model/config/version manifests and compatible query/document embeddings; localized results/no-support/unavailable states.
- **Security/knowledge:** `SEC-RETRIEVAL`, TH-12/TH-14/TH-16/TH-21; server eligibility filters, private query/cache isolation, poisoning checks and no external embeddings fallback.
- **Acceptance/tests:** `VFY-RETRIEVAL-AUTO` measures reviewed relevance and tests incompatible vectors, failed rebuilds, source holds, unapproved/private chunks and cache/ID attacks. `VFY-RETRIEVAL-MAN` checks relevance/locators in all three languages against thresholds agreed before evaluation.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: D6 comparison, index/corpus manifests, retrieval metrics and access-denial results. Rank is not regulatory authority or approval of a rule.

### REQ-COPILOT — Local Cited Copilot V1

- **Purpose/source/deliverable:** E6, early M15/F11; local LLM answers over approved knowledge with exact citations, beginner clarification and abstention.
- **Dependencies:** REQ-RETRIEVAL, E2 access controls, D7 approved model/runtime/hardware/thresholds and language/domain reviewers. M13/M14 are not prerequisites; Ollama is preferred for evaluation, not selected.
- **API/data/UI:** Authorized bounded query/conversation and answer/refusal contracts, minimal private answer/citation logs pinned to selected source/guide/chunk/index/model configuration; three-language sidebar/citation/unavailable states and Urdu RTL.
- **Security/knowledge:** `SEC-COPILOT`, TH-11/TH-14/TH-15/TH-16/TH-22; no external LLM API, prohibited egress, model writes/publication/assessment changes/CAPA closure or automatic approval declaration.
- **Acceptance/tests:** `VFY-COPILOT-AUTO` covers citations, unsupported/conflicting/stale support, injection, cross-factory history, timeouts and cloud fallback attempts. `VFY-COPILOT-MAN` verifies per-claim support, language/meaning, beginner clarification/refusal and measured D7 resource/quality targets.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: labelled questions/answers, source/model/index versions, egress/resource/quality results and human review. No zero-hallucination claim; extractive replacement requires owner approval.

### REQ-AUTH — Authentication and Factory Isolation

- **Purpose/source/deliverable:** E2, M0/M1, F01/F16; secure synthetic-account login/logout, basic roles, active account/membership and backend tenant/object/file authorization.
- **Dependencies:** E0, D1-D3 explicit choices and permissions/identity/error contracts; recovery/invitations remain separate pending flows.
- **API/data/UI:** Session/provisioning/denial operations, hashed credentials and owned membership/session/audit relationships with cross-factory integrity; localized login/logout/errors and private language preference.
- **Security/knowledge:** `SEC-AUTH`, TH-01 through TH-04, TH-17; adaptive hashing, protected sessions, revocation, applicable CSRF/origin and abuse controls. UI factory selection cannot grant authority.
- **Acceptance/tests:** `VFY-AUTH-AUTO` uses two factories and low/high/revoked/disabled accounts for reads/writes/files/relationships, fixation/logout/expiry and throttling. `VFY-AUTH-MAN` reviews chosen policy/configuration, privacy notices and safe errors.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: decision/configuration/contracts, denial/database assertions and audit evidence. This subset does not complete all F01 account lifecycle or authorize private/public deployment.

### REQ-LOCALE — Three-Language UI and Guidance

- **Purpose/source/deliverable:** E2-E7, proposal 21A LOC-001 through LOC-007; reviewed English, Pakistani Roman Urdu and Urdu-script RTL across implemented experiences, with persisted user preference.
- **Dependencies:** Reviewed message/error/finding keys, authenticated preference contract, language reviewers and D6-D7 for RAG. Source changes require affected translation review.
- **API/data/UI:** Authorized locale preference, versioned reviewed catalog/translation associations, proper mixed-direction identifiers/citations, keyboard/accessibility and all loading/empty/error/stale/success states.
- **Security/knowledge:** No external confidential translation, unchanged stored facts/outcomes/IDs/numerical conditions and original citations; unverified translations do not become authoritative guidance.
- **Acceptance/tests:** `VFY-LOCALE-AUTO` checks coverage/preference persistence, same stored outcomes and source/version identity across locales. `VFY-LOCALE-MAN` reviews natural language, negation/units, RTL/fonts/clipping/keyboard and explicit unsupported-language refusal.
- **Status/evidence/limits:** IN PROGRESS; PARTIAL (historical Explorer browser report). Evidence: frontend catalogs/provider/routes/tests and README report. English, Pakistani Roman Urdu and Urdu RTL UI with browser-local preference exist. Authenticated preference, independent language/accessibility review, policy/AI/PDF/guidance coverage and same-assessment tests remain pending; no reviewed regulatory translation is credited.

### REQ-PROFILE — Factory Profile

- **Purpose/source/deliverable:** E2/M1/F02; first sign-in/view/edit slice starts with legal name/location, then reviewed fields needed by scoped assessments, including creation/validation/persistence.
- **Dependencies:** REQ-AUTH, D1-D3 and approved profile/ownership contracts; add source-dated external status only under reviewed policy.
- **API/data/UI:** Factory-owned create/read/update and audit operations, validation/atomicity and necessary migrations; localized form, reload, stale/conflict and error states.
- **Security/knowledge:** `SEC-PROFILE`, TH-01/TH-02/TH-05/TH-20; deny role/field/factory escalation and avoid invented regulatory status.
- **Acceptance/tests:** `VFY-PROFILE-AUTO` covers persist/reload, invalid inputs, partial-write failure, cross-factory edits and change history. `VFY-PROFILE-MAN` reviews all-locale forms and source/date treatment of any external status.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: profile API/migration/fixture/audit results. Full provider management and external status workflows remain later scope.

### REQ-EVIDENCE — Evidence Vault V1

- **Purpose/source/deliverable:** E3/M2/F03; private upload/list/download, metadata, immutable revisions, review status and validity/expiry indicators.
- **Dependencies:** REQ-AUTH/REQ-PROFILE and D4 storage/scanner/lifecycle approval; reviewed rule/evidence associations when introduced.
- **API/data/UI:** Authorized exact-revision operations, private bytes/checksums/provenance/grade/dates/reviewer/order/rule links, scan and failure states; localized vault/review/download/validity UI.
- **Security/knowledge:** `SEC-EVIDENCE`, TH-08/TH-09/TH-10/TH-19; quarantine/fail-closed scanning, bounded parsing, protected temporary artifacts and no cross-factory associations.
- **Acceptance/tests:** `VFY-EVIDENCE-AUTO` tests upload/replacement/checksums, type/size/traversal, scanner outage/races and download denials. `VFY-EVIDENCE-MAN` reviews absent/expired/weak/superseded/no-expiry cases, source associations and lifecycle limits.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: synthetic revision/files/scan/access/lifecycle evidence. Scan/grade does not establish authenticity; advanced OCR/batch/provider expansion remains later.

### REQ-ORDER — Order Intake V1

- **Purpose/source/deliverable:** E3/M4/F05-F06; persist selected instruments, intended use, quantities/units, target date and structured buyer conditions with human-confirmed mappings.
- **Dependencies:** Authorized profile/product/order contracts for basic saved orders and commercial inputs. Add authorized evidence links and reviewed published rule references when introducing those integrations; D5 governs their semantics. Neither rule publication nor M12 buyer NLP blocks a preliminary order/draft; only confirmed mappings may feed assessment.
- **API/data/UI:** Factory-owned order/items/conditions/revision/confirmation/audit operations and cross-factory constraints; localized create/list/edit/confirm/review/error/stale states.
- **Security/knowledge:** `SEC-ORDER`, TH-01/TH-02/TH-05/TH-20; unconfirmed/rejected/ambiguous buyer mappings cannot become decisive inputs.
- **Acceptance/tests:** `VFY-ORDER-AUTO` covers reload/revisions, invalid quantity/date, cross-factory links, concurrency and rejected/unconfirmed mappings. `VFY-ORDER-MAN` reviews scoped product and negated/unmatched buyer cases.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: order/revision/confirmation contracts and integration fixtures. A stored deadline does not implement full M9 time feasibility or shipping/ERP functions.

### REQ-FINDINGS — Deterministic Findings and History

- **Purpose/source/deliverable:** E4/M5/F07; apply published applicable rules to confirmed facts/evidence and save MET/GAP/BLOCKER plus UNKNOWN/NOT ASSESSED, reasons and exact citations/versions.
- **Dependencies:** REQ-RULES/REQ-SEMANTICS/REQ-GOVERNANCE/REQ-ORDER/REQ-EVIDENCE, D5 expected-result/policy review and active authorization.
- **API/data/UI:** Authorized assess/reassess/read contracts, normalized snapshot/hash and pinned order/evidence/rule/set/source/policy/evaluation-time references; localized explanations and distinct nonapplicability reason.
- **Security/knowledge:** `SEC-ENGINE`, TH-07/TH-20/TH-22; no LLM/similarity decision input, blanket expiry blocker or automatic full export readiness from partial coverage.
- **Acceptance/tests:** `VFY-FINDINGS-AUTO` replays identical inputs/versions and varies validity/provenance/confirmation/scope independently, checking failures, isolation and immutable old outcomes after updates. `VFY-FINDINGS-MAN` approves source-linked expectations and separately reviews missed/false blockers and uncovered conditions.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: reviewed rule/scenario matrix, saved hashes/history and regression results. Synthetic engine correctness does not validate unsupported law; full timelines/audits/planning remain later.

### REQ-VIEWS — Findings Dashboard and Rule Explorer

- **Purpose/source/deliverable:** E4, partial M6/M17, F10/F15; display actual persisted findings/evidence counts and applicable rule/source/version details with preliminary coverage visible.
- **Dependencies:** REQ-FINDINGS and published REQ-SOURCE/REQ-RULES, authorization and locale contracts.
- **API/data/UI:** Scoped saved-result aggregates/read/drill-down operations, no hidden rule rerun; current and explicitly historical views, empty/stale/error states and all locales/RTL.
- **Security/knowledge:** TH-01/TH-06/TH-22; safe rendering, exact source drill-down and no percentage hiding severe blockers or conveying official approval.
- **Acceptance/tests:** `VFY-VIEWS-AUTO` reconciles counts/links to saved records, denies other-factory data and preserves old result display after rule changes. `VFY-VIEWS-MAN` reviews scope/unknown warnings, citations and mixed-direction accessibility.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: backend/view fixtures and review evidence. Advanced analytics/alerts, PDFs and full M17 are not completed by these views.

### REQ-INTEGRATION — Backend, PostgreSQL and API Integration

- **Purpose/source/deliverable:** E0/E2-E7 and README core stack; integrate real React/Express/PostgreSQL and selected local processing through maintained contracts/migrations and reproducible synthetic setup.
- **Dependencies:** D1-D4 and applicable D5-D7, owned relational/version contracts and per-feature gates. No runtime/package/ORM/hosting choice is inferred here.
- **API/data/UI:** End-to-end requests/errors, reviewed schema/integrity/migrations/seed/recovery contracts and protected files/index/model adapters; UI handles dependency failure and actual persisted reloads.
- **Security/knowledge:** TH-05/TH-17/TH-18/TH-19/TH-20/TH-24; least-privilege services, secrets/config separation, versioned data and transactional/compensating recovery.
- **Acceptance/tests:** `VFY-INTEGRATION-AUTO` exercises clean setup, migrations, rollback/forward-repair fixture, seeded two-factory workflow, dependency outage/retry and cross-store partial failure. `VFY-INTEGRATION-MAN` reproduces the documented demo and reviews environment/recovery limits.
- **Status/evidence/limits:** IN PROGRESS; PARTIAL (historical bounded integration). Evidence: both package manifests/READMEs, migration, repository/API and real API browser test definitions/reports. Synthetic UI → Express → PostgreSQL reads and reproducible setup exist; auth/tenant, private files, full recovery and local processing integration remain absent. No fresh runtime/restore verification occurred here.

### REQ-QA — Functional and Security Verification Capability

- **Purpose/source/deliverable:** E0/E7, F16 and proposal sections 9/23/25; provide maintainable automated regression/authorization/integration checks plus reproducible manual source/locale review and evidence reporting.
- **Dependencies:** D1 selected test tooling, reviewed acceptance/fixture definitions, per-feature implementations and named reviewers; CI configuration only when a real pipeline is introduced.
- **API/data/UI:** Synthetic two-factory test setup, dependency stubs/failure fixtures and safe test-result records; test UI error/RTL states and API/data/file boundaries, without installing a stack for a documentation-only pass.
- **Security/knowledge:** All applicable `SEC-*` gates and TH-01 through TH-30; scoped secret/dependency review, egress, injection, upload, history, recovery, privileged access, agreement, training, laboratory evidence and commercial-document tests. Domain/citation/language review remains necessary alongside automation.
- **Acceptance/tests:** `VFY-QA-AUTO` demonstrates repeatable checks and deliberate failing fixtures that catch the intended regressions; `VFY-QA-MAN` audits complete actual results/skips, coverage limits and evidence provenance. Do not re-award another requirement's test result as this capability's sole acceptance.
- **Status/evidence/limits:** IN PROGRESS; PARTIAL. Evidence: accepted 2026-12-10 backend/frontend builds and 63 backend/13 browser passing tests, including the 32 consolidation and 17 correction cases described above; earlier 14/13 package reports remain historical. No application tests were rerun for closure. Broader two-factory, auth/upload/RAG/training/provider/restore tests and independent review remain missing. This bounded pass closes no full feature gate; documentation checks are not application tests.

## Supervisor-feedback additions awaiting implementation

The following unique descriptive requirement IDs supplement existing scope, not E/M/F replacements. CONFIRMED identifies owner-reported 2026-11-22 requirements; proposed contracts and exact permissions/provider/legal/model choices remain PENDING. Their delivery/weight treatment requires D8 review rather than silently changing the original 18-group denominator. Shared evidence can support distinct criteria but cannot earn duplicate credit.

### REQ-ADMIN — Scoped Administration and Sensitive Access

- **Description/source:** CONFIRMED requirement, E2/F01/F16 with D5 knowledge separation; ADMIN-ACCESS. Distinguish platform administration, factory owners/staff and authorized sensitive-record access without blanket tenant visibility.
- **Dependencies:** REQ-AUTH, reviewed D2/D3/D5 capability/grant/audit contracts; exact admin/support permissions pending.
- **API/data/UI:** Proposed server-owned roles/grants, purpose/authorizer/factory/object/action/expiry/revocation and protected read/export/grant audit; authorized multilingual administration views only. Final schema/routes are pending.
- **Acceptance/tests:** `VFY-ADMIN-AUTO/MAN`, SEC-ADMIN, ABUSE-TH-25: deny Factory A-to-B, unspecified platform sensitive access, staff escalation, forged/stale/revoked grants and audit abuse; permitted scoped operations are attributable. Review operations/DB access separately.
- **Implementation/test/evidence:** NOT STARTED; NOT RUN; NONE. Needed: approved matrix, API/database/audit/negative results and privacy/security review. Local binding is not this control.

### REQ-POLICY — Terms, Privacy, FAQ and Registration Agreement

- **Description/source:** CONFIRMED, E2/F01/F16; POLICY-ACCEPTANCE. Provide reviewed three-language pages, unchecked agreement and preserved terms/privacy versions plus server acceptance timestamp; disclose admin access, isolation/confidentiality, external AI and incident responsibilities.
- **Dependencies:** Reviewed actual data practices/legal/privacy wording, publication/update/reacceptance and onboarding contracts; applicable REQ-AUTH/REQ-ADMIN design. Public registration remains gated.
- **API/data/UI:** Proposed immutable policy version/master/hash records and append-only user/locale/acceptance events bound to successful registration. Privacy acknowledgement versus consent and separate external-AI permission require review; no final migrations.
- **Acceptance/tests:** `VFY-POLICY-AUTO/MAN`, SEC-POLICY, ABUSE-TH-27: missing/false/forged/stale versions, client time, replay/partial failure, preserved old acceptance, policy updates and locale consistency. Policies match implemented behavior; appropriate review determines legal consequences/duties without invented guarantees or penalties.
- **Implementation/test/evidence:** NOT STARTED; NOT RUN; NONE. Needed: reviewed page/version/disclosure manifest, acceptance/UI/database tests and legal/privacy review. Agreement is not tenant authorization or blanket sharing consent.

### REQ-EXTERNAL-AI — Separate Restricted General Assistant

- **Description/source:** CONFIRMED separate extension EXT-AI-01; PENDING-GENERAL-AI record. E0 planning now; implementation/delivery checkpoint and D8 weight pending. This is not F11, E6 local RAG or a fallback.
- **Dependencies:** Provider/privacy/security assessment and authorized build; auth/permission/input/key/egress/retention contracts, relevant policy/admin review and independent SEC-EXTERNAL-AI gate.
- **API/data/UI:** Proposed backend-only provider adapter/key, fixed destination, explicit nonconfidential question/locale/purpose permission, quotas/timeouts, safe AI-labelled output and scoped minimized history if approved. No factory-data, file, local-RAG or business-write connector.
- **Acceptance/tests:** `VFY-EXTERNAL-AI-AUTO/MAN`, SEC-EXTERNAL-AI, ABUSE-TH-26: denied/sensitive/ambiguous input produces zero provider calls; injection/canary/key exposure, cross-tenant history, unsafe output, outage/retry/abuse and disablement. Provider retention/training/region terms and limitations are reviewed; no confidential-data exception or leak-free promise.
- **Implementation/test/evidence:** NOT STARTED; NOT RUN; NONE. Needed: approved provider/data-flow/permission assessment and actual synthetic network/security results. No SDK/provider/model selected or API request implemented.

### REQ-LABELS — Reviewed Ontology-linked Regulatory Annotations

- **Description/source:** CONFIRMED Phase 1, E1 research; ONTOLOGY-TRAINING and KB design. Formalize ontology using Protégé/OWL as a design approach and prepare reviewed labels. Distinct acceptance here is annotation/release quality, not duplicate credit for REQ-SEMANTICS' relational traversal.
- **Dependencies:** Exact original source captures/rights and D5 human review, annotation schema/adjudication and ontology-to-PostgreSQL mapping; editor/profile/query runtime pending. All four streams are collected; correction, duplicate/overlap reconciliation and review gate unified finalization, not independent subset work.
- **API/data/UI:** Proposed source/version/section/span/hash and concept/predicate/schema-labelled items, annotator/reviewer/status/disagreement, immutable dataset/split manifests and private curator views if separately authorized. SPARQL is a potential semantic query, not automatic raw-text annotation.
- **Acceptance/tests:** `VFY-LABELS-AUTO/MAN`, SEC-TRAINING, ABUSE-TH-28: source/span/type/rights round trips, independent review/adjudication, changed-label rejection, forbidden private text and split duplicate/revision/translation leakage. Reports/prelabels cannot publish rules; unknown coverage remains visible.
- **Implementation/test/evidence:** NOT STARTED; NOT RUN for formal ontology/Transformer annotation. Sprint 1D requirements extraction methodology and the 73-item external candidate register are technically complete, Sprint 2A `2a.2` provides candidate traceability ([docs/regulatory-ontology](regulatory-ontology/README.md)), Sprint 2B `2b.2` ([ontology](../ontology/README.md)) validates the synthetic OWL 2 RL/SHACL/SPARQL vocabulary (`PASS_SYNTHETIC_ONLY`), Sprint 3A `3a.2` ([DRAFT-INTEGRATION](../ontology/DRAFT-INTEGRATION.md)) builds the offline enriched draft-quarantine metadata graph (`PASS_OFFLINE_DRAFT_ENRICHED_METADATA`), and Sprint 3B `v2` ([isolated adapter](../ontology/postgres/README.md)) validates isolated PostgreSQL draft persistence (`PASS_ISOLATED_DRAFT_METADATA`). They are neither accepted training labels nor regulatory approval. Needed: selective held-field/overlap/source review, a distinct formal annotation methodology, permitted reviewed subset, serving PostgreSQL mapping/rights/coverage, deferred retrieval projections, and release/split evidence; see [pending tasks](PENDING_VERIFICATION_REGISTER.md).

### REQ-TRANSFORMER — Evaluation and Fine-tuning Research

- **Description/source:** CONFIRMED Phase 2 direction after Phase 1 labels; ONTOLOGY-TRAINING. Exact task/model/scope and delivery/weight placement pending; not a replacement/prerequisite for every E5/E6 activity.
- **Dependencies:** Sufficient accepted REQ-LABELS subset, training rights, approved source-separated protocol/baseline/thresholds/model/license/hardware and relevant D5-D7 choices. No final unified dataset is claimed while required topic review is missing.
- **API/data/UI:** Proposed versioned local training/evaluation runs with dataset/split/model/tokenizer/configuration/seed/resource lineage, bounded candidate outputs and human review. No external training upload or automatic production/model-to-rule route.
- **Acceptance/tests:** `VFY-TRANSFORMER-AUTO/MAN`, SEC-TRAINING, ABUSE-TH-28: reproduce baseline/fine-tuning on held-out splits, report task-appropriate precision/recall/F1 and negation/exception/unknown/generalization/per-locale errors, rights/private canaries and denied automatic publication. Thresholds precede evaluation; predictions remain drafts.
- **Implementation/test/evidence:** NOT STARTED; NOT RUN; NONE. Needed: approved protocol, permitted reviewed dataset, model/run manifests and actual results/resource/error analysis. No model selection, trained artifact, performance or legal validation exists.

### REQ-LAB — Laboratory and Material Evidence

- **Description/source:** CONFIRMED Decision A; LAB-MATERIAL-EVIDENCE and working V2.1 F02-F05/F07/F10/F13-F16/F19-F20. Refines existing REQ-PROFILE/EVIDENCE/ORDER/FINDINGS/VIEWS acceptance rather than creating a duplicate lab module or automatically earning separate weight.
- **Dependencies:** REQ-AUTH/REQ-ADMIN, D3/D4 private files and same-factory product/SKU/heat/lot/batch/order allocation; D5 reviewed source/specification/grade/criteria/units/policy before material evaluation. Manual confirmed metadata may precede OCR.
- **API/data/UI:** Planned protected original revisions, issuer/report/sample identity and issue/test dates, supplier/grade/method/specification, parameters/values/units/criterion sources, review/verification history and requirement/order links. Separate self-declaration/upload/metadata-reviewed/independently confirmed issuer-authenticity where possible/inconclusive/documented rejection; expose conflicts, completeness and scope independently of conformity. No final schema or routes selected.
- **Acceptance/tests:** `VFY-LAB-AUTO/MAN`, SEC-LAB, ABUSE-TH-29: wrong-batch genuine report, conflicting heat/sample, OCR/numeric/unit errors, missing criteria/grade, no expiry, forged review and cross-tenant link/file attempts; prior evidence/assessment versions unchanged. Upload cannot auto-MET or prove authenticity; unsupported material evaluation remains unknown. Current SIMTEL/DRAP/PCT-HS/actor/amendment applicability review required; no invented thresholds, frequency or certificate issuance.
- **Implementation/test/evidence:** NOT STARTED (NOT IMPLEMENTED); NOT RUN; NONE for lab workflows. Needed: reviewed metadata/link/issuer-verification and source-specific criteria contracts, original/revision fixtures, two-factory/API/UI/history results and domain review. Proposal edits are requirement evidence only. Delivery/D8 decomposition pending without changing confirmed scope.

### REQ-DOCS — Smart Export Documentation Workspace

- **Description/source:** CONFIRMED Decision B; EXPORT-DOCUMENT-WORKSPACE, F05/F13/F14/F16 and sections 16/17A/19-26. First Proforma Invoice, Commercial Invoice, Packing List; later Shipping Instructions, Product Specification Sheet, Cover Sheet/Document Index, Broker/Freight Handover Sheet and Readiness Summary/Supporting Checklist. Refines order/integration acceptance plus M6/M16 scope; no duplicate feature or automatic extra completion credit.
- **Dependencies:** REQ-AUTH, saved authorized factory/product/order/buyer/consignee/packing inputs; template/output-language, arithmetic/rounding/unit/currency, sign-off/stale-draft and renderer/storage contracts. Supporting private files require REQ-EVIDENCE; source-backed readiness uses REQ-FINDINGS and applicable reviewed rules. Preliminary commercial drafts do not depend on completed Mock Audit, ISO/Green List or regulatory clearance.
- **API/data/UI:** Planned reusable confirmed values, controlled edits/provenance, completeness/mismatch issues, preview, human version sign-off, immutable template/input/document/PDF snapshots, approval events and protected package/supporting references; later source changes flag stale drafts. No package or final schema selected. Separate exporter-prepared, external-issued and filing-preparation categories.
- **Acceptance/tests:** `VFY-DOCS-AUTO/MAN`, SEC-DOCS/SEC-REPORT, ABUSE-TH-30: normal first-three generation, missing weights/logistics, wrong totals/currency/units/cartons, order/invoice/packing mismatches, concurrent edits/stale or unauthorized sign-off, template injection, two-factory/revoked downloads and unchanged old PDFs after source edits. Never invent values/codes, issue official documents or imply clearance. Preserve all locales for UI/guidance/advisory PDFs; commercial language is explicit and cannot silently change contractual fields.
- **Implementation/test/evidence:** NOT STARTED (NOT IMPLEMENTED); NOT RUN; NONE. Needed: reviewed template/data/numerical/language/sign-off contracts, exact source/snapshot/PDF/package assertions and actual functional/security/render results. Later five types retain separate acceptance; D8 delivery/weights remain pending, not a reduction of E0-E7 targets.

## Parallel academic workstream

### DOC-CHAPTERS — University Chapters 1-6

- **Source/deliverable:** E0/E7 and D8; obtain the university product-based template and map/draft/review Chapters 1-6 against the actual scope, design and results. Preserve reproducible demo, poster and rehearsal evidence under E7.
- **Dependencies:** Supervisor template/rubric, approved chapter allocation/reviewers and truthful implementation/test records. Drafting can proceed alongside engineering without inventing university headings or results.
- **Acceptance/tests:** `VFY-CHAPTERS-MAN` checks exact template coverage, citations, diagrams, requirement/test traceability, implemented-versus-planned claims, limitations and owner/supervisor review. Software API/database needs are not applicable to the document itself; use permitted synthetic/redacted evidence.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: six chapter drafts/final reviews, template/rubric, demo/poster/rehearsal records and revision references. Existing engineering plans are documentation inputs, not proof that these chapters are finished. Academic progress is reported separately and earns no software-implementation weight below.

## Proposed coverage measure

This is the original unapproved D8 proposal, not the university rubric: the following 18 groups total 100 planning units, not achieved percentages. Partial implementation/historical tests now exist, but full acceptance/reviewer evidence and an approved denominator do not. REQ-ADMIN/POLICY/EXTERNAL-AI/LABELS/TRANSFORMER/LAB/DOCS are unweighted pending review; refine existing atomic criteria/weights or explicitly extend/rebalance the baseline without duplicate credit. LAB/DOCS already overlap existing evidence/order/history criteria: map each accepted atomic result once. Do not ignore confirmed requirements or insert them into E6 automatically. No achieved percentage is calculated.

| Requirement | Proposed weight |
| --- | ---: |
| REQ-SOURCE | 5 |
| REQ-RULES | 8 |
| REQ-ISO | 2 |
| REQ-SEMANTICS | 3 |
| REQ-GUIDE | 6 |
| REQ-GOVERNANCE | 6 |
| REQ-INGEST | 5 |
| REQ-RETRIEVAL | 6 |
| REQ-COPILOT | 10 |
| REQ-AUTH | 10 |
| REQ-LOCALE | 4 |
| REQ-PROFILE | 3 |
| REQ-EVIDENCE | 7 |
| REQ-ORDER | 5 |
| REQ-FINDINGS | 8 |
| REQ-VIEWS | 4 |
| REQ-INTEGRATION | 4 |
| REQ-QA | 4 |
| **Total proposed weight** | **100** |

The proposed allocation gives larger groups to authentication/isolation and local Copilot (10 each), rule/engine behavior (8 each) and private evidence (7), reflecting their breadth and consequence of failure. Source/guide/governance/ingestion/retrieval/order work receives 5-6 each; bounded locale/view/integration/verification capabilities receive 4, semantics/profile 3 and clause pointers 2. These are planning judgments, not measured effort or a ranking of legal importance. Before approval, the team/supervisor must review the actual acceptance scope and effort estimates, justify or replace the allocation, and prefer the university's rubric where it specifies a method. Low weight never relaxes a security/source gate.

After D8 approval, a conservative internal measure is `100 * sum(weight_i * verified_i) / sum(weight_i)`, where `verified_i` is one only when the record is VERIFIED with current test/source/security/locale/reviewer evidence, otherwise zero. IN PROGRESS/IMPLEMENTED/TESTED are progress signals, not accepted completion credit. Decompose oversized groups into stable atomic acceptance criteria and agree any subweights before claiming finer-grained progress; do not tune the denominator to reach 30%.

Keep a frozen baseline revision, rubric/weight rationale and reviewer authorization. Report numerator, denominator, verification dates, passed/failed/skipped criteria and scope limitations with any calculation. Source/rule/guide counts, screens, generated code and document volume do not earn automatic credit. Source reviews and corpus content contribute only through the bounded implemented requirement they support, not as duplicate standalone feature counts. Academic chapters and these foundation documents remain outside the software denominator.

Cross-cutting evidence may support several requirements, but it must demonstrate each distinct acceptance claim; no duplicate requirement row or E/M mapping earns additional weight. REQ-INTEGRATION covers reproducible cross-module setup/recovery, while REQ-QA covers verification capability; neither is credited merely because another feature has a test log. Unresolved tenant isolation, unvalidated decisive rules, prohibited external egress or broken citation integrity blocks acceptance of affected groups even if a UI works. A weighted result never authorizes private/public deployment or claims official FDA/ISO status.

## Execution and review use

Follow the Implementation Plan's current priorities while preserving its original seven-week targets. Sprint 1A-1D offline research tools, Sprint 2A (`2a.2`) conceptual design, Sprint 2B (`2b.2`) synthetic semantic validation (`PASS_SYNTHETIC_ONLY`), Sprint 3A (`3a.2`) offline enriched draft-quarantine metadata projection (`PASS_OFFLINE_DRAFT_ENRICHED_METADATA`), and **Sprint 3B (`v2`) isolated PostgreSQL draft persistence (`PASS_ISOLATED_DRAFT_METADATA`)** are complete within their bounded offline/synthetic/quarantine/isolated scopes; controlled runtime retrieval (including deferred external English master labels, source locators, URI resolution, and separate issuing-authority relationships) and serving PostgreSQL KB integration require D5 regulatory/source-rights/3-locale approval, reviewed importer/signing contracts (`PV-REG-008`), and D2/D3 auth/tenant isolation, retaining all open review and backup gates. Close auth/tenant/admin and onboarding/policy design before the secure profile build; plan external AI independently. Formal annotation methodology and reviewed labels must precede Transformer training. Regulatory KB ingestion into `exportready_kb` requires a separately authorized reviewed-subset task. E3-E7 and academic work retain their dependencies; no date reset, full requirement completion or achieved percentage follows from these research labels.

The full M0-M17 scope is retained: advanced OCR, buyer NLP, time verdicts/fix optimization, ISO/Green List workflows, Mock FDA Audit, CAPA, document generation/gating, batch/steel traceability, advanced reports and advanced local Copilot. M4/M6/M7/M16 dependencies now permit early saved orders/commercial drafts and incremental laboratory traceability; later readiness gates retain actual source prerequisites. Guide/training/general-AI content does not complete these features. F18 remains deferred. Separate EXT-AI-01 scope is confirmed; provider, activation and delivery/weight placement remain pending, never a hidden F11 substitution.

At each task end update only records supported by evidence: status/test result, real artifact locator, revision and reviewer, failures/limits, changed dependencies and next action. Keep remaining D1-D8 gates open; the owner-authorized V2.1 audit corrected three current references while preserving the ambiguous executive heading for clarification. Do not mark gates complete from this register's existence, and do not fabricate achieved 30% implementation.
