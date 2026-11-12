# ExportReady Milestone Traceability

Prepared 2026-11-12 for owner/supervisor review. This register decomposes the [Implementation Plan](IMPLEMENTATION_PLAN.md) into testable first-milestone requirements; it neither changes that plan nor approves D1-D8. Read the [Constitution](ENGINEERING_CONSTITUTION.md), [System Design](SYSTEM_DESIGN.md), [Decision Log](DECISION_LOG.md), [Threat Model](THREAT_MODEL.md) and [Secure Development Playbook](SECURE_DEVELOPMENT_PLAYBOOK.md). The [proposal](ExportReady_V2_1_Multilingual_Updated.docx) supplies feature specifications, especially sections 13-14, source policy in 19/24/26, localization in 21A and completion criteria in 23.

## Scope, identifiers and status rules

E0-E7 are the existing evaluation checkpoints; M0-M17 remain the original full-project backlog. `REQ-*` identifiers below are requirement records, not new milestones. `VFY-*` names are planned automated/manual scenario identifiers; no test files or runnable commands are claimed. Existing `SEC-*` playbook gates and `ABUSE-TH-*` threats are references to planned security checks. Do not create conflicting E/M/D IDs or count the same requirement again under its original M milestone.

The inspected repository contains documentation without application source, migrations, manifests or a test suite. All 18 implementation records therefore begin NOT STARTED, with test status NOT RUN and evidence NONE. Pending decisions are dependencies, not proof of work or proof that all independent research is blocked. No implementation percentage is asserted. Owner/reviewer assignments are not recorded; assign named implementation, domain, security and language reviewers before closing the relevant requirement.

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

Every evidence package must identify the requirement/acceptance-criterion and test IDs, implementation revision, environment/tool/model versions, decisions, fixture/source/rule/guide/index versions, authorized actors/factories, actual command or manual protocol, expected/actual results, timestamp, failures/skips, safe artifact locator/checksum, reviewer and limits. Use protected storage for private evidence and put only permitted synthetic/redacted references in Git. Evidence location is currently NONE for every record below; replace it with a real locator when evidence exists. Expected package contents below are deliverable descriptions, not existing files or folders.

## Implementation requirement register

### REQ-SOURCE — FDA Source Library

- **Purpose/source/deliverable:** E1, early M3/F15; proposal sections 24/26 and Constitution section 5. Persist a curated official-source ledger with exact identity, source versions/sections, dates, applicability, permitted use and review status.
- **Dependencies:** E0 contracts and applicable D5 source/rights policy; public research can start independently. E2 authorization and D1-D3 precede exposed administration.
- **API/data/UI:** Authorized registry/review/read operations; PostgreSQL source/version/section relationships and permitted snapshot references/checksums. Localized admin/Explorer states preserve original titles and citations; no final SQL schema is selected.
- **Security/knowledge:** `SEC-SOURCE`, TH-12/TH-13; restrict acquisition destinations, editing and publication; separate FDA obligations, guidance and other authority categories.
- **Acceptance/tests:** `VFY-SOURCE-AUTO` checks persistence, missing dates/rights, duplicate/version integrity, unsafe acquisition targets and wrong-role edits. `VFY-SOURCE-MAN` verifies exact original sections, source currency/scope and lawful reuse. Unverified records remain ineligible.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: source/snapshot manifest, rights/review records and test results. A library proves neither legal completeness nor verified factory compliance.

### REQ-RULES — Structured FDA Rule Base

- **Purpose/source/deliverable:** E1/E4, M3/M5, F07/F15 and proposal sections 19/24/26. Target approximately 25 individually source-verified requirements within the selected scissors/forceps scope, with conditions, evidence expectations and source-linked uncertainty.
- **Dependencies:** REQ-SOURCE, REQ-SEMANTICS, REQ-GOVERNANCE and D5 device/applicability/policy review. A reviewed subset can progress without waiting for every target rule.
- **API/data/UI:** Authorized rule authoring/read contracts; stable rule IDs, immutable published versions, source links and fixed rule-set membership. Localized explanations retain original rule meaning and version identity.
- **Security/knowledge:** `SEC-RULE`; no invented threshold, expiry blocker or regulation; only applicable validated published rules decide findings. Human source review is distinct from code correctness.
- **Acceptance/tests:** `VFY-RULES-AUTO` rejects unsupported/unpublished conditions, validates dependencies and tests every decisive predicate. `VFY-RULES-MAN` reviews each requirement's authority/applicability and expected outcomes; report verified/draft/unresolved coverage and actual count.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: per-rule reviewed source/policy/fixture matrix. Roughly 25 is a research target, not an official coverage denominator or substitute for complete applicability review.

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
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: reviewed semantic contracts and boundary fixtures. Semantic similarity never establishes applicability.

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
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: transitions/permissions, version manifests and review/audit/test records. F18 automatic change intelligence remains deferred.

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
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: catalog coverage, reviewed translations and locale UI/Q&A fixtures. Optional original-document translation and later PDF behavior stay in their own gates.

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
- **Dependencies:** Authorized profile/evidence, reviewed published rule references, E3 contracts and relevant D5 semantics. Manual confirmation avoids waiting for M12 buyer NLP.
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
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: actual manifests/commands, contract/migration/fixture versions and run records. Framework names and schema diagrams are not evidence a database/backend exists.

### REQ-QA — Functional and Security Verification Capability

- **Purpose/source/deliverable:** E0/E7, F16 and proposal sections 9/23/25; provide maintainable automated regression/authorization/integration checks plus reproducible manual source/locale review and evidence reporting.
- **Dependencies:** D1 selected test tooling, reviewed acceptance/fixture definitions, per-feature implementations and named reviewers; CI configuration only when a real pipeline is introduced.
- **API/data/UI:** Synthetic two-factory test setup, dependency stubs/failure fixtures and safe test-result records; test UI error/RTL states and API/data/file boundaries, without installing a stack for a documentation-only pass.
- **Security/knowledge:** All applicable `SEC-*` gates and TH-01 through TH-24; scoped secret/dependency review, egress, injection, upload, history and recovery tests. Domain/citation/language review remains necessary alongside automation.
- **Acceptance/tests:** `VFY-QA-AUTO` demonstrates repeatable checks and deliberate failing fixtures that catch the intended regressions; `VFY-QA-MAN` audits complete actual results/skips, coverage limits and evidence provenance. Do not re-award another requirement's test result as this capability's sole acceptance.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: runnable test definitions/configuration, fixtures, actual commands/results and reviewer records. This document's whitespace/link checks are not application/security testing or deployment assurance.

## Parallel academic workstream

### DOC-CHAPTERS — University Chapters 1-6

- **Source/deliverable:** E0/E7 and D8; obtain the university product-based template and map/draft/review Chapters 1-6 against the actual scope, design and results. Preserve reproducible demo, poster and rehearsal evidence under E7.
- **Dependencies:** Supervisor template/rubric, approved chapter allocation/reviewers and truthful implementation/test records. Drafting can proceed alongside engineering without inventing university headings or results.
- **Acceptance/tests:** `VFY-CHAPTERS-MAN` checks exact template coverage, citations, diagrams, requirement/test traceability, implemented-versus-planned claims, limitations and owner/supervisor review. Software API/database needs are not applicable to the document itself; use permitted synthetic/redacted evidence.
- **Status/evidence/limits:** NOT STARTED; NOT RUN; NONE. Expected package: six chapter drafts/final reviews, template/rubric, demo/poster/rehearsal records and revision references. Existing engineering plans are documentation inputs, not proof that these chapters are finished. Academic progress is reported separately and earns no software-implementation weight below.

## Proposed coverage measure

This is a proposal for D8 owner/supervisor approval, not the university's accepted rubric. The following 18 bounded implementation groups total 100 proposed weight units; they are not achieved percentages. No achieved completion percentage is calculated because implementation/test/acceptance evidence is absent and the denominator is not approved.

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

Follow the existing seven-week schedule: E0/E1 contracts/source/guide research first, E2 foundation, E3 evidence/orders, E4 published-rule findings/views, E5 reviewed ingestion/retrieval, E6 local multilingual answers, and E7 integration/evidence/academic preparation. Workstreams run in parallel according to actual dependencies; Knowledge Base Sprint 01 can start permitted source/rights/applicability and conceptual contract work while first-build decisions remain open. Do not implement exposed admin services without their E2/D1-D3 controls.

The full M0-M17 backlog remains unchanged. Advanced OCR, buyer NLP, time verdicts/fix planner, ISO/Green List workflow assistants, Mock FDA Audit, CAPA, document generation/gating, batch/steel traceability, advanced reports and advanced Copilot retain later acceptance. Guide content does not complete those workflows. F18 remains deferred; the external General AI Assistant/Groq proposal is excluded pending supervisor approval and has no requirement weight or implementation task here.

At each task end update only records supported by evidence: status/test result, real artifact locator, revision and reviewer, failures/limits, changed dependencies and next action. Keep D1-D8 and the proposal version discrepancy open until actual authority closes them. Do not mark gates complete from this register's existence, and do not fabricate achieved 30% implementation.
