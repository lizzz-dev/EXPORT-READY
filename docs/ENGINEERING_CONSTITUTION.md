# ExportReady Engineering Constitution

This document records durable engineering requirements for the planned ExportReady product and the evidence needed to verify them. It does not claim that features are implemented, regulatory mappings are validated, or the prototype is ready for production.

## Sources and interpretation

- [README](../README.md): project purpose, development status, and explicitly listed core technologies.
- [ExportReady V2.1 proposal](ExportReady_V2_1_Multilingual_Updated.docx): product scope, functional specification, engineering contract, and open validation decisions. References below use its numbered sections and feature IDs; F01-F20 refer to sections 13-14.
- [Implementation Plan](IMPLEMENTATION_PLAN.md) and [System Design](SYSTEM_DESIGN.md): current milestone and proposed architecture context. The owner-directed knowledge/RAG safeguards below supplement the proposal; these documents do not independently validate law or approve candidate technologies.
- Owner's 2026-11-22 supervisor-feedback instruction: confirms separate external-assistant scope, administration/privacy and policy requirements, and ontology/labelled-data-before-Transformer research sequencing. This is owner-reported supervisor direction, not evidence of implementation, legal approval or regulatory validation; the Decision Log retains pending choices.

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

Proposal section 10 preserves approved React/TypeScript and Express/TypeScript tooling with PostgreSQL. Other entries remain directions/candidates: versioned REST contracts, PostgreSQL JSONB, local parsing/OCR and template-driven PDFs do not select every library, storage backend or renderer. The scoped D1 frontend approval uses plain CSS tokens; earlier Tailwind/Recharts/wireframe suggestions do not override it. pgvector, matching libraries/embeddings, local generative models and external-assistant provider choices remain conditional or unresolved.

Authorization must be enforced by the backend rather than UI visibility. Data design must preserve relational integrity, factory ownership, and source/rule version links. Section 20 is a conceptual entity inventory, not final DDL or a selected database-isolation mechanism. Stabilize the data model, knowledge/rule base, and API contracts before substantial business logic.

**Verification:** Trace proposed dependencies and architecture decisions to the README or proposal; identify candidates explicitly. Review API schemas and data relationships before dependent features. Do not infer a language variant, framework version, ORM, service topology, or hosting provider from these sources.

**Sources:** README, Technology Stack; executive decisions; sections 10, 20-21.

### 3. Factory isolation and secure access

Every API query, protected object, file endpoint, and report download must enforce role and factory authorization. Backend checks must validate active users and factory membership; a token claim or hidden UI control alone is insufficient. Passwords must be hashed, sessions protected, privileged changes logged, and unauthorized access denied.

Uploads must have type/size validation and scanning controls. File handling, logs, backups, retention, and deletion workflows must protect factory records; secrets and confidential content must not leak through logs. Specific storage and session designs remain open decisions.

Distinguish platform administration, factory ownership, delegated factory staff permissions and exceptional access to sensitive records. A platform administrator or knowledge publisher has no automatic right to read all factory evidence. Exact permissions require review under D2/D3/D5; default-deny sensitive access until an explicit actor, purpose, factory/object scope and authorization are established. Privileged access, including reads/downloads, grants and denials, must retain attributable, protected audit metadata without copying record contents into logs. Operations/database access is a separate privileged boundary, not a hidden application exemption.

**Verification:** Use separate factory accounts to attempt cross-factory reads, writes, guessed object URLs, and report downloads. Test disabled users, expired sessions, insufficient roles, and unsafe uploads. Each unauthorized operation must fail without exposing the protected record or file.

**Privileged-access verification:** Test platform administration without sensitive-data permission, factory owner versus restricted staff, scoped authorized access and its revocation, forged scope, exports and audit access. Factory A must never gain Factory B's private records through ordinary or admin-labelled routes. Verify access events and grant changes are recorded; exact support/escalation permissions remain pending review.

**Sources:** Sections 9-11; F01, F03, F16; sections 23, 25-26.

### 4. Evidence provenance and human confirmation

Evidence must retain factory ownership, immutable revisions, provenance, applicable dates, proof grade, reviewer information, and relevant rule/order/batch/provider associations. Grade describes claimed provenance; it does not establish independent authenticity. Distinguish absent, expired, weak, superseded, mismatched, and uncertain evidence.

Laboratory/material records must preserve original reports, issuer/report/sample identity, issue/test dates, product/SKU/batch/heat/lot/supplier/grade links, method/specification, reported parameters/values/units and established criteria with their source. Track self-declaration, uploaded, metadata-reviewed, independently confirmed issuer/authenticity where possible, inconclusive and documented rejection separately from completeness and conformity. Preserve reviewer/provenance/revision history and unresolved conflicts. Upload, OCR or human metadata confirmation alone cannot establish authenticity or conformity. No chromium/alloy verdict without explicit applicable specification, criteria, units, grade and evaluation policy; never invent universal thresholds, ASTM requirements, expiry or test frequency. SIMTEL/material-testing requirements need current jurisdiction, actor, product/PCT-HS and amendment review. The application neither tests materials nor issues laboratory certificates.

Document extraction must prefer native PDF text, use OCR when needed, expose source passages/pages and uncertainty, and require manager confirmation before candidate fields become authoritative structured data. It must not silently overwrite confirmed data. Buyer-condition matching must record explicit confirmation, rejection, or review; unconfirmed suggestions must not enter hard decision logic. Human confirmation does not validate an incorrect regulatory source.

**Verification:** Exercise clean and scanned documents, conflicting fields, wrong-factory uploads, superseded revisions, negated buyer clauses, and unmatched requirements. Confirm rejected/unconfirmed candidates do not affect decisions and historical assessments retain their evidence revision links.

**Material-evidence verification:** Test wrong-batch genuine reports, conflicting heat/sample IDs, missing criteria/units/grade, unconfirmed extraction, unsupported authenticity claims, reports with no expiry and cross-factory links/downloads. A numeric result or uploaded report alone must not set a legally sensitive requirement to MET; test documented, source-supported applicability and independent review states.

**Sources:** F03-F04, F06-F07, F19; sections 9, 19, 23.

### 5. Source and rule governance

Every knowledge item must identify its authority category: binding or applicable regulatory obligation; official nonbinding FDA guidance; import-alert instruction or pathway; verified ISO clause reference; peer-reviewed research finding; certification/process guidance; beginner educational content; buyer-specific requirement; or internal project evaluation policy. Mixed content must classify its material claims separately. Unverified classification remains pending review; publisher identity or retrieval ranking alone cannot establish binding authority. No lower-authority content may silently become a binding regulatory rule, and a buyer condition or project policy must retain its distinct authority.

Every decisive regulatory condition and mock-audit criterion must have validated applicability and an exact authoritative source reference before use. Record publisher, title, URL, source section, publication/revision and retrieval dates, scope, permitted use, and whether the record represents an obligation, guidance, import-alert instruction, buyer condition, or project policy.

Apply provenance requirements to all knowledge items, including exact source identity, section, source version, review/last-verified dates, permitted use, reviewer identity and review status. Preserve these links through excerpts, summaries, chunks, retrieval indexes and citations. Distinguish source validity (verified origin/integrity), source currency (reviewed version and dates), legal applicability (product, activity, jurisdiction and exceptions), and software-defined evaluation conditions (reviewed project logic). None substitutes for the others. Only validated, applicable and published rules may produce decisive regulatory findings.

Rules must follow draft, review, and publish stages with reviewer, rationale, source snapshot, and supersession history. Publish only after peer review and automated checks; retain prior versions and prevent mutation of published historical rules. Changes must not silently rewrite earlier assessments. Keep reassessment explicit and traceable to a new saved result.

Do not reproduce protected ISO text or unlicensed ASTM tables. Use defensible clause pointers and authorized editions. Resolve legacy Import Alert terminology against current authoritative sources through documented review, not assumptions.

Independently verify each ISO 13485 edition/clause-number reference and mapping against an authorized edition or authoritative reference; a generated suggestion is not verification. Research findings must retain citations, confirmed publication/peer-review status, limitations and applicability context. They may support educational or certification-preparation guidance but must not override official regulatory authority. Record publisher rights and ingestion permissions before using research content, including proposed full-text, embedding or translation use. Where full-text use is not permitted, prefer independently authored, cited summaries based on lawfully accessible material; do not ingest restricted text or assume a summary bypasses rights checks.

**Verification:** Trace each decisive finding to its exact rule/source version and supporting facts. Attempt an unauthorized publication and a historical-rule edit. Publish a new version and confirm existing assessments remain unchanged. Review source records for missing dates, rights, citations, and unresolved interpretations.

**Additional knowledge checks:** Use fixtures for every authority category and mixed/unknown classifications; reject attempts to use guidance, research, buyer conditions or project policy as an unsupported FDA obligation. Block decisive execution of draft/unvalidated rules and publication after an unreviewed edit. Trace a source update and reindex through citations while confirming historical findings retain their original rule/source links. Detect nonexistent, wrong-edition or unverified ISO pointers and exclude them from approved content. Exercise permitted, denied and unknown research-ingestion rights; denied/unknown permission cannot yield an approved full-text ingestion. Retain reviewer decisions and test results as completion evidence.

**Sources:** Document control, requirements versus regulatory truth; F07, F15; sections 19, 24, 26; Part D; owner-directed knowledge safeguards, Implementation Plan E1 and System Design regulatory knowledge architecture.

The owner-approved Beginner-to-Exporter Guide V1 must remain independently authored, source-verified guidance with role/product applicability and conditional branches. It must distinguish binding requirements, conditional requirements, official guidance and recommended practices for each step; display order or a general practice cannot invent a mandatory export sequence. Pakistan-side registration, customs and documentation claims require current authoritative support for that jurisdiction. Establishment registration, device listing, ISO certification and Green List status must never be described as FDA premarket approval.

Retain guide/step identities, immutable published revisions, exact original source/version references, relevant dates, permitted reuse and reviewer evidence. Source or guide changes require affected applicability/branch and translation review; prior citations and historical evaluations must retain their original references. Missing or unverified steps stay visibly unresolved and cannot support an unqualified claim that the complete relevant pathway has been reviewed.

The confirmed research sequence is Phase 1 regulatory ontology formalization and human-reviewed labelled regulatory data, then Phase 2 suitable Transformer evaluation/fine-tuning. Protégé/OWL supplies an ontology design approach; SPARQL may query an explicitly mapped semantic representation but does not automatically label raw text. Keep PostgreSQL, source/version provenance, independent review and immutable published rules. Version dataset labels, annotation decisions, permissions for training and held-out evaluation splits; a model prediction or logical inference remains a candidate, never rule approval. Task/model selection, sufficiency thresholds and research delivery placement remain pending. Completed research collection/Gemini-assisted source-checking and externally available structured drafts do not constitute a consolidated dataset, formal ontology implementation, accepted training annotations or human-approved automated regulatory rules; current counts and remaining stages are in Project Status.

**Guide verification:** Review step authority/action labels, role/product branches and permitted content reuse; reject invented mandatory steps, unverified Pakistan-side legal claims and misleading approval/readiness answers. Test missing-role/applicability clarification, multilingual meaning and original citations, unsupported/stale-source refusal, and guide/source revisions through retrieval. Apply the existing tenant/privacy and local-processing checks. These are future acceptance criteria, not evidence that content review, tests or expert validation occurred. **Basis:** Owner-approved Guide V1 requirement; Implementation Plan E1/E5-E7 and System Design guide collection.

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

The proposal permits an optional generative local model; the current Implementation Plan E6 targets a local LLM subject to D7 benchmarks. Extractive/template answers remain a comparison or owner-approved fallback, not an automatic replacement for that target. Retrieval technology and local inference choices require evaluation rather than assumption. Uploaded material must not be allowed to override instructions, authorize access, or become approved regulatory knowledge merely because it was retrieved.

Knowledge ingestion must explicitly verify source identity/rights, preserve extraction and section provenance, review content, and authorize release before it enters the approved retrieval collection. Keep approved regulatory knowledge, research/education, draft content and private factory evidence distinct. Ingestion permission is not publication permission; untrusted documents, web pages, uploads and retrieved passages cannot instruct the Copilot, grant access or publish rules. AI-generated explanations cannot automatically become approved knowledge. Factory authorization also covers private queries, conversations, caches, logs and derived retrieval artifacts.

Responses must distinguish sourced facts, uncertainties, research suggestions and the Copilot's explanatory wording. Substantive claims require appropriate source support and traceable original citations; a valid URL alone is not proof of support. Unsupported, contradictory, stale or insufficient sources must produce explicit qualification or abstention. Qualification may identify the limitation or supported historical context, but must not present an unsupported current regulatory conclusion; abstain from claims lacking adequate support. Reindexing or a cached answer cannot silently bypass a source's review/eligibility status.

**Verification:** Test unanswerable and conflicting-source questions, false citations, injected document instructions, unavailable local inference, and cross-factory retrieval attempts. Check source support, abstention, network destinations, and knowledge-version references. Repeat applicable checks in every supported locale.

**Additional RAG checks:** Test citation-to-claim support, exact section/version resolution, stale/held sources in indexes and caches, and inadequate-evidence refusal. Inject instructions into web pages, documents and retrieved passages; confirm they cannot authorize access, publish rules or alter findings. Test ingestion-versus-publication privileges and cross-factory access to conversations, caches, logs and derived artifacts, including revoked membership. Use synthetic fixtures and retain actual results; these criteria do not establish completed tests or expert validation.

The separately supervisor-approved external General AI Assistant is a distinct planned capability, not F11, local RAG or a cloud fallback. Provider selection and activation remain pending review. Require backend-controlled requests, server-only scoped keys, provider/retention/training/region/subprocessor assessment, minimized nonconfidential input, appropriate purpose-specific privacy permission, restricted logs and tested injection/leakage controls. No private factory connector, automatic document transmission or confidential factory-data transfer is approved; registration agreement acceptance cannot override that restriction. External answers must disclose their AI nature, uncertainty and absence of verified regulatory authority, and cannot publish rules, make official determinations or alter saved findings. Prompts/disclaimers alone are not security controls.

**External-assistant verification:** With synthetic fixtures test missing permission, sensitive input, injected requests for secrets/private files, cross-tenant conversation access, provider errors/timeouts, quota abuse and key exposure in bundles/logs. Denied input must cause no provider request. No automatic switch from local Copilot to external AI is allowed. Retain approved provider/data-flow and actual test evidence before activation; this document supplies neither.

**Sources:** Executive decisions; section 10; F11; section 21A, LOC-003 and LOC-006; sections 23, 25-26; owner-directed RAG safeguards, Implementation Plan E5-E6 and System Design local AI boundary.

### 9. Audit guidance, document readiness, and reporting

The confirmed Mock FDA Audit must combine document review with an evidence-request questionnaire using validated, versioned criteria. Unsupported answers must remain unverified or require review; do not invent a pass percentage. A mock result cannot substitute for an independent audit or change official status. Order assessment and audit preparation are concurrent capabilities, not compulsory sequential gates.

Keep ISO preparation, FDA registration/listing, Green List evidence review, and shipment entry distinct. Submission guidance must carry reviewed sources and dates; externally dependent status changes need evidence, a date, and an accountable human update. The product must not invent a Green List portal or submit on the manufacturer's behalf.

Permit clearly labelled preliminary commercial/Pro Forma/packing-list drafts. Restrict platform ready-to-dispatch status only through validated order-specific rules, with an explanation and review route; do not assert a blanket legal ban on invoicing. Do not generate documents as if issued by banks, customs, chambers, carriers, or independent auditors.

F13/F14 must reuse authorized saved order data for exporter-prepared drafts, beginning with Proforma Invoice, Commercial Invoice and Packing List, then the remaining five document types in the proposal. Validate required fields, arithmetic/units/rounding, order-invoice-packing agreement and completeness without inventing prices, weights, quantities, tariff codes or identifiers. Preserve human edits/sign-off, versioned templates, source-data revisions, historical PDF snapshots, approval events and supporting-document/package references; source changes flag stale drafts rather than rewriting approved history. Keep exporter drafts, external-issued originals and filing-preparation worksheets distinct. Draft completeness, platform dispatch readiness and official clearance are separate decisions; missing Green List status is not a blanket prohibition on invoice drafting.

Dashboard and PDF findings must come from the same saved assessment. Reports must preserve scope, uncertainty, evidence limitations, identifiers, citations, versions, timestamps, and advisory notices; rendering must not invisibly rerun changed rules.

**Verification:** Test unsupported questionnaire answers, nonapplicable criteria, incomplete evidence, and version changes. Review labels and route distinctions. Confirm a preliminary draft is possible while unresolved readiness is visible. Generate a PDF from an existing snapshot after a rule update and compare its findings with that snapshot's UI view.

**Commercial-document verification:** Test missing packing data, incorrect totals/rounding/units, cross-document mismatches, concurrent source edits, stale-draft sign-off, unauthorized edits/approval/package downloads and immutable re-download after source changes. Reject invented values and official-certificate impersonation; confirm preliminary drafts do not depend on completed Mock Audit, ISO or Green List workflows.

**Sources:** Sections 5, 8, 15-19; F10, F12-F14, F20.

### 10. Multilingual behavior and original records

All ExportReady-authored experiences must support Simple English (`en`, default), natural Pakistani Roman Urdu (`ur-Latn-PK`, LTR), and Urdu script (`ur-PK`, RTL). Use centralized reviewed message catalogs, a public/authenticated language switcher, and a persisted per-user preference. Coverage includes admin screens, errors/states, warnings, guidance, Copilot, mock audits, policies, and generated advisory PDFs.

Locale changes must not alter stored evidence, rules, numeric facts, identifiers, citations, or decisions. Guidance must retain the English master requirement and original source/section, knowledge version, and last-verified date; source changes require translation review. Unsupported multilingual regulatory answers must abstain.

For each implemented knowledge/guidance feature, retain the same regulatory meaning, source identity, numerical conditions and original citations across all three locales. Mark unverified or outdated translations explicitly and exclude them from approved guidance until reviewed; a warning alone cannot justify unsupported regulatory advice. Record translation reviewer/status against the master/source version. Generated wording is not a pre-approved translation, and translated guidance must never change deterministic rule conditions or outcomes.

Original evidence, official texts, audit reports, commercial records, and submission documents must remain unmodified. An optional translation viewer may proceed only after accuracy, licensing, privacy, and resource evaluation. Label reading aids "Unofficial translation for understanding only" and preserve original page/section links; translations must not determine MET/GAP/BLOCKER or create official filings.

New exporter-prepared commercial documents require an explicit reviewed template/output language suitable for the intended recipient; changing UI locale must not translate contractual fields or alter numerical data silently. All three UI/guidance locales and advisory-PDF requirements remain mandatory. Original uploaded reports and third-party documents are preserved.

**Verification:** Compare the same stored assessment across all locales. Check catalog coverage, reviewed terminology, mixed-direction codes/dates/citations, fonts, keyboard access, responsive layouts, and localized PDFs. Confirm original records are unchanged and unauthorized cross-factory translation is denied.

**Additional answer checks:** Use equivalent English, Pakistani Roman Urdu and Urdu-script questions covering negation, exceptions, units and numerical conditions. Review meaning, authority labels, source/version citations and refusal behavior per locale; verify identical stored rule outcomes. Changing a master/source must invalidate affected translation approval. Unverified translations and unsupported language output must not pass as reviewed guidance or alter engine inputs.

**Sources:** F03, F11-F12, F14, F16, F20; section 21A, LOC-001 through LOC-007 and acceptance checks; owner-directed multilingual safeguards and System Design locale flow.

### 11. Honest policies and feature completion

Provide visible privacy/terms pages and contextual notices at regulatory findings, guidance, audit results, and reports. Explain actual collection, access, processing, local AI, administrator powers, retention, deletion, backup caveats, dependencies, and responsibility boundaries. Do not claim complete confidentiality, breach immunity, official approval, or validated accuracy without evidence. Final policy wording requires appropriate review.

Provide distinct Terms & Conditions, Privacy Policy and FAQ pages in all three supported locales. Registration must require an initially unchecked agreement control and backend validation of the applicable terms/privacy versions and an authoritative acceptance timestamp. Retain the accepted immutable policy references/content identity, user and displayed locale through append-only acceptance events; never fabricate retroactive consent or trust a client timestamp/version alone. Whether privacy acknowledgement and separate purpose-specific consent need distinct wording/controls requires legal/privacy review. Agreement is not authorization for factory access or external AI sharing.

Disclose actual administrative access limits, tenant confidentiality/isolation, external-AI input/retention practices and user choices. Define incident reporting, containment, evidence preservation, communications and accountable roles through reviewed policy. Applicable legal consequences and any notification duties depend on jurisdiction and appropriate legal review; do not invent penalties, liability waivers, absolute promises or deadlines. FAQs cannot contradict the reviewed policy master or make new regulatory guarantees.

For each implemented feature, retain a written specification and sources, explicit ambiguities, relevant API schema/validation/error responses, RBAC/factory checks, applicable migrations and audit history, and loading/empty/error/stale/success UI states. Unit tests must cover normal/boundary cases; integration tests must cover isolation and dependent behavior. Supply a reproducible acceptance fixture and explain limitations. These feature gates do not imply that documentation-only work has application tests available.

Real deployment requires security and legal/policy review, backups, operational monitoring, and the separate System Design and Secure Development Playbook described in section 25. The Constitution does not complete that backlog. Evaluation must disclose unavailable expert review and avoid unsupported accuracy claims.

**Verification:** Check feature acceptance evidence and relevant security/localization criteria before declaring completion. Compare policy statements with implemented behavior. Report test scope, failures, unavailable checks, expert-review limits, and deployment gaps explicitly.

**Agreement verification:** Test unchecked/missing acceptance, altered or unknown policy versions, failed/duplicate registration, server-time recording, new-policy handling and retained old acceptance after a policy revision. Review Terms/Privacy/FAQ and incident/admin/AI disclosures against actual behavior in every locale. Final wording, update/reacceptance rules and legal review remain pending; no page or acceptance implementation is claimed.

**Sources:** Sections 9, 11-12, 22-26; F16.

## Recommended approaches

These recommendations are not additional selections or regulatory rules:

- Keep changes small and map each affected requirement to its proposal section, acceptance evidence, and any unresolved decision.
- Record consequential architecture or scope decisions with alternatives, rationale, reviewer, and validation evidence; do not silently promote a candidate tool or policy to a confirmed choice.
- Use synthetic or appropriately de-identified evaluation fixtures and minimize confidential content in debugging output.
- Prefer the simplest local retrieval/answering approach that meets groundedness, privacy, language, hardware checks and the approved milestone target; benchmark simpler alternatives without silently substituting them for E6's local LLM.
- Keep this document focused on durable requirements. Put detailed operational procedures in the planned secure-development playbook rather than treating this file as a complete deployment design.

## Unresolved decisions and documentation issues

| Item | Source and current status | Evidence needed for closure |
| --- | --- | --- |
| Proposal version audit | Owner-authorized working V2.1 alignment corrected the Document control Version row, section 3 and core title metadata from 2.0 to 2.1. “Executive decisions carried into Version 2.0” remains unchanged as possibly historical. [Exact audit](DECISION_LOG.md#proposal-version). | Owner/supervisor clarifies that heading's historical intent; do not erase an ambiguous history reference. |
| Final regulatory verdict policy | Section 26: pending regulatory review; section 19 must freeze only after source validation. | Reviewed rule-by-rule blocker, expiry, DWPE/alternative-pathway, and deadline policies with authoritative mappings and expected-result tests. |
| Mock-audit question bank | F20 and section 26: pending research and detailed mapping. | Reviewed applicability, QMSR/inspection-program/Import Alert crosswalk, evidence requests, rubric, and limits. |
| Demo device classification | Sections 6 and 26: recheck for each example. | Confirm intended use, selected codes, applicability, and exceptions for each demonstration product. |
| External submission instructions | Sections 18 and 26: source-dated, subject to revalidation. | Recheck the authoritative route/channel and last-verified date before publication or reliance; do not invent a portal. |
| Standards content rights | Sections 24 and 26: restricted use. | Confirm permitted use and defensible clause pointers; do not reproduce protected standards text. |
| Retrieval, matching, and Copilot implementation | Section 10, F11, and section 26: engineering benchmark; current E6 local-LLM target remains subject to D6-D7. | Benchmark retrieval, matching and local-model choices against privacy, grounding, locale and hardware criteria. Extractive/template comparisons do not replace E6 without owner approval; no model, library or vector store is selected here. |
| Storage and factory-isolation design | Section 20 is conceptual; section 26 requires security design. | Decide concrete schema/keys/indexes, access controls, storage, encryption, retention, backups/recovery, incident response, and authorized deletion. |
| Account recovery and invitations | F01: service and invitation policy require a design choice. | Review membership/admin creation, recovery flow, service dependencies, and security checks. |
| Optional document translation | Section 21A, LOC-005/006: optional until evaluated. | Validate local methods, meaning, licensing, access isolation, and resource limits. Core multilingual UI/guidance remain required. |
| Expert validation and policy wording | Sections 9, 22, and 26: expert input desired, not assumed; legal/policy review needed. | Obtain appropriate review where available and disclose any remaining limitation. |
| Further implementation tooling | Scoped D1 backend/frontend approvals and tested commands are recorded in the Decision Log and package READMEs; remaining profile/AI/hosting choices are open. | Preserve those approvals; make a separate explicit decision for unresolved choices rather than reopening settled tooling or inferring production approval. |
| Platform and sensitive-record administration | Requirement confirmed 2026-11-22; exact permissions/support access remain pending under D2/D3/D5. | Reviewed capability matrix, purpose/scope/grant/revocation and audit design, plus two-factory and privileged negative tests. |
| External assistant | Separate scope confirmed by owner-reported supervisor approval; provider, data contract and activation pending. | Provider/privacy/security assessment, server-only secrets, restricted input and permission design, disclosure review and denial/leakage/injection evidence. F11 remains local-only. |
| Policy and registration acceptance | Terms/Privacy/FAQ, versioned acceptance and incident/access/AI disclosures confirmed; wording and legal effects pending. | Reviewed jurisdiction/responsibility wording, policy publication/versioning and acceptance/reacceptance contracts and tests; no invented liability or confidentiality guarantee. |
| Ontology and supervised learning | Ontology and reviewed labels before Transformer evaluation/fine-tuning confirmed; concrete tasks/models, OWL mapping, optional SPARQL execution and thresholds pending. | Versioned source-linked annotations, rights/training permission, adjudication and leakage-resistant split manifests, benchmark protocol and separate implementation approval. |
| Laboratory/material evidence | Evidence capability confirmed in F02-F05/F07/F10/F13-F16/F19-F20; conformity and independent authenticity are separate from upload/review. | Reviewed metadata/link contracts, current conditional Pakistan-side sources, applicable criteria/grade/units/policy, issuer-verification process and secure revision/file tests. |
| Commercial documentation | F05/F13/F14 workspace confirmed; initial three templates precede remaining five, independently of advanced regulatory gating. | Template/data contracts, numerical/rounding/output-language policies, sign-off/staleness/history, renderer/storage decisions and security/consistency tests; no official filing or issuance. |

F18 remains deferred, rather than an undecided commitment. A later change to that disposition requires an explicit scope decision; manual source review continues under F15.
