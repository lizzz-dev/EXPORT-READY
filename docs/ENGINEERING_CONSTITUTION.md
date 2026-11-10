# ExportReady Engineering Constitution

This document records durable engineering requirements for the planned ExportReady product and the evidence needed to verify them. It does not claim that features are implemented, regulatory mappings are validated, or the prototype is ready for production.

## Sources and interpretation

- [README](../README.md): project purpose, development status, and explicitly listed core technologies.
- [ExportReady V2.1 proposal](ExportReady_V2_1_Multilingual_Updated.docx): product scope, functional specification, engineering contract, and open validation decisions. References below use its numbered sections and feature IDs; F01-F20 refer to sections 13-14.

**Confirmed requirements** below are documented product and engineering commitments. The proposal's IN BASELINE, MERGED, and MODIFIED labels describe planned implementation intent; CONFIRMED denotes express confirmation. None of these labels establishes regulatory truth or implementation completion. Legal thresholds and rule mappings remain pending validation where identified by the proposal.

**Recommended approaches** are engineering suggestions, not additional approved requirements. **Unresolved decisions** require a recorded project decision or the specified review before dependent behavior is treated as settled. Verification criteria describe future acceptance checks, not tests already performed.

Source basis: proposal, Document control and reading guide; section 13; final Status and interpretation note.

## Confirmed requirements

### 1. Product scope and responsibility

ExportReady must support advisory regulatory readiness and order feasibility for small and medium surgical-instrument manufacturers in Sialkot, initially for the United States. Demonstration scope is reusable, non-sterile, manually operated general surgical scissors and forceps; actual intended use and classification must be checked for each example.

The product must distinguish preparation from official activity. It must not claim to issue FDA approval, ISO certification, Green List exemptions, official audit results, document-authenticity guarantees, or guaranteed shipment release. Official submissions and decisions remain with the manufacturer, its representatives, and competent authorities.

Keep F17 CAPA lightweight, F19 traceability limited to batch/material/evidence links, and F02 external-provider records minimal. F18 automated regulatory-change intelligence is deferred; manual reviewed source updates remain in F15. EU/UK scope, higher-risk/sterile/powered/implantable portfolios, standalone mobile apps, full ERP/job cards/inventory/finance, machine integration, compliance-cost forecasting, UDI laser simulation, and an unlicensed automatic ASTM F899 verdict engine are outside the committed scope.

**Verification:** Review feature specifications, navigation, reports, and demo fixtures against these boundaries. Confirm that simulated results cannot grant official status and that any proposed scope expansion is identified as a new decision.

**Sources:** Executive decisions; sections 1, 5-6, 8, 13; F02, F17, F19-F20.

### 2. Documented technology and architecture boundaries

The README explicitly lists React, Node.js with Express, PostgreSQL, and Python services for approved AI features. These are documented core choices, not evidence of an existing implementation.

Proposal section 10 supplies further direction in a table labelled "Selected / candidate technology": Tailwind CSS, Recharts, Google Stitch wireframes, REST APIs with versioned contracts, PostgreSQL JSONB, Python PDF parsing with OCR fallback, and template-driven PDFs. Preserve that distinction rather than treating every listed tool as a separately finalized selection. pgvector, matching libraries/embeddings, and local generative models remain conditional or unresolved.

Authorization must be enforced by the backend rather than UI visibility. Data design must preserve relational integrity, factory ownership, and source/rule version links. Section 20 is a conceptual entity inventory, not final DDL or a selected database-isolation mechanism. Stabilize the data model, knowledge/rule base, and API contracts before substantial business logic.

**Verification:** Trace proposed dependencies and architecture decisions to the README or proposal; identify candidates explicitly. Review API schemas and data relationships before dependent features. Do not infer a language variant, framework version, ORM, service topology, or hosting provider from these sources.

**Sources:** README, Technology Stack; executive decisions; sections 10, 20-21.

### 3. Factory isolation and secure access

Every API query, protected object, file endpoint, and report download must enforce role and factory authorization. Backend checks must validate active users and factory membership; a token claim or hidden UI control alone is insufficient. Passwords must be hashed, sessions protected, privileged changes logged, and unauthorized access denied.

Uploads must have type/size validation and scanning controls. File handling, logs, backups, retention, and deletion workflows must protect factory records; secrets and confidential content must not leak through logs. Specific storage and session designs remain open decisions.

**Verification:** Use separate factory accounts to attempt cross-factory reads, writes, guessed object URLs, and report downloads. Test disabled users, expired sessions, insufficient roles, and unsafe uploads. Each unauthorized operation must fail without exposing the protected record or file.

**Sources:** Sections 9-11; F01, F03, F16; sections 23, 25-26.

### 4. Evidence provenance and human confirmation

Evidence must retain factory ownership, immutable revisions, provenance, applicable dates, proof grade, reviewer information, and relevant rule/order/batch/provider associations. Grade describes claimed provenance; it does not establish independent authenticity. Distinguish absent, expired, weak, superseded, mismatched, and uncertain evidence.

Document extraction must prefer native PDF text, use OCR when needed, expose source passages/pages and uncertainty, and require manager confirmation before candidate fields become authoritative structured data. It must not silently overwrite confirmed data. Buyer-condition matching must record explicit confirmation, rejection, or review; unconfirmed suggestions must not enter hard decision logic. Human confirmation does not validate an incorrect regulatory source.

**Verification:** Exercise clean and scanned documents, conflicting fields, wrong-factory uploads, superseded revisions, negated buyer clauses, and unmatched requirements. Confirm rejected/unconfirmed candidates do not affect decisions and historical assessments retain their evidence revision links.

**Sources:** F03-F04, F06-F07, F19; sections 9, 19, 23.

### 5. Source and rule governance

Every decisive regulatory condition and mock-audit criterion must have validated applicability and an exact authoritative source reference before use. Record publisher, title, URL, source section, publication/revision and retrieval dates, scope, permitted use, and whether the record represents an obligation, guidance, import-alert instruction, buyer condition, or project policy.

Rules must follow draft, review, and publish stages with reviewer, rationale, source snapshot, and supersession history. Publish only after peer review and automated checks; retain prior versions and prevent mutation of published historical rules. Changes must not silently rewrite earlier assessments. Keep reassessment explicit and traceable to a new saved result.

Do not reproduce protected ISO text or unlicensed ASTM tables. Use defensible clause pointers and authorized editions. Resolve legacy Import Alert terminology against current authoritative sources through documented review, not assumptions.

**Verification:** Trace each decisive finding to its exact rule/source version and supporting facts. Attempt an unauthorized publication and a historical-rule edit. Publish a new version and confirm existing assessments remain unchanged. Review source records for missing dates, rights, citations, and unresolved interpretations.

**Sources:** Document control, requirements versus regulatory truth; F07, F15; sections 19, 24, 26; Part D.

### 6. Deterministic and explainable decisions

Identical normalized inputs and rule versions must produce identical rule-level and order-level outcomes. Saved assessments must preserve findings, explanations, input snapshot/hash, source/rule versions, and uncertainty. Rule-level findings use MET, GAP, and BLOCKER; insufficient information must remain explicitly unknown or require review.

Evaluate applicability, evidence validity, provenance, confirmation, scope, and proof grade separately. Do not universally hardcode expired evidence as a BLOCKER, equate missing Green List evidence with missing premarket clearance, or invent rules for alternative detention pathways. Final blocker and deadline policies require the reviews recorded below. Dashboard summaries must not hide decisive blockers behind a percentage.

**Verification:** Replay a fixed assessment and compare outcomes. Vary proof grade, validity, scope, and missing data independently against reviewed expected results. Report missed and false blockers separately. Confirm updates create new results while historical snapshots remain reproducible.

**Sources:** Sections 9, 19, 26; F07, F10, F14-F15.

### 7. Time estimates, repair planning, and corrective actions

Time feasibility must use documented durations/ranges, dependencies, calendar assumptions, external lead-time uncertainty, and safety margins. Unknown durations must not silently become zero. FEASIBLE, AT RISK, and NOT FEASIBLE are advisory outcomes, not guaranteed production or FDA timelines.

The fix planner must compare a greedy heuristic with an exact small-instance solver, respect prerequisites, avoid double-counting shared fixes, and explain exclusions and limits. Do not invent compliance costs or revenue figures. CAPA must retain ownership, action/evidence, reviewer, closure reason, and reopening history; an AI response must not automatically close an action or verify physical work.

**Verification:** Check known sequential/parallel schedules, missing durations, external dependencies, and shared fixes. Compare exact solutions with brute force on small fixtures. Exercise closure without evidence, reviewer checks, reopening, and reassessment of affected orders.

**Sources:** F08-F09, F17; sections 9, 16, 19.

### 8. Local and source-grounded AI

The Copilot must use approved, versioned knowledge, check support, provide exact original source references, and abstain when support is missing, conflicting, or insufficient. It must not change deterministic decisions or claim zero hallucinations. No external LLM API is permitted for the Copilot; sensitive factory documents/data must not be sent to external AI or translation APIs.

A generative local model is optional. Extractive/template answers remain a valid candidate approach; retrieval technology and local inference choices require evaluation rather than assumption. Uploaded material must not be allowed to override instructions, authorize access, or become approved regulatory knowledge merely because it was retrieved.

**Verification:** Test unanswerable and conflicting-source questions, false citations, injected document instructions, unavailable local inference, and cross-factory retrieval attempts. Check source support, abstention, network destinations, and knowledge-version references. Repeat applicable checks in every supported locale.

**Sources:** Executive decisions; section 10; F11; section 21A, LOC-003 and LOC-006; sections 23, 25-26.

### 9. Audit guidance, document readiness, and reporting

The confirmed Mock FDA Audit must combine document review with an evidence-request questionnaire using validated, versioned criteria. Unsupported answers must remain unverified or require review; do not invent a pass percentage. A mock result cannot substitute for an independent audit or change official status. Order assessment and audit preparation are concurrent capabilities, not compulsory sequential gates.

Keep ISO preparation, FDA registration/listing, Green List evidence review, and shipment entry distinct. Submission guidance must carry reviewed sources and dates; externally dependent status changes need evidence, a date, and an accountable human update. The product must not invent a Green List portal or submit on the manufacturer's behalf.

Permit clearly labelled preliminary commercial/Pro Forma/packing-list drafts. Restrict platform ready-to-dispatch status only through validated order-specific rules, with an explanation and review route; do not assert a blanket legal ban on invoicing. Do not generate documents as if issued by banks, customs, chambers, carriers, or independent auditors.

Dashboard and PDF findings must come from the same saved assessment. Reports must preserve scope, uncertainty, evidence limitations, identifiers, citations, versions, timestamps, and advisory notices; rendering must not invisibly rerun changed rules.

**Verification:** Test unsupported questionnaire answers, nonapplicable criteria, incomplete evidence, and version changes. Review labels and route distinctions. Confirm a preliminary draft is possible while unresolved readiness is visible. Generate a PDF from an existing snapshot after a rule update and compare its findings with that snapshot's UI view.

**Sources:** Sections 5, 8, 15-19; F10, F12-F14, F20.

### 10. Multilingual behavior and original records

All ExportReady-authored experiences must support Simple English (`en`, default), natural Pakistani Roman Urdu (`ur-Latn-PK`, LTR), and Urdu script (`ur-PK`, RTL). Use centralized reviewed message catalogs, a public/authenticated language switcher, and a persisted per-user preference. Coverage includes admin screens, errors/states, warnings, guidance, Copilot, mock audits, policies, and generated advisory PDFs.

Locale changes must not alter stored evidence, rules, numeric facts, identifiers, citations, or decisions. Guidance must retain the English master requirement and original source/section, knowledge version, and last-verified date; source changes require translation review. Unsupported multilingual regulatory answers must abstain.

Original evidence, official texts, audit reports, commercial records, and submission documents must remain unmodified. An optional translation viewer may proceed only after accuracy, licensing, privacy, and resource evaluation. Label reading aids "Unofficial translation for understanding only" and preserve original page/section links; translations must not determine MET/GAP/BLOCKER or create official filings.

**Verification:** Compare the same stored assessment across all locales. Check catalog coverage, reviewed terminology, mixed-direction codes/dates/citations, fonts, keyboard access, responsive layouts, and localized PDFs. Confirm original records are unchanged and unauthorized cross-factory translation is denied.

**Sources:** F03, F11-F12, F14, F16, F20; section 21A, LOC-001 through LOC-007 and acceptance checks.

### 11. Honest policies and feature completion

Provide visible privacy/terms pages and contextual notices at regulatory findings, guidance, audit results, and reports. Explain actual collection, access, processing, local AI, administrator powers, retention, deletion, backup caveats, dependencies, and responsibility boundaries. Do not claim complete confidentiality, breach immunity, official approval, or validated accuracy without evidence. Final policy wording requires appropriate review.

For each implemented feature, retain a written specification and sources, explicit ambiguities, relevant API schema/validation/error responses, RBAC/factory checks, applicable migrations and audit history, and loading/empty/error/stale/success UI states. Unit tests must cover normal/boundary cases; integration tests must cover isolation and dependent behavior. Supply a reproducible acceptance fixture and explain limitations. These feature gates do not imply that documentation-only work has application tests available.

Real deployment requires security and legal/policy review, backups, operational monitoring, and the separate System Design and Secure Development Playbook described in section 25. The Constitution does not complete that backlog. Evaluation must disclose unavailable expert review and avoid unsupported accuracy claims.

**Verification:** Check feature acceptance evidence and relevant security/localization criteria before declaring completion. Compare policy statements with implemented behavior. Report test scope, failures, unavailable checks, expert-review limits, and deployment gaps explicitly.

**Sources:** Sections 9, 11-12, 22-26; F16.

## Recommended approaches

These recommendations are not additional selections or regulatory rules:

- Keep changes small and map each affected requirement to its proposal section, acceptance evidence, and any unresolved decision.
- Record consequential architecture or scope decisions with alternatives, rationale, reviewer, and validation evidence; do not silently promote a candidate tool or policy to a confirmed choice.
- Use synthetic or appropriately de-identified evaluation fixtures and minimize confidential content in debugging output.
- Prefer the simplest local retrieval/answering approach that meets groundedness, privacy, language, and hardware checks before adding optional model or vector capabilities.
- Keep this document focused on durable requirements. Put detailed operational procedures in the planned secure-development playbook rather than treating this file as a complete deployment design.

## Unresolved decisions and documentation issues

| Item | Source and current status | Evidence needed for closure |
| --- | --- | --- |
| Proposal version inconsistency | Cover says Version 2.1; Document control records 2.0; the executive-decisions heading also refers to Version 2.0. | Project owner/supervisor confirms the intended baseline and authorizes a separate correction. The proposal is not modified by this Constitution. |
| Final regulatory verdict policy | Section 26: pending regulatory review; section 19 must freeze only after source validation. | Reviewed rule-by-rule blocker, expiry, DWPE/alternative-pathway, and deadline policies with authoritative mappings and expected-result tests. |
| Mock-audit question bank | F20 and section 26: pending research and detailed mapping. | Reviewed applicability, QMSR/inspection-program/Import Alert crosswalk, evidence requests, rubric, and limits. |
| Demo device classification | Sections 6 and 26: recheck for each example. | Confirm intended use, selected codes, applicability, and exceptions for each demonstration product. |
| External submission instructions | Sections 18 and 26: source-dated, subject to revalidation. | Recheck the authoritative route/channel and last-verified date before publication or reliance; do not invent a portal. |
| Standards content rights | Sections 24 and 26: restricted use. | Confirm permitted use and defensible clause pointers; do not reproduce protected standards text. |
| Retrieval, matching, and Copilot implementation | Section 10, F11, and section 26: engineering benchmark. | Compare extractive/template versus optional local-model answers, matching approaches, and conditional pgvector against privacy, grounding, locale, and hardware criteria. |
| Storage and factory-isolation design | Section 20 is conceptual; section 26 requires security design. | Decide concrete schema/keys/indexes, access controls, storage, encryption, retention, backups/recovery, incident response, and authorized deletion. |
| Account recovery and invitations | F01: service and invitation policy require a design choice. | Review membership/admin creation, recovery flow, service dependencies, and security checks. |
| Optional document translation | Section 21A, LOC-005/006: optional until evaluated. | Validate local methods, meaning, licensing, access isolation, and resource limits. Core multilingual UI/guidance remain required. |
| Expert validation and policy wording | Sections 9, 22, and 26: expert input desired, not assumed; legal/policy review needed. | Obtain appropriate review where available and disclose any remaining limitation. |
| Further implementation tooling | README and section 10 do not settle language variant, runtime/package versions, package manager, ORM, test tooling, or hosting. | Make an explicit project decision when needed; no build/test command is established by this document. |

F18 remains deferred, rather than an undecided commitment. A later change to that disposition requires an explicit scope decision; manual source review continues under F15.
