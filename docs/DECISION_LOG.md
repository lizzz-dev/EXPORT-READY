# ExportReady Decision Log

Prepared 2026-11-12; updated 2026-11-22 for owner-reported supervisor feedback. Read the [Constitution](ENGINEERING_CONSTITUTION.md), [Implementation Plan](IMPLEMENTATION_PLAN.md), [System Design](SYSTEM_DESIGN.md) and [proposal](ExportReady_V2_1_Multilingual_Updated.docx). Earlier owner instructions named Ollama/Groq candidates; neither is a selected provider/model. New confirmations below cite the owner's latest instruction, not inferred supervisor minutes or Git approvals.

## Record rules

Approved means an expressly documented product/engineering commitment; it does not mean implemented, legally validated or production-approved. Proposed means an option awaiting selection. Pending means a decision or prerequisite remains unresolved. Rejected requires an explicit rejection record; none is recovered here. Deferred preserves an express exclusion from the committed build. D1-D8 retain the Implementation Plan's identifiers; the original Pending baseline now has the limited backend/frontend D1 approvals recorded below. Descriptive register keys do not replace F/E/M milestones or create new D decisions.

For the 2026-11-22 additions, **CONFIRMED** means the requirement/direction reported by the owner; **PROPOSED** identifies its recommended implementation; **PENDING** identifies unresolved choices/reviews. These labels do not certify law or completed controls. Preserve prior states and dates when recording a changed scope outcome.

For every change retain the prior outcome, source, rationale, owner/reviewer, known date, affected contracts, alternatives, dependencies, risks and closure evidence. Do not mark an entry Approved because a prototype uses the option. Record an approval's exact scope and authorizing evidence before dependent work; if evidence is absent, leave the entry unresolved. Owners named as roles below are proposed responsibilities, not assignments to specific people.

## Documented commitments and scope

### BASE-STACK

- **Topic/status:** Core technology baseline; Approved.
- **Decision/rationale:** React, Node.js/Express, PostgreSQL and Python services for approved AI features provide the documented baseline. The later scoped D1 approvals below select backend/frontend language/tooling; they do not select remaining AI/hosting choices or a new ORM.
- **Authority/alternatives:** README Technology Stack; Constitution section 2; proposal section 10. No approved competing core stack is recorded.
- **Affected/dependencies/risks:** E0-E7, all component contracts; D1-D3 and feature gates remain open. Candidate libraries must not be smuggled into this approval.
- **Owner/reviewer/date/closure:** Project owner and implementation reviewer, identities/date not recorded. Baseline recovered; concrete tooling closes only through D1 evidence, not this entry.

### SCOPE-ADVISORY

- **Topic/status:** Responsibility and initial products; Approved.
- **Decision/rationale:** Advisory readiness/order support for Sialkot manufacturers targeting the U.S.; initially reusable, non-sterile, manually operated general surgical scissors/forceps. No FDA approval, ISO certification, official audit, automatic filing, authenticity or shipment-release guarantee.
- **Authority/alternatives:** Constitution section 1; proposal sections 5-6/18; current owner task. Broader jurisdictions, higher-risk portfolios and ERP expansion are outside scope.
- **Affected/dependencies/risks:** All UI, findings, Guide V1 and reports; each example needs intended-use/classification and source review. The boundary is not a legal applicability determination.
- **Owner/reviewer/date/closure:** Owner plus suitable regulatory/quality reviewer, unassigned; approval date not recorded. Preserve boundary; require a separately authorized change for expansion and validated per-product mappings for use.

### LOCALE-CONTRACT

- **Topic/status:** Three-language experience; Approved.
- **Decision/rationale:** Simple English, natural Pakistani Roman Urdu and Urdu-script RTL, reviewed catalogs and preserved facts/citations/outcomes. Optional document translation is separate.
- **Authority/alternatives:** Proposal section 21A LOC-001 through LOC-007; Constitution section 10. English-only delivery is not an automatically approved substitute.
- **Affected/dependencies/risks:** E2/E5/E6/E7, Guide V1 and later reports; terminology reviewers, fonts and D6-D7 evaluations. Meaning shifts and unsupported answers require refusal/review.
- **Owner/reviewer/date/closure:** Owner and knowledgeable Pakistani language/domain reviewers, unassigned; decision date not recorded. Close each implementation claim with per-locale tests and human review evidence.

### ENGINE-RAG-SEPARATION

- **Topic/status:** Decision authority; Approved.
- **Decision/rationale:** Deterministic assessment consumes published rules and confirmed facts. Copilot explains supported knowledge and cannot publish rules, alter findings or close CAPA. Similarity and generated text are not proof.
- **Authority/alternatives:** F07/F11/F15/F17; Constitution sections 5-8; System Design knowledge contracts. AI-decided regulatory outcomes are not an approved alternative.
- **Affected/dependencies/risks:** E1/E4-E6, saved snapshots and service permissions; D5 semantics and D6-D7 choices. Shared storage must not imply shared write privileges.
- **Owner/reviewer/date/closure:** Owner, backend and knowledge reviewers, unassigned; date not recorded. Require permission-denial tests, deterministic replay and unchanged historical results after AI/source changes.

### RULE-PROVENANCE

- **Topic/status:** Source-verified/versioned regulatory knowledge; Approved.
- **Decision/rationale:** Exact source/version/section, applicability, rights, reviewer and immutable published history precede decisive regulatory use. Authority categories stay distinct. Approximately 25 FDA requirements is a target, not complete coverage.
- **Authority/alternatives:** F15; proposal sections 19/24/26; Constitution section 5; E1. Unreviewed extraction and generated legal rules are excluded.
- **Affected/dependencies/risks:** Registry, rule sets, Guide V1, chunks, findings and reports; D5 review/currency policies. Current validity and legal applicability are separate checks.
- **Owner/reviewer/date/closure:** Knowledge curator, peer reviewer and owner, unassigned; date not recorded. Closure is rule-by-rule source/review/publication and expected-result evidence; no rule is validated by this register.

### ISO-POINTERS

- **Topic/status:** Standards references and rights; Approved.
- **Decision/rationale:** Independently verified ISO 13485 edition/clause pointers and mapping explanations; no unauthorized protected-text reproduction. Research summaries retain rights, limitations and authority labels.
- **Authority/alternatives:** Constitution section 5; proposal sections 24/26; E1. Embedding protected standard text or accepting model-suggested mappings is not approved.
- **Affected/dependencies/risks:** Knowledge/guide collections, Explorer and future ISO roadmap; authorized editions, publisher permissions and D5 review. A valid clause number alone does not prove applicability.
- **Owner/reviewer/date/closure:** Knowledge/rights reviewer and owner, unassigned; date not recorded. Retain rights and independent pointer verification before publication; unavailable rights keep affected content pending.

### LOCAL-COPILOT

- **Topic/status:** Privacy-preserving verified Copilot; Approved requirements, implementation choices pending.
- **Decision/rationale:** Local approved-source retrieval, supported answers, exact citations and abstention; no external LLM API and no confidential factory data/documents to external AI/translation services. E6 targets a benchmark-gated local LLM.
- **Authority/alternatives:** Constitution section 8; E5-E6/D6-D7; current owner task. Proposal F11 permits extractive/template approaches, but a replacement of the newer E6 target needs owner approval.
- **Affected/dependencies/risks:** Ingestion, embeddings, query/citation checks, logs and inference; local hardware, source permissions and D6-D7. Local endpoints alone do not prove absence of cloud routing.
- **Owner/reviewer/date/closure:** Owner, local-AI and security reviewers, unassigned; decision date not recorded. Require benchmark, egress, citation, refusal, injection and locale evidence; no runtime is selected here.

### CANDIDATE-OLLAMA

- **Topic/status:** Preferred local inference candidate; Proposed.
- **Decision/rationale:** Evaluate local Ollama through an inference adapter; preference is a benchmark starting point, not selection of a model/runtime/version.
- **Authority/alternatives:** The earlier owner instruction recorded 2026-11-12 names the preferred candidate; System Design lists Ollama as an option. Other local runtimes and an extractive benchmark remain alternatives; this is not a new model selection.
- **Affected/dependencies/risks:** E6/D7 and local process/network configuration; hardware, license, memory/latency, multilingual quality and local-only behavior. Cloud-capable configuration/endpoint exposure can violate policy.
- **Owner/reviewer/date/closure:** Owner with AI/security reviewers, unassigned; preference recorded 2026-11-12, selection date unknown. Close D7 with measured alternatives, pinned artifacts, local-only/egress tests and explicit approval.

### GUIDE-V1

- **Topic/status:** Beginner-to-Exporter Guide V1; Approved requirement.
- **Decision/rationale:** Independently authored, reviewed, versioned beginner manual and local RAG content for the selected Pakistan-to-U.S. scope; role/product applicability and conditional pathways replace any invented universal sequence.
- **Authority/alternatives:** Owner-approved guide instruction; Implementation Plan guide subsection/E1/E5-E7; Constitution guide safeguards. Personalized progress/roadmap UI and automatic filing are not this milestone.
- **Affected/dependencies/risks:** Guide steps, source/rule/ISO references, chunks, all locales and beginner tests; current Pakistan-side/FDA sources, D5-D7 and reviewers. No approval/export-ready declaration follows from reading the guide.
- **Owner/reviewer/date/closure:** Owner, knowledge/domain and language reviewers, unassigned; approval date not recorded. Need eight-area coverage review, per-step rights/source/applicability records and actual cited Q&A/clarification/refusal evidence.

### EVALUATION-SEVEN-WEEKS

- **Topic/status:** Academic first milestone; Approved target.
- **Decision/rationale:** E0-E7 real extensible application work plus Chapters 1-6 documentation in parallel. Schedule and roughly 25 rules are targets; completed requirements/passed tests must substantiate progress.
- **Authority/alternatives:** Implementation Plan, owner milestone instruction and README. No alternative denominator or official achieved percentage is approved.
- **Affected/dependencies/risks:** All first-milestone work and M0-M17 continuation; D8 rubric, staffing, hardware and source/reviewer capacity. Security/citation/source integrity cannot be silently dropped to meet dates.
- **Owner/reviewer/date/closure:** Owner/supervisor, identities/date not recorded. Confirm rubric/baseline and review actual acceptance evidence; this documentation does not establish 30% implementation.

### DEFERRED-F18

- **Topic/status:** Automated regulatory-change intelligence; Deferred.
- **Decision/rationale:** Keep reviewed manual source updates in F15; no automatic monitoring/diff-impact feature in the committed build.
- **Authority/alternatives:** Proposal F18 register; Constitution section 1 and final note. Automation may be considered only through a new scope decision.
- **Affected/dependencies/risks:** Source currency, rule review and future backlog; manual ownership/cadence must still be decided under D5. Deferral is not permission to ignore stale sources.
- **Owner/reviewer/date/closure:** Owner, date/individual reviewer not recorded. Remains deferred unless explicit scope authorization is recorded; verify manual review/eligibility handling in the meantime.

### PENDING-GENERAL-AI

- **Topic/status:** Separate external General AI Assistant; scope **CONFIRMED**, provider/data-flow/activation **PENDING**. Retain this historical register key so existing references continue to resolve.
- **Prior state:** Pending supervisor consultation in the 2026-11-12 register; Groq was a candidate only. That scope exclusion is superseded by the owner's 2026-11-22 report of supervisor approval. Actual supervisor meeting date/identity/minutes were not supplied.
- **Decision/rationale:** Plan a separate backend-controlled provider integration for restricted nonconfidential questions, now identified in the proposal as **EXT-AI-01**. It is not F11, E6 local RAG, a regulatory authority or a cloud fallback. F11 remains the internal source-grounded route for supported FDA/DRAP guidance, without becoming an official authority. No provider, SDK, model, key-management product or runtime connection is selected/implemented.
- **Authority/alternatives:** Earlier owner supervisor-feedback instruction, external-assistant section A, received 2026-11-22, Asia/Karachi; reaffirmed by Decision C of the final V2.1 alignment task. Compare providers only after assessing retention/training use, deletion, regions/subprocessors, security/incident terms, licensing, availability and cost/quotas; no comparison result is claimed. Groq has no special approval.
- **Proposed design:** Separate server orchestration and credentials; explicit authorized input/permission checks, allowlisted outbound destination, timeouts/limits, minimized logs, safe output and visible AI limitations. No access to Evidence Vault, tenant database records, local Copilot context/index or rule/assessment write tools. Denied/sensitive input causes no outbound request; no automatic transmission of factory documents.
- **Affected/dependencies/risks:** D2/D3 authentication/authorization and privacy controls before a protected service; policy/legal and provider review, prompt-injection/leakage/egress/abuse tests and separate implementation authorization. Confidential factory data remains prohibited even if a registration checkbox was accepted. Imperfect detection/provider behavior remain residual risks, not guaranteed prevention.
- **Owner/reviewer/date/closure:** Owner-reported supervisor scope confirmation recorded 2026-11-22; implementation/security/privacy reviewers unassigned. Delivery placement and D8 denominator impact are pending, not silently added to E6's DoD. Approve a concrete provider/data contract and passing feature-gate evidence before activation.

### ADMIN-ACCESS

- **Topic/status:** Platform administration and authorized factory-information access **CONFIRMED**; exact permission matrix **PENDING** (D2/D3/D5).
- **Authority/prior basis:** Owner's 2026-11-22 section B; F01/F15/F16 already require roles, backend isolation and privilege history. This clarifies access, not unrestricted administrator visibility.
- **Proposed design/alternatives:** Separate platform-account/knowledge administration from factory ownership, delegated staff operations and explicit sensitive-record grants. Prefer deny-by-default scoped access, with purpose, authorizer, permitted factory/objects/actions, expiry/revocation and audit; exact grant/support/escalation workflow is not selected. Blanket tenant access is not approved.
- **Dependencies/closure:** Review the capability matrix, operations/DB boundary and protected audit reads; prove owner/staff/platform distinctions, denied cross-tenant reads/writes/exports, scoped grant revocation and attributable access events. No accounts, tenant isolation or privileged support controls are implemented by this entry.

### POLICY-ACCEPTANCE

- **Topic/status:** Terms & Conditions, Privacy Policy, FAQ, registration agreement and terms/privacy version plus acceptance timestamp **CONFIRMED**; wording/legal effect, publication and reacceptance policy **PENDING**.
- **Authority/prior basis:** Owner's 2026-11-22 section C; proposal F01/F16/sections 11/22 and Constitution section 11. FAQ and explicit versioned acceptance add detail without replacing existing privacy duties.
- **Proposed design:** Reviewed versioned policy content in all locales, unchecked agreement control, backend validation against the offered terms/privacy versions and server-recorded timestamp with user/locale/content identity. Append acceptance events; retain original accepted versions. Privacy acknowledgement/consent wording and separate external-AI permissions need review; registration acceptance grants neither tenant access nor blanket data-sharing permission.
- **Dependencies/risks/closure:** Accurately disclose administrative access, confidentiality/isolation, external processing, retention/deletion and incident responsibilities. Legal consequences/notification duties depend on applicable law and reviewed wording; no penalties, deadlines, waivers or absolute confidentiality promise are invented. Approve policy/data contracts and test missing/forged/stale acceptance, failed/replayed registration, policy updates and multilingual consistency. Pages/acceptance are unimplemented; public onboarding remains gated by D2/D3 and applicable review.

### ONTOLOGY-TRAINING

- **Topic/status:** Phase 1 ontology formalization plus human-reviewed labelled regulatory data, followed by Phase 2 suitable Transformer evaluation/fine-tuning **CONFIRMED**; implementation choices and schedule **PENDING**.
- **Authority/prior basis:** Owner's 2026-11-22 section D and final follow-up; existing E1 ontology/provenance remains. The follow-up supersedes the fourth-report-pending status: all four streams completed collection/Gemini-assisted source-checking, with 42 structured draft findings (10 Import Alert, 9 Device Classification, 8 QMSR/ISO, 15 Registration/Pakistan Export). Reports and JSON/CSV findings are available externally, not imported or inspected here. At that 2026-11-22 review, no consolidated dataset, formal ontology, training annotations/fine-tuning or approved automated rules existed. Gemini's research use selects no application AI provider.
- **Execution update (2027-01-02):** Sprint 1A-1D offline consolidation/correction and requirements extraction, Sprint 2A (`2a.2`) conceptual ontology design, Sprint 2B (`2b.2`) synthetic semantic implementation ([ontology](../ontology/README.md), `PASS_SYNTHETIC_ONLY` in `D:\fyp\exportready-ontology-sprint-2b-2b.2-final`), Sprint 3A (`3a.2`) offline enriched draft-quarantine metadata projection ([DRAFT-INTEGRATION](../ontology/DRAFT-INTEGRATION.md), `PASS_OFFLINE_DRAFT_ENRICHED_METADATA` in `D:\fyp\exportready-ontology-sprint-3a-v2`), and **Sprint 3B (`v2`) isolated PostgreSQL draft persistence ([isolated adapter](../ontology/postgres/README.md), `PASS_ISOLATED_DRAFT_METADATA` in `D:\fyp\exportready-sprint-3b-v2`, preserving historical `v1`)** are technically complete within offline/synthetic/quarantine/isolated limits. Sprint 3B `v2` adds forward migration `004_harden_draft_boundary.sql`, `.gitattributes` LF scoping, and Unix socket `peer` authentication (`nobody -> draft_importer`, `daemon -> draft_auditor`, sibling DBs denied) in no-network container `exportready-pg-draft-3b-v2`: enforces `READ COMMITTED` (`0A000` on `REPEATABLE READ` and `SERIALIZABLE`), `release_single_root` partial unique index + unique predecessors, `exact_keys()` / `validate_bundle()` allowlists (`17` direct SQL denials), and `10` append-only triggers (`55000`), persisting `367` entities (`73` records [`53` mapped / `20` ref-only], `42` findings, `79` holds, `13` issues, `16` ISO attachments, `10` relationship envelopes, `31` sources/captures, `72` passages) and `1,094` links (`91` citations) with `0` approved/executable rows, `0` negative-test probe rows, and unchanged `exportready_kb`. Deferred external English master labels (`englishMasterLabel`), source locators (`SourcePassage.locator`), URI resolution (`sourceUri`), and separate issuing-authority relationships (`issuedBy`/`RegulatoryAuthority`) carry forward as controlled-retrieval prerequisites. All `73` real draft records remain unapproved; runtime retrieval, serving PostgreSQL KB ingestion (`PV-REG-008`), formal Transformer annotation methodology/corpus/training (`PV-ML-001`..`008`), D5 regulatory/source-rights/3-locale publication review, deployed authorization (`D2`/`D3`), and independent external backups remain pending. Use immutable external releases with versioned addenda; see [current status](PROJECT_STATUS.md) and [pending verification](PENDING_VERIFICATION_REGISTER.md).
- **Design approach/status:** Document Protégé/OWL for ontology design and local SPARQL 1.1 as a bounded query check; project-scoped D1 tooling (`Temurin OpenJDK 21.0.13.1+2-LTS JRE`, `Protégé Desktop 5.6.9`, `ROBOT 1.9.11`, `Apache Jena 6.4.0` under `D:\DevData\semantic-tooling`) is approved and verified for local synthetic Sprint 2B validation. Production RDF/SPARQL serving, PostgreSQL sync/importer contracts, and any broader D1 stack choices remain **PENDING** (not authorizing graph-database migration or runtime queries over unapproved data). PostgreSQL remains the application source/version ledger.
- **Proposed learning boundary:** Version source-linked span/entity/relation/applicability labels, rights/training permission, independent review/adjudication and dataset releases. Evaluate a task-specific baseline and fine-tuned Transformer on frozen leakage-resistant splits, per-language/domain errors and resources. Exact tasks/models/thresholds need approval; model outputs remain review candidates, never published rules or engine decisions. Private records/chat logs are not training inputs.
- **Dependencies/closure:** D5 review/rights/semantics, D6 representation/retrieval and D7 local model/resource evaluation where relevant; agree training-task-specific protocol before dependent coding. Reconcile duplicates, known corrections and cross-stream overlaps before a unified release. Phase 2 requires sufficient human-reviewed training labels; structured research drafts alone do not satisfy it. Independent auth/onboarding and source review can proceed. This direction does not make fine-tuning a new prerequisite for E6 local RAG or establish a trained-model result.

### PROPOSAL-VERSION

- **Topic/status:** Working V2.1 baseline **CONFIRMED** by the current owner task; ambiguous historical heading remains **PENDING**.
- **Authority/date:** Owner's “Final V2.1 Proposal and Engineering Documentation Alignment” instruction, reviewed 2026-11-22, expressly requires actual DOCX edits and correction of proven stale current-version references while preserving ambiguous history. This supersedes the earlier no-proposal-edit boundary for this task only.
- **Unchanged 2.1 locations:** [ExportReady_V2_1_Multilingual_Updated.docx](ExportReady_V2_1_Multilingual_Updated.docx), cover “Version 2.1”, front-matter DOCUMENT GOVERNANCE and running header `word/header1.xml` already identify V2.1.
- **Correction 1:** First table under “Document control & reading guide”, Version row: “2.0 — new consolidated scope and functional specification” becomes working 2.1 with the current alignment noted.
- **Correction 2:** Section “3. Research and engineering gap”: the original “Version 2.0 preserves this central contribution” is updated to “Version 2.1 retains this contribution” within the aligned paragraph.
- **Correction 3:** DOCX core title property `docProps/core.xml` / `dc:title`: “ExportReady V2.0 — Proposal and Detailed Functional Specification” becomes V2.1. This was a stale file-title reference in addition to the visible text.
- **Retained ambiguity:** Unnumbered front-matter heading “Executive decisions carried into Version 2.0” remains exactly unchanged. Its historical intent is not proven; owner/supervisor clarification is still needed. No original F01-F20 identity or historical reference was renumbered by the version correction.
- **Closure/limits:** The three current-version corrections are made; this record does not assert legal validation, resolve the historical heading or imply feature implementation. DOCX formatting/package and render checks are reported separately from regulatory/expert review.

### LAB-MATERIAL-EVIDENCE

- **Topic/status:** Laboratory/material quality evidence **CONFIRMED**; implementation and source-specific criteria **PENDING**.
- **Authority/date:** Current owner task, Decision A, 2026-11-22; aligned proposal sections 1-12, F02-F05/F07/F10/F13-F16/F19-F20 and sections 19-26. No duplicate laboratory-testing feature is created.
- **Requirement:** Secure original reports and versioned issuer/report/sample/dates/product/SKU/batch/heat/lot/supplier/grade/method/specification/measurement/unit/criterion-source records, reviewer/verification history and requirement/order links. Distinguish self-declaration, upload, metadata review, independently confirmed issuer/authenticity where possible, inconclusive and documented rejection; completeness, authenticity and conformity are separate.
- **Boundary:** No physical testing, original certificate issuance, fabricated expiry/frequency, universal chromium percentage or ASTM threshold. A material verdict needs established applicable criteria, units, grade and reviewed evaluation policy. SIMTEL/DRAP steps remain conditional on current official jurisdiction/actor/product/PCT-HS sources and amendments; a dated source is not a complete current-law review.
- **Dependencies/closure:** D2-D4 protected records/files, D5 applicability/criteria/rights and reviewed F19 cross-record links; current-source and issuer-verification workflows, human-confirmed extraction and wrong-batch/uncertain/cross-tenant/history tests. All new capability remains unimplemented; reviewer identities and exact verification method are pending.

### EXPORT-DOCUMENT-WORKSPACE

- **Topic/status:** Smart Export Documentation Workspace within F05/F13/F14 **CONFIRMED**; templates, contracts and numerical/output policies **PENDING**.
- **Authority/date:** Current owner task, Decision B, 2026-11-22; proposal F13/F14 and sections 8/12/16/17A/19-26. Existing gatekeeper/report features are expanded, not duplicated or renumbered.
- **Requirement:** Reuse authorized saved factory/order/buyer/consignee/product/packing/shipping/batch data. Prioritize Proforma Invoice, Commercial Invoice and Packing List; later Shipping Instructions, Product Specification Sheet, Export Document Cover Sheet/Document Index, Broker/Freight Forwarder Handover Information Sheet and Export Readiness Summary/Supporting Document Checklist.
- **Lifecycle/boundary:** Validate completeness, arithmetic/units/rounding and cross-document agreement; human preview/edit/sign-off, immutable versions/input snapshots/approval history/PDFs and supporting-reference packages. Flag stale drafts after source edits. Never invent missing facts. Separate exporter-prepared drafts, externally issued originals and filing worksheets; no official filing/certificates or guaranteed release. Initial drafts do not depend on completed audit, ISO/Green List workflows or full regulatory clearance.
- **Dependencies/closure:** Auth/tenant and saved product/order contracts first; approve numerical/rounding, templates/output language, sign-off/staleness, renderer/storage and package authorization contracts before their code. Add source-backed readiness checks only after relevant rules/criteria approval. Delivery and D8 weighting need review without dropping E0-E7 targets; no new software, renderer/provider selection or tested feature is claimed.

## Existing D1-D8 gates

The original full-scope D1-D8 gates remain open; the scoped backend and frontend D1 approvals recorded below have explicit owner authority. D2-D8 recommendations remain Proposed inside Pending decisions. The original plan contains no approval dates/named reviewers; do not infer full-scope approval from these increments.

### D1

- **Topic/status:** Implementation/tooling baseline; Approved for the bounded KB backend sprint on 2026-11-15 and shared frontend/Knowledge Explorer on 2026-11-17; remaining full-product scope Pending.
- **Prior state:** Pending in the original Implementation Plan; one React client, a modular Express backend and PostgreSQL were proposed, with TypeScript recommended and concrete tooling unapproved. The later scoped backend/frontend approvals do not close the whole product gate.
- **Decision/rationale:** Owner approved TypeScript, installed Node 24/npm 11, Express, pg without an ORM, plain SQL migrations and Node's built-in test runner. Use a small `backend` module and loopback PostgreSQL development service; exact tested packages/runtime and image digest are recorded in manifests and [backend instructions](../backend/README.md). Frontend/AI/hosting choices are not selected by this approval.
- **Authority/alternatives:** Owner's First Coding Sprint instruction and explicit reply, "Approve this TypeScript baseline (Recommended)", to that sprint's scoped D1 question. Plain JavaScript and waiting for all D1-D3 decisions were the presented alternatives; the owner selected TypeScript.
- **Frontend approval, 2026-11-17:** Sprint 02 explicitly authorizes React/TypeScript. Owner replied "Approve this minimal setup (Recommended)" to Vite + React Router, plain CSS tokens, typed in-repository translation dictionaries and Playwright browser tests, with palette B and a same-origin local proxy to the unchanged backend. Comparing alternatives was offered. The frontend uses a separate npm manifest and local browser language preference; no UI component/i18n library, SSR, authentication, hosting, AI or backend security relaxation is selected.
- **Semantic tooling approval, 2027-01-01:** Sprint 2B authorizes project-scoped semantic tooling isolated under `D:\DevData\semantic-tooling`: Eclipse Temurin OpenJDK `21.0.13.1+2-LTS` JRE (single shared JVM), Protégé Desktop `5.6.9` (OWL API `4.5.29`, HermiT `1.4.3.456`, ELK `0.6.0`), ROBOT `1.9.11`, and Apache Jena `6.4.0` (`riot`, `shacl`, `sparql`) for offline schema/synthetic validation (`ontology/README.md`). Global `JAVA_HOME`/`PATH`, PostgreSQL schema, application servers, and Transformer/local-AI/hosting dependencies remain unselected.
- **Affected/dependencies/risks:** E0/E1 backend subset and the read-only frontend library/shared shell. The tasks expressly permit local-only, synthetic-only development until authentication/authorization exists; they do not approve D2 sessions, D3 tenant schema/RLS, real data, public access or regulatory publication. No accounts, tenant records, uploads, assessment engine or Copilot are introduced; presentation does not complete E2/E4 workflows.
- **Owner/reviewer/date/closure:** Explicit project owner approvals on 2026-11-15 and 2026-11-17, Asia/Karachi; no external reviewer identity inferred. Scoped packages have pinned manifests and passing build/integration/browser checks. Broader D1/profile requirements, D2-D8, independent language/accessibility review, human approval workflow and all private/public security gates remain open.

### D2

- **Topic/status:** Sessions/provisioning; Pending.
- **Decision/rationale:** Recommend server-managed protected-cookie sessions with active membership checks and controlled synthetic accounts; recovery/invitations remain undesigned.
- **Authority/alternatives:** Plan D2; token designs are not approved alternatives merely because mentioned in specifications.
- **Affected/dependencies/risks:** E2/auth, reviewed onboarding/registration acceptance and all protected requests; fixation, revocation, CSRF, stale membership and unauthorized platform/staff privilege. Exact admin/provisioning permissions remain pending under ADMIN-ACCESS/POLICY-ACCEPTANCE.
- **Owner/reviewer/date/closure:** Owner/backend/security reviewer, unassigned; date unknown. Select storage/expiry/rotation/revocation, cookie/CSRF and password/provisioning controls with denial tests.

### D3

- **Topic/status:** Tenant data isolation; Pending.
- **Decision/rationale:** Recommend shared-schema ownership, backend query scoping and cross-factory constraints. PostgreSQL RLS is additional defense to evaluate, not selected.
- **Authority/alternatives:** Plan D3; concrete alternative isolation models not evaluated in repository evidence.
- **Affected/dependencies/risks:** E2-E7, files/relationships/helpers and scoped sensitive-record administration; unscoped queries and cross-factory joins can bypass UI checks. Review platform versus factory permissions and privileged access/audit before enabling them.
- **Owner/reviewer/date/closure:** Owner/backend/data/security reviewers, unassigned; date unknown. Approve identity/ownership model and two-factory denial/constraint tests before dependent code.

### D4

- **Topic/status:** Private storage/scanning/lifecycle; Pending.
- **Decision/rationale:** Choose private access, quarantine, fail-closed scans, encryption/keys, temporary-file protection, retention/deletion and backup/recovery compatible with history.
- **Authority/alternatives:** Plan D4; no storage/scanner/vendor is approved.
- **Affected/dependencies/risks:** E3 uploads and dependent processing/downloads; public leaks, unsafe parser input and incomplete recovery.
- **Owner/reviewer/date/closure:** Owner/storage/security reviewer, unassigned; date unknown. Document architecture, limits, scanning solution and lifecycle; prove outage/denial/restore behavior before relevant exposure.

### D5

- **Topic/status:** Knowledge/rule governance and applicable semantics; Pending.
- **Decision/rationale:** Decide rights/review/publication roles, per-product applicability, evidence/exception/blocker/expiry policies, source currency and Guide V1 steps. Close by reviewed subset so explanatory content need not wait on unrelated policies.
- **Authority/alternatives:** Plan D5, Constitution sections 5-6 and guide safeguards. No assumed default legal threshold or guessed Pakistan requirement is an alternative.
- **Affected/dependencies/risks:** E1/E4-E6; peer/regulatory review, authorized standards and current official sources. Incorrect policy can make deterministic output consistently wrong.
- **Owner/reviewer/date/closure:** Owner, curator/peer and suitable regulatory/quality reviewer, unassigned; date unknown. Retain exact mappings, rights, reviewer evidence, approved policies and expected results; disclose unavailable expertise.

### D6

- **Topic/status:** Ingestion/semantic retrieval; Pending.
- **Decision/rationale:** Benchmark local parsing, cleaning/chunking, embedding models, pgvector versus another evaluated local retrieval store, provenance and index lifecycle.
- **Authority/alternatives:** Plan D6 and System Design; pgvector is a candidate, PostgreSQL remains core application storage.
- **Affected/dependencies/risks:** E5/Guide V1 and E6; rights, section locators, model-space mismatch, poisoning, stale chunks and hardware.
- **Owner/reviewer/date/closure:** Owner/knowledge/AI/security reviewers, unassigned; date unknown. Record corpus/benchmark, licenses, artifact versions, rebuild/access controls, quality/resource thresholds and selection before dependent implementation.

### D7

- **Topic/status:** Local inference/multilingual answer verification; Pending.
- **Decision/rationale:** Evaluate the preferred Ollama/local-model option and alternatives against hardware, support/citations/refusal and three-language behavior; simpler comparison does not replace E6 without approval.
- **Authority/alternatives:** Plan D7; CANDIDATE-OLLAMA records preference, not closure.
- **Affected/dependencies/risks:** E6 and guide answers; licensing, latency/memory, egress, unsupported translations and unreliable self-verification.
- **Owner/reviewer/date/closure:** Owner/AI/security/domain/language reviewers, unassigned; date unknown. Approve thresholds first, retain measured alternatives/fixtures and local-only tests, then record choice or authorized fallback.

### D8

- **Topic/status:** Academic baseline and measurement; Pending.
- **Decision/rationale:** Obtain the university template/rubric and agree Chapters 1-6 mapping, requirement denominator, weights and evidence with owner/supervisor.
- **Authority/alternatives:** Plan D8; [traceability weights](MILESTONE_TRACEABILITY.md#proposed-coverage-measure) are a proposal only.
- **Affected/dependencies/risks:** E0/E7 and claims of at least 30%; feature counts or documentation cannot stand in for verified implementation.
- **Owner/reviewer/date/closure:** Owner/supervisor, unassigned; date unknown. Retain accepted rubric/baseline and review measured test-backed work; no achieved percentage is recovered.

## Next review

Review the merged PR #4/#5 baseline and assign remaining D1-D8 owners. First close authentication/authorization, scoped administration, tenant-isolation and onboarding/policy contracts; then authorize a bounded build. Plan consolidation/correction review of all four external draft datasets and ontology/annotation work independently; regulatory ingestion remains pending. External-AI provider/security/privacy planning is separate from F11 and does not activate a connection. Review delivery/measurement impact under D8 before adding new work to the seven-week denominator. Related controls/evidence are in the [threat model](THREAT_MODEL.md), [playbook](SECURE_DEVELOPMENT_PLAYBOOK.md), [traceability register](MILESTONE_TRACEABILITY.md) and [frontend verification](../frontend/README.md).
