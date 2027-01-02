# ExportReady

ExportReady is a planned advisory decision-support application for regulatory readiness and order feasibility in surgical-instrument manufacturing, focused on small and medium manufacturers in Sialkot, Pakistan, initially serving the United States market.

The initial product scope is reusable, non-sterile, manually operated general surgical scissors and forceps. Intended use, classification, applicable requirements, and exceptions must be verified for each selected example.

Planned workflows include batch-linked laboratory/material evidence and a Smart Export Documentation Workspace within the existing evidence, order and reporting modules. Authorized saved order data will support Proforma Invoice, Commercial Invoice and Packing List drafts first, then the remaining shipment documents. Uploads do not establish report authenticity or material conformity; generated commercial documents do not guarantee clearance or replace authority-, laboratory-, bank- or carrier-issued originals. These capabilities are not implemented.

The planned [Beginner-to-Exporter Guide V1](docs/IMPLEMENTATION_PLAN.md#beginner-to-exporter-guide-v1) will provide understandable, source-reviewed explanations of the relevant preparation pathway from Pakistan to the United States, with role/product-specific conditions and original citations. It will be a versioned starter manual available through the planned local RAG Copilot in English, Pakistani Roman Urdu and Urdu script. Its content spans business roles, instrument identification, applicable FDA and Pakistan-side requirements, quality evidence, relevant import-alert pathways, buyer/shipment preparation and unresolved readiness actions; these are research areas, not a universal mandatory checklist.

ExportReady supports preparation and evidence-based guidance. It does not issue FDA approvals, ISO certificates or Green List exemptions, perform official inspections, authenticate documents, file submissions, or guarantee shipment release. Manufacturers and their representatives remain responsible for their records and official submissions; competent authorities make official decisions.

## Project Status

The Knowledge Base backend and first frontend module now exist: a local TypeScript/Express/PostgreSQL read API and a shared React application shell with Knowledge Library, sources/sections/citations, concepts and connections. The UI supports English, Pakistani Roman Urdu and Urdu RTL, using the backend's synthetic records. See [frontend and joint run instructions](frontend/README.md) and [backend setup/verification](backend/README.md). There are no approved regulatory rules, real source ingestion, authentication, tenant data, assessment engine or RAG Copilot yet; these bounded slices do not complete the full Knowledge Base or a security gate.

Sprint 1A-1D offline research tools ([draft register](backend/REGULATORY_REQUIREMENTS_REGISTER.md): 73 non-executable draft items from 42 findings), Sprint 2A revision `2a.2` conceptual design ([docs/regulatory-ontology](docs/regulatory-ontology/README.md)), **Sprint 2B revision `2b.2` synthetic semantic implementation ([ontology](ontology/README.md): `PASS_SYNTHETIC_ONLY`)**, **Sprint 3A revision `3a.2` offline enriched draft-quarantine metadata projection ([draft integration](ontology/DRAFT-INTEGRATION.md): `PASS_OFFLINE_DRAFT_ENRICHED_METADATA`)**, and **Sprint 3B revision `v2` isolated PostgreSQL draft persistence ([isolated draft persistence](ontology/postgres/README.md): `PASS_ISOLATED_DRAFT_METADATA`)** are complete within their bounded offline/quarantine/isolated scopes. Sprint 3B `v2` persists the hash-pinned `3a.2` metadata projection (`367` entities and `1,094` links covering `73` draft identities [`53` mapped, `20` reference-only], `91` citations across `72` passages, `42` finding dispositions, `79` held boundaries, `13` open issues, `16` ISO attachments, `10` relationship envelopes, and `0` approved/executable real rows) inside the no-network `exportready-pg-draft-3b-v2` container (`D:\fyp\exportready-sprint-3b-v2`) under forward migrations `001`–`004`, resolving concurrent dual-root/successor conflicts (`READ COMMITTED`, `release_single_root`, `0A000` on `REPEATABLE READ`/`SERIALIZABLE`) and direct SQL payload bypasses (`17` denial cases, `10` append-only triggers `55000`, Unix socket `peer` auth, zero synthetic probe contamination), while keeping `exportready_kb` unchanged. Accepted local application verification on 2027-01-01 restored the synthetic PostgreSQL/Express (`80` backend tests) and React Explorer (`13` Playwright Chrome tests) baseline; Sprint 3A/3B rerun no application tests. See [current closure, finding dispositions, and external evidence](docs/PROJECT_STATUS.md#current-repository-and-technical-closure). All `73` real regulatory records remain quarantined/unapproved with held prose and ISO text kept external; deferred English master labels, source locators, URI resolution, and separate issuing-authority relationships carry forward as controlled-retrieval prerequisites alongside open runtime retrieval, independent regulatory/rights/translation review, deployed authorization, verified external backups, and ML gates.

The owner has approved the seven-week target and scoped D1 backend/frontend tooling baselines for these synthetic-only, loopback-only increments. D2-D8 and the remaining full-product D1 scope are unresolved. The package READMEs contain tested local setup/build/test commands; private data and nonlocal exposure remain prohibited until their security gates are satisfied.

## Technology Stack

- React
- Node.js and Express
- PostgreSQL
- Python services for approved AI features

These are documented core choices. Scoped [D1 approvals](docs/DECISION_LOG.md#d1) cover backend tooling and the React/TypeScript frontend with Vite, React Router, CSS tokens, typed dictionaries and Playwright. Versions are pinned; no ORM or UI component-library dependency was added. AI tooling, hosting, embeddings, vector storage such as pgvector and local LLM/runtime choices remain subject to their decisions and benchmarks.

## Seven-Week First Milestone

The [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) defines E0-E7 as planning targets for an extensible first version of the real application:

- **Knowledge foundation and local RAG (E1, E5-E6):** an official FDA source library, approximately 25 individually source-verified requirements within the initial scope, governed rule versions, reviewed ISO clause pointers, approved-source ingestion, evaluated semantic retrieval, and a local LLM Copilot with exact citations and abstention. The rule count is a target, not evidence of complete regulatory coverage.
- **Factory application (E2-E4):** secure authentication/logout and tenant isolation, profiles, Evidence Vault V1, persisted orders and confirmed buyer conditions, initial deterministic assessments with explicit unknowns, a Findings Dashboard, and a Regulatory Rule Explorer. English, Pakistani Roman Urdu, and Urdu-script RTL apply across implemented UI and guidance, including Copilot.
- **Decisions and evaluation (E0, E7):** architecture/contracts, synthetic fixtures, authorization, rule, retrieval/citation and multilingual checks, reproducible end-to-end workflows, Chapters 1-6 academic documentation, poster preparation, and evaluation rehearsal.

Guide V1 is an explicit E1/E5/E6 content and RAG target: research, draft and review an end-to-end starter manual, ingest approved sections, and test beginner questions, clarifications, citations and safe qualification/refusal. It cannot confer FDA approval or export-ready status. A personalized roadmap interface, progress tracker and automated filing remain outside this first milestone. On 2026-11-22 the owner reported supervisor approval of a separate external General AI Assistant; provider, controlled data handling and delivery placement remain pending. It is unimplemented and cannot replace or become a fallback for local RAG.

The research sequence remains ontology formalization and human-reviewed labels before suitable Transformer evaluation/fine-tuning, retaining PostgreSQL and human rule approval. Four external research streams yielded 42 unique corrected DRAFT findings, and Sprint 1D preserves 73 non-executable draft knowledge items, 79 held-field dispositions, eleven questions, two overlap pairs, four supporting-passage proposals, and the Electromed observation outside Git. Sprint 2A (`2a.2`) delivered the bounded OWL 2 RL [catalog](docs/regulatory-ontology/catalog.json) and quarantine mapping, **Sprint 2B (`2b.2`) completes the local synthetic OWL/HermiT/SHACL/SPARQL implementation** (`54` classes, `31` object properties, `47` datatype properties) using scoped D1 semantic tooling (`Temurin OpenJDK 21.0.13.1+2-LTS JRE`, `Protégé Desktop 5.6.9`, `ROBOT 1.9.11`, `Apache Jena 6.4.0` under `D:\DevData\semantic-tooling`), **Sprint 3A (`3a.2`) delivers the offline enriched draft-quarantine metadata projection (`D:\fyp\exportready-ontology-sprint-3a-v2`)**, and **Sprint 3B (`v2`) delivers isolated no-network PostgreSQL draft metadata persistence (`D:\fyp\exportready-sprint-3b-v2`, [isolated adapter](ontology/postgres/README.md))**. All 73 real records remain unapproved drafts (`approved = false`, `executable = false`); deferred external English master labels, source locators, URI resolution, and separate issuing-authority relationships, runtime retrieval, controlled serving-DB integration (`PV-REG-008`), regulatory/rights/3-locale approval, deployed authorization, Transformer annotation/training, and approved KB publication remain open/unimplemented. See [current research status](docs/PROJECT_STATUS.md#current-research-status-and-remaining-review-gates) and [pending verification tasks](docs/PENDING_VERIFICATION_REGISTER.md).

Knowledge/RAG and factory work proceed in parallel according to their actual prerequisites. Mock FDA Audit and ISO/Green List workflow assistants are later capabilities, not prerequisites for RAG V1. The full M0-M17 backlog remains in the plan; F18 automated regulatory-change intelligence remains deferred.

Copilot cannot change deterministic findings or publish regulatory rules. No external LLM APIs are permitted for Copilot, and confidential factory data/documents must not be sent to external AI or translation services. A substitute for E6's local-LLM target requires documented trade-offs and owner approval.

Planned onboarding includes reviewed Terms & Conditions, Privacy Policy, FAQ and server-recorded policy versions/acceptance time. Platform administration is distinct from factory ownership/staff access; sensitive-record permissions remain subject to least-privilege design and audit. These pages, agreement capture, authentication, privileged access and external AI are requirements, not existing features or confidentiality guarantees.

The evaluation requires at least 30% working implementation, but feature counts do not establish that percentage. Completion must be supported by passed requirements/tests and the agreed university rubric. Scoped frontend/backend D1 approvals do not close the remaining first-profile decisions, D2-D3, D4-D7 gates or D8 evaluation details; no achieved percentage is asserted.

## Documentation

| Document | Purpose |
| --- | --- |
| [Repository instructions](AGENTS.md) | Required source reading, task/branch safety, engineering safeguards, and honest verification. |
| [Frontend](frontend/README.md) | Knowledge Explorer screens, three-language UI, local API integration, joint run steps and browser-test evidence. |
| [Engineering Constitution](docs/ENGINEERING_CONSTITUTION.md) | Durable requirements, advisory boundaries, verification criteria, and unresolved decisions. |
| [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) | Current seven-week priorities, E0-E7 acceptance criteria, D1-D8 gates, and the M0-M17 backlog. |
| [System Design](docs/SYSTEM_DESIGN.md) | Proposed component/data boundaries, regulatory knowledge architecture, local RAG flow, and integration contracts. |
| [Working V2.1 proposal](docs/ExportReady_V2_1_Multilingual_Updated.docx) | Owner-aligned product scope, F01-F20 specifications and separate EXT-AI-01 extension; requirements still need source validation before regulatory use. |
| [Project Status](docs/PROJECT_STATUS.md) | Last verified repository state, implemented versus planned work, blockers, and next priority. |
| [Pending Verification Register](docs/PENDING_VERIFICATION_REGISTER.md) | Stable carry-forward tasks, dependencies, blocking uses and closure evidence. |
| [Decision Log](docs/DECISION_LOG.md) | Documented commitments, pending D1-D8 gates, candidate choices, and required closure evidence. |
| [Threat Model](docs/THREAT_MODEL.md) | Proposed trust boundaries, open risks, staged controls, and planned abuse-case tests. |
| [Secure Development Playbook](docs/SECURE_DEVELOPMENT_PLAYBOOK.md) | Development controls, feature security gates, evidence requirements, and recovery procedures. |
| [Milestone Traceability](docs/MILESTONE_TRACEABILITY.md) | First-milestone requirements, planned tests, implementation/evidence status, and proposed coverage measurement. |
| [Regulatory Ontology (Sprint 2A)](docs/regulatory-ontology/README.md) | Revision `2a.2` conceptual OWL 2 RL design, vocabulary catalog (`47` datatype properties aligned for Sprint 2B), temporal/provenance contract, and handoff. |
| [Sprint 2B Ontology & Semantic Gate](ontology/README.md) | Revision `2b.2` OWL 2 RL schema (`schema.ttl`/`schema.owl`), SHACL shapes, synthetic fixtures, 16 SPARQL competency queries, validation runner, and [execution status](ontology/STATUS.md). |
| [Sprint 3A Offline Draft Integration](ontology/DRAFT-INTEGRATION.md) | Revision `3a.2` offline quarantined metadata projection (`draft_graph.py`, `draft-shapes.ttl`, draft SPARQL suite, `test_draft_graph.py`) and field coverage/exclusion reporting. |
| [Sprint 3B Isolated Draft Persistence](ontology/postgres/README.md) | Revision `v2` isolated no-network PostgreSQL quarantine persistence (`001`–`004` migrations, `import_draft.py`, `test_import_draft.py`, `test_database_v2.py`) and `3b-v2` concurrency/boundary dispositions. |

The owner-authorized V2.1 pass corrected three stale current-version references (document control, section 3 and title metadata). The heading “Executive decisions carried into Version 2.0” remains unchanged because its historical intent is ambiguous; see [version audit](docs/DECISION_LOG.md#proposal-version). Use the current E6 local-LLM target; no model/runtime or external assistant provider is selected.

## Local Setup (Current Synthetic Slice)

Requires Node.js 24 (`>=24.18.0 <25`), npm 11, and a running Docker Desktop for PostgreSQL 18.7. Both the backend and frontend bind strictly to loopback (`127.0.0.1`) with synthetic-only records; authentication and private factory data are not implemented. See [backend setup](backend/README.md) and [frontend setup](frontend/README.md) for full details and caveats.

From the repository root on a **fresh checkout** (skip `configure-dev.mjs` if `.env` and `backend/.env` already exist — it refuses to overwrite them):

```powershell
node backend/scripts/configure-dev.mjs
docker compose up -d --wait postgres
Set-Location backend
npm.cmd ci --ignore-scripts --no-fund --no-audit
npm.cmd run build
npm.cmd run db:migrate
npm.cmd run db:reader
npm.cmd run db:seed
npm.cmd test
npm.cmd start
```

In a second terminal from the repository root:

```powershell
Set-Location frontend
npm.cmd ci --ignore-scripts --no-fund --no-audit
npm.cmd run build
npm.cmd run dev
```

- Frontend: `http://127.0.0.1:5173/library`
- Backend API: `http://127.0.0.1:3001` (`/health`, `/api/v1/sources`, `/api/v1/concepts`, `/api/v1/relationships`)
- PostgreSQL: `127.0.0.1:55432`

Environment templates live in [.env.example](.env.example) (maintenance credentials for root `.env`) and [backend/.env.example](backend/.env.example) (restricted reader credentials for `backend/.env`). Both real `.env` files are ignored by Git and must never be committed or shared.

## Academic Ownership & Contribution Restrictions

ExportReady is a Final Year Project (FYP) academic repository owned and maintained by `lizzz-dev`.

- **No open-source license:** No open-source license is granted for this repository. All rights are reserved by the project owner unless explicitly authorized in writing.
- **Usage restriction:** Viewing is permitted for academic review and evaluation. Unauthorized copying, redistribution, derivative works, or commercial reuse are not permitted.
- **Contribution restriction:** Direct pushes, unsolicited pull requests, branch/tag modifications, and force pushes are restricted. Repository protections are configured for academic integrity and review.

## Development Workflow

1. Read the repository instructions and current engineering sources; select an authorized task from the Implementation Plan and identify its acceptance criteria and unresolved dependencies.
2. Inspect the branch and complete Git status. Preserve existing and untracked work; use the authorized task branch and confirm its base before any branch change. Respect the task's file scope.
3. Make small, reviewable changes with synthetic evaluation data. Preserve source/rule versions, evidence revisions, assessment history, and backend tenant boundaries. Keep secrets and private factory records out of Git.
4. Inspect complete diffs, including new files, run `git diff --check` and the relevant checks provided by actual tooling, and report results, limitations, and open decisions. Documentation review does not establish passing application tests.
5. Leave changes available for owner review. Commit, push, merge, or publish only with explicit authorization; keep recorded approvals separate from proposals and implementation evidence.
