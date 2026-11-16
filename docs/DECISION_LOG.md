# ExportReady Decision Log

Prepared 2026-11-12. This is a recovered decision register for owner review, not a new architecture approval. Read the [Constitution](ENGINEERING_CONSTITUTION.md), [Implementation Plan](IMPLEMENTATION_PLAN.md), [System Design](SYSTEM_DESIGN.md) and [proposal](ExportReady_V2_1_Multilingual_Updated.docx). The current owner task also confirms the scope recorded here and names Ollama/Groq candidate preferences. No historical approval date, named approver or benchmark result is inferred from a Git commit.

## Record rules

Approved means an expressly documented product/engineering commitment; it does not mean implemented, legally validated or production-approved. Proposed means an option awaiting selection. Pending means a decision or prerequisite remains unresolved. Rejected requires an explicit rejection record; none is recovered here. Deferred preserves an express exclusion from the committed build. D1-D8 retain the Implementation Plan's identifiers; the original Pending baseline now has the limited backend/frontend D1 approvals recorded below. Descriptive register keys do not replace F/E/M milestones or create new D decisions.

For every change retain the prior outcome, source, rationale, owner/reviewer, known date, affected contracts, alternatives, dependencies, risks and closure evidence. Do not mark an entry Approved because a prototype uses the option. Record an approval's exact scope and authorizing evidence before dependent work; if evidence is absent, leave the entry unresolved. Owners named as roles below are proposed responsibilities, not assignments to specific people.

## Documented commitments and scope

### BASE-STACK

- **Topic/status:** Core technology baseline; Approved.
- **Decision/rationale:** React, Node.js/Express, PostgreSQL and Python services for approved AI features provide the documented client/server/data/local-processing baseline. Versions, package manager, language variant and ORM are not selected.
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
- **Authority/alternatives:** Current owner task names the preferred candidate; System Design local runtime section previously lists Ollama as an option. Other local runtimes and an extractive benchmark remain alternatives.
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

- **Topic/status:** Separately proposed external General AI Assistant, Groq candidate; Pending.
- **Decision/rationale:** Await supervisor consultation; not approved, not implemented and excluded from milestone weights, diagrams' approved flows and build tasks. Groq is a candidate named by the current task only.
- **Authority/alternatives:** Current owner task; prior guide exclusions in AGENTS/README/plan. Retaining only the verified local Copilot remains the approved scope; no provider comparison is recovered.
- **Affected/dependencies/risks:** Any future external processing, privacy/consent, authority separation and egress. It cannot become a fallback for the local verified Copilot or bypass confidential-data restrictions.
- **Owner/reviewer/date/closure:** Owner/supervisor, consultation not evidenced; decision date not known. Requires explicit scope outcome and separate threat/data-flow/rights review before any implementation; no connection is authorized by listing this entry.

### PROPOSAL-VERSION

- **Topic/status:** Proposal baseline identity; Pending.
- **Decision/rationale:** Cover says 2.1; document-control/executive wording says 2.0. Preserve the original rather than guessing a corrected version.
- **Authority/alternatives:** Proposal document control; Constitution unresolved table. Separate owner-authorized correction is the recorded resolution route.
- **Affected/dependencies/risks:** Source citations and baseline sign-off; ambiguity does not establish a new law/version or erase the newer owner requirements.
- **Owner/reviewer/date/closure:** Owner/supervisor, unassigned; date unknown. Need confirmed intended baseline and separately authorized correction; original proposal remains unchanged.

## Existing D1-D8 gates

The original full-scope D1-D8 gates remain open; the scoped backend and frontend D1 approvals recorded below have explicit owner authority. D2-D8 recommendations remain Proposed inside Pending decisions. The original plan contains no approval dates/named reviewers; do not infer full-scope approval from these increments.

### D1

- **Topic/status:** Implementation/tooling baseline; Approved for the bounded KB backend sprint on 2026-11-15 and shared frontend/Knowledge Explorer on 2026-11-17; remaining full-product scope Pending.
- **Prior state:** Pending in the original Implementation Plan; one React client, a modular Express backend and PostgreSQL were proposed, with TypeScript recommended and concrete tooling unapproved. That broader recommendation is not fully closed by this backend-only approval.
- **Decision/rationale:** Owner approved TypeScript, installed Node 24/npm 11, Express, pg without an ORM, plain SQL migrations and Node's built-in test runner. Use a small `backend` module and loopback PostgreSQL development service; exact tested packages/runtime and image digest are recorded in manifests and [backend instructions](../backend/README.md). Frontend/AI/hosting choices are not selected by this approval.
- **Authority/alternatives:** Owner's First Coding Sprint instruction and explicit reply, "Approve this TypeScript baseline (Recommended)", to the scoped D1 question in this session. Plain JavaScript and waiting for all D1-D3 decisions were the presented alternatives; the owner selected TypeScript.
- **Frontend approval, 2026-11-17:** Sprint 02 explicitly authorizes React/TypeScript. Owner replied "Approve this minimal setup (Recommended)" to Vite + React Router, plain CSS tokens, typed in-repository translation dictionaries and Playwright browser tests, with palette B and a same-origin local proxy to the unchanged backend. Comparing alternatives was offered. The frontend uses a separate npm manifest and local browser language preference; no UI component/i18n library, SSR, authentication, hosting, AI or backend security relaxation is selected.
- **Affected/dependencies/risks:** E0/E1 backend subset and the read-only frontend library/shared shell. The tasks expressly permit local-only, synthetic-only development until authentication/authorization exists; they do not approve D2 sessions, D3 tenant schema/RLS, real data, public access or regulatory publication. No accounts, tenant records, uploads, assessment engine or Copilot are introduced; presentation does not complete E2/E4 workflows.
- **Owner/reviewer/date/closure:** Explicit project owner approvals on 2026-11-15 and 2026-11-17, Asia/Karachi; no external reviewer identity inferred. Scoped packages have pinned manifests and passing build/integration/browser checks. Broader D1/profile requirements, D2-D8, independent language/accessibility review, human approval workflow and all private/public security gates remain open.

### D2

- **Topic/status:** Sessions/provisioning; Pending.
- **Decision/rationale:** Recommend server-managed protected-cookie sessions with active membership checks and controlled synthetic accounts; recovery/invitations remain undesigned.
- **Authority/alternatives:** Plan D2; token designs are not approved alternatives merely because mentioned in specifications.
- **Affected/dependencies/risks:** E2/auth and all protected requests; fixation, revocation, CSRF and stale membership.
- **Owner/reviewer/date/closure:** Owner/backend/security reviewer, unassigned; date unknown. Select storage/expiry/rotation/revocation, cookie/CSRF and password/provisioning controls with denial tests.

### D3

- **Topic/status:** Tenant data isolation; Pending.
- **Decision/rationale:** Recommend shared-schema ownership, backend query scoping and cross-factory constraints. PostgreSQL RLS is additional defense to evaluate, not selected.
- **Authority/alternatives:** Plan D3; concrete alternative isolation models not evaluated in repository evidence.
- **Affected/dependencies/risks:** E2-E7, files/relationships/helpers; unscoped queries and cross-factory joins can bypass UI checks.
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

Review the scoped backend/frontend increments and assign remaining D1-D8 owners without converting proposals into approvals. Resolve D2-D3 before authenticated/private/nonlocal capabilities; continue D5 source/rights/applicability review and D6-D7 benchmark planning independently. Related controls and evidence are in the [threat model](THREAT_MODEL.md), [playbook](SECURE_DEVELOPMENT_PLAYBOOK.md), [traceability register](MILESTONE_TRACEABILITY.md) and [frontend verification](../frontend/README.md).
