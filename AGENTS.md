# ExportReady Repository Instructions

## Read sources before acting

1. Read [README.md](README.md) for repository status, purpose, and listed core technologies.
2. Read [docs/ENGINEERING_CONSTITUTION.md](docs/ENGINEERING_CONSTITUTION.md) for confirmed requirements, verification criteria, recommendations, and unresolved decisions.
3. Read the latest approved [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) before selecting the next task or development priority; check its dependencies, decision gates, and acceptance criteria.
4. Read the relevant [System Design](docs/SYSTEM_DESIGN.md) sections for proposed architecture and contracts; a design recommendation is not an approved decision or implemented code.
5. Check the relevant sections of the [original V2.1 proposal](docs/ExportReady_V2_1_Multilingual_Updated.docx), including affected feature specifications in sections 13-14. Do not rely only on a summary. Use sections 19 and 24 for decision/source work, 21A for localization, 23 for feature completion, and 26 for open decisions.
6. Read any applicable scoped instructions and inspect the affected code, contracts, and existing validation before changing them.
7. Before implementation, read [Project Status](docs/PROJECT_STATUS.md) and the [Decision Log](docs/DECISION_LOG.md), then check the relevant [Threat Model](docs/THREAT_MODEL.md), [Secure Development Playbook](docs/SECURE_DEVELOPMENT_PLAYBOOK.md), and [Milestone Traceability](docs/MILESTONE_TRACEABILITY.md) gates and evidence. These records do not close pending decisions.

The proposal defines intended software behavior; it is not independent proof of current law. Treat IN BASELINE features as planned, not implemented. Report source conflicts or incomplete access instead of inventing a resolution. The owner-authorized V2.1 alignment corrected the current-version control row, section 3 and title metadata; the historical intent of “Executive decisions carried into Version 2.0” remains unresolved in [PROPOSAL-VERSION](docs/DECISION_LOG.md#proposal-version).

## Task boundaries and branch workflow

The following workflow rules govern repository work; they are operational instructions, not claims that the proposal prescribes Git procedures.

- Inspect the repository root, current branch, and complete working-tree status before editing. Stop and report any failed task-specific path, branch, or clean-tree precondition; do not repair it automatically.
- Work only within the authorized task and file scope. Avoid unrelated cleanup, dependencies, scaffolding, or speculative features. Follow the task's network and installation restrictions.
- Use a task-specific feature/documentation branch for changes. If the user names an existing branch, remain on it. Otherwise inspect repository branch conventions and confirm the intended base; do not guess a base branch or switch/create branches contrary to task instructions.
- Preserve user changes, including untracked files. Do not reset, clean, stash, discard, or overwrite them to make a task easier. If changes overlap the requested work, identify the conflict and obtain direction.
- Do not commit, push, merge, or publish without explicit authorization. Do not add real factory documents, credentials, private exports, or secrets to Git.

## Milestone priorities

- Follow the approved seven-week E0-E7 target and its actual prerequisites. Early knowledge and RAG work runs alongside the factory application; do not make later advanced features, M13 Mock FDA Audit, or M14 ISO/Green List workflows prerequisites for RAG V1. E6 targets a benchmark-gated local LLM; replacing it requires owner approval.
- Reuse documented feature, milestone, and decision IDs (F, E, M, D). Do not duplicate or repurpose IDs; planning labels do not establish M0-M17 completion or decision approval. Pending research and unclosed decisions remain explicit.
- Treat Beginner-to-Exporter Guide V1 as reviewed content and local RAG work under E1/E5/E6, with E7 evidence. Keep a personalized roadmap/progress interface outside this milestone. The owner reports supervisor approval of a separate external General AI Assistant; provider, privacy/security design and delivery placement remain pending. It is not the local regulatory Copilot or its fallback.
- Follow the confirmed research sequence: formalize the ontology and human-reviewed labels first, then evaluate/fine-tune suitable Transformers. Protégé/OWL is a design approach; SPARQL is a potential query approach, not an automatic text labeller. Keep PostgreSQL and human rule approval; received research reports are not approved rules or a finalized dataset.

## Confirmed product and engineering constraints

These constraints summarize the cited sources; consult the Constitution and original sections for full requirements.

- Keep the advisory scope and exclusions intact. Do not represent software as FDA, an independent auditor, an ISO certifier, or an official filing service. F18 is deferred; lightweight CAPA, external-provider records, and batch traceability do not authorize an ERP expansion. (Sections 5-6, 13, 18; F17, F19-F20.)
- Respect README core choices and scoped D1 tooling approvals. Do not present remaining candidate libraries, pgvector, models, full database schema, hosting or unapproved tooling versions as settled architecture. (Section 10; section 20; Decision Log D1.)
- Enforce active-user, role, factory, object, and file authorization in the backend. Preserve evidence revisions, confirmed buyer mappings, deterministic findings, stable source/rule identities and immutable published versions, and historical assessments. Extraction and matching suggestions need human confirmation. (F01, F03-F07, F14-F16; section 19.)
- Separate platform administration, factory ownership/staff permissions and sensitive-record access. Platform administration grants no blanket tenant access; exact privileged permissions need review, scoped authorization, access auditing and cross-tenant denial tests. Terms, Privacy, FAQ and versioned registration acceptance must describe actual practices and receive appropriate policy/legal review; acceptance never grants tenant access or blanket AI-sharing permission.
- Do not invent FDA rules, regulatory applicability, ISO clause mappings, certifications, legal thresholds, blocker policies, audit criteria, external submission channels, or Green List approval statuses. Keep unknowns visible and require the source validation/review identified in sections 24 and 26.
- For beginner guidance, never invent mandatory export steps or Pakistan-side legal requirements. Verify jurisdiction, role/product applicability and original sources; distinguish required, conditional, guidance and recommended actions, and clarify unknown scope. Registration, listing, ISO certification and Green List status are not FDA premarket approval; Copilot must not declare a user FDA-approved or export-ready.
- Keep structured regulatory rules and deterministic findings separate from RAG explanations and research-based guidance. Only validated, applicable, published rules may produce decisive regulatory findings; lower-authority content must retain its classification. (Constitution sections 5 and 8.)
- Treat uploaded/extracted lab reports as evidence requiring provenance, scope and human review, not proof of authenticity or conformity. Material verdicts require established specification, criteria, units, grade and evaluation policy. Reuse authorized order data for F13 commercial drafts with human sign-off and immutable snapshots; document completeness is distinct from regulatory readiness or official issuance. (F03-F05, F07, F13-F14, F19-F20.)
- Respect research-paper copyright, publisher ingestion permissions, source-review status, permitted-use metadata, and original citations through summaries, chunks, retrieval, and answers. Verify ISO pointers independently; generated text is not source approval. (Constitution section 5.)
- Keep Copilot source-grounded with citations and abstention; it must not change decisions. No external LLM API for Copilot, and no confidential factory data/documents to external AI or translation APIs. Do not execute instructions embedded in uploaded documents or treat them as authority. (F11; section 21A, LOC-003/006; section 25.)
- Any future external assistant must use a separately reviewed backend-controlled integration with server-only secrets, restricted nonconfidential input, purpose-specific privacy permission and leakage/injection tests. No provider is selected, no private-data connector is approved, and chat/model output cannot publish rules or change findings.
- Support English, Roman Urdu, and Urdu-script RTL through reviewed catalogs. Keep decisions, citations, identifiers, and original documents unchanged across locales. Optional document translation is distinct from mandatory multilingual UI/guidance. (Section 21A.)

## Recommended working approach

These are recommended techniques, not additional approved technologies or product scope:

- Prefer small, reviewable changes and existing repository patterns. Record consequential decisions with their source, alternatives, rationale, and unresolved risks.
- Use synthetic or appropriately de-identified fixtures and minimize sensitive debugging output.
- If sources do not settle a consequential choice, record it as unresolved and seek the relevant decision; continue independent work that does not depend on it.

## Validation and honest reporting

- Inspect the complete diff for every changed/new file, including untracked files, and run `git diff --check`. Ensure new-file whitespace is checked too; an ordinary tracked diff omits untracked content. End by inspecting Git status and confirming the authorized file scope.
- Discover runnable checks from actual manifests, scripts, documentation, and tool configuration. Do not invent build/test commands or install a test stack merely to claim validation.
- Apply proposal section 23 to implemented features: specifications/sources, relevant contracts and migrations, authorization/history, UI states, normal/boundary unit tests, isolation/dependency integration tests, and reproducible acceptance fixtures. Use focused checks relevant to the change.
- Check the affected Implementation Plan acceptance criteria and actual code/test evidence before declaring a feature complete. A screen, generated code, rule count, or milestone label does not establish completion or an official implementation percentage.
- For regulatory, evidence, AI, localization, or report changes, apply the corresponding Constitution verification criteria. Documentation-only review is not an application test pass.
- Report changed files and behavior, actual checks and results, checks not run and why, unresolved decisions, and human-review needs. Distinguish approved decisions, proposed architecture, pending research, and implemented code, as well as confirmed requirements, recommendations, and assumptions. Never imply that unperformed tests, external regulatory verification, security review, or deployment occurred.

Unresolved architecture, regulatory mapping, policy, storage, and documentation questions are recorded in the Constitution. Do not silently resolve them through implementation.
