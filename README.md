# ExportReady

ExportReady is a planned advisory decision-support application for regulatory readiness and order feasibility in surgical-instrument manufacturing, focused on small and medium manufacturers in Sialkot, Pakistan, initially serving the United States market.

The initial product scope is reusable, non-sterile, manually operated general surgical scissors and forceps. Intended use, classification, applicable requirements, and exceptions must be verified for each selected example.

The planned [Beginner-to-Exporter Guide V1](docs/IMPLEMENTATION_PLAN.md#beginner-to-exporter-guide-v1) will provide understandable, source-reviewed explanations of the relevant preparation pathway from Pakistan to the United States, with role/product-specific conditions and original citations. It will be a versioned starter manual available through the planned local RAG Copilot in English, Pakistani Roman Urdu and Urdu script. Its content spans business roles, instrument identification, applicable FDA and Pakistan-side requirements, quality evidence, relevant import-alert pathways, buyer/shipment preparation and unresolved readiness actions; these are research areas, not a universal mandatory checklist.

ExportReady supports preparation and evidence-based guidance. It does not issue FDA approvals, ISO certificates or Green List exemptions, perform official inspections, authenticate documents, file submissions, or guarantee shipment release. Manufacturers and their representatives remain responsible for their records and official submissions; competent authorities make official decisions.

## Project Status

The first Knowledge Base backend slice now exists: a local TypeScript/Express read API, PostgreSQL migrations, synthetic source/ontology/draft-rule records and automated integration/security-boundary tests. See [backend setup, API and verification](backend/README.md). There are no approved regulatory rules, real source ingestion, authentication, tenant data, frontend, assessment engine or RAG Copilot yet. This bounded slice does not complete the full Knowledge Base or a security feature gate.

The owner has approved the seven-week target and a scoped D1 backend/tooling baseline for this synthetic-only, loopback-only sprint. D2-D8 and the remaining full-product D1 scope are unresolved. The backend README contains actual tested local setup/build/test commands; private data and nonlocal exposure remain prohibited until their security gates are satisfied.

## Technology Stack

- React
- Node.js and Express
- PostgreSQL
- Python services for approved AI features

These are documented core choices. The backend uses the scoped [D1 approval](docs/DECISION_LOG.md#d1), with pinned versions and no ORM. Frontend/AI tooling, hosting, embedding models, vector storage such as pgvector and local LLM/runtime choices remain subject to their decisions and benchmarks.

## Seven-Week First Milestone

The [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) defines E0-E7 as planning targets for an extensible first version of the real application:

- **Knowledge foundation and local RAG (E1, E5-E6):** an official FDA source library, approximately 25 individually source-verified requirements within the initial scope, governed rule versions, reviewed ISO clause pointers, approved-source ingestion, evaluated semantic retrieval, and a local LLM Copilot with exact citations and abstention. The rule count is a target, not evidence of complete regulatory coverage.
- **Factory application (E2-E4):** secure authentication/logout and tenant isolation, profiles, Evidence Vault V1, persisted orders and confirmed buyer conditions, initial deterministic assessments with explicit unknowns, a Findings Dashboard, and a Regulatory Rule Explorer. English, Pakistani Roman Urdu, and Urdu-script RTL apply across implemented UI and guidance, including Copilot.
- **Decisions and evaluation (E0, E7):** architecture/contracts, synthetic fixtures, authorization, rule, retrieval/citation and multilingual checks, reproducible end-to-end workflows, Chapters 1-6 academic documentation, poster preparation, and evaluation rehearsal.

Guide V1 is an explicit E1/E5/E6 content and RAG target: research, draft and review an end-to-end starter manual, ingest approved sections, and test beginner questions, clarifications, citations and safe qualification/refusal. It cannot confer FDA approval or export-ready status. A personalized roadmap interface, progress tracker and automated filing are outside this first milestone; the separately proposed external General AI Assistant remains pending supervisor consultation and is not approved scope. No guide or RAG functionality is claimed implemented by this documentation update.

Knowledge/RAG and factory work proceed in parallel according to their actual prerequisites. Mock FDA Audit and ISO/Green List workflow assistants are later capabilities, not prerequisites for RAG V1. The full M0-M17 backlog remains in the plan; F18 automated regulatory-change intelligence remains deferred.

Copilot cannot change deterministic findings or publish regulatory rules. No external LLM APIs are permitted for Copilot, and confidential factory data/documents must not be sent to external AI or translation services. A substitute for E6's local-LLM target requires documented trade-offs and owner approval.

The evaluation requires at least 30% working implementation, but feature counts do not establish that percentage. Completion must be supported by passed requirements/tests and the agreed university rubric. The backend-specific D1 approval does not close the remaining first-profile decisions, D2-D3, D4-D7 gates or D8 evaluation details; no achieved percentage is asserted.

## Documentation

| Document | Purpose |
| --- | --- |
| [Repository instructions](AGENTS.md) | Required source reading, task/branch safety, engineering safeguards, and honest verification. |
| [Engineering Constitution](docs/ENGINEERING_CONSTITUTION.md) | Durable requirements, advisory boundaries, verification criteria, and unresolved decisions. |
| [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) | Current seven-week priorities, E0-E7 acceptance criteria, D1-D8 gates, and the M0-M17 backlog. |
| [System Design](docs/SYSTEM_DESIGN.md) | Proposed component/data boundaries, regulatory knowledge architecture, local RAG flow, and integration contracts. |
| [Original V2.1 proposal](docs/ExportReady_V2_1_Multilingual_Updated.docx) | Original product scope and detailed feature specifications; requirements still need source validation before regulatory use. |
| [Project Status](docs/PROJECT_STATUS.md) | Last verified repository state, implemented versus planned work, blockers, and next priority. |
| [Decision Log](docs/DECISION_LOG.md) | Documented commitments, pending D1-D8 gates, candidate choices, and required closure evidence. |
| [Threat Model](docs/THREAT_MODEL.md) | Proposed trust boundaries, open risks, staged controls, and planned abuse-case tests. |
| [Secure Development Playbook](docs/SECURE_DEVELOPMENT_PLAYBOOK.md) | Development controls, feature security gates, evidence requirements, and recovery procedures. |
| [Milestone Traceability](docs/MILESTONE_TRACEABILITY.md) | First-milestone requirements, planned tests, implementation/evidence status, and proposed coverage measurement. |

The proposal's cover says 2.1 while its document-control version says 2.0. That discrepancy remains unresolved. Older cross-document comparisons about optional local inference describe earlier wording; use the current E6 target and report source conflicts for review.

## Development Workflow

1. Read the repository instructions and current engineering sources; select an authorized task from the Implementation Plan and identify its acceptance criteria and unresolved dependencies.
2. Inspect the branch and complete Git status. Preserve existing and untracked work; use the authorized task branch and confirm its base before any branch change. Respect the task's file scope.
3. Make small, reviewable changes with synthetic evaluation data. Preserve source/rule versions, evidence revisions, assessment history, and backend tenant boundaries. Keep secrets and private factory records out of Git.
4. Inspect complete diffs, including new files, run `git diff --check` and the relevant checks provided by actual tooling, and report results, limitations, and open decisions. Documentation review does not establish passing application tests.
5. Leave changes available for owner review. Commit, push, merge, or publish only with explicit authorization; keep recorded approvals separate from proposals and implementation evidence.
