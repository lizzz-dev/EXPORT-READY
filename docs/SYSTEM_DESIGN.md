# ExportReady System Design

Status: proposed design aligned to the approved seven-week evaluation TARGET scope. Confirmed requirements below come from existing sources; component layout, request flows, and conceptual data arrangements remain recommendations pending the Implementation Plan's decisions. This document guides the knowledge-base and schema sprint; it does not implement features, approve regulatory rules, select every library, or establish production readiness.

Alignment reviewed 2026-11-22 against merged PR #4/#5 and the owner's supervisor-feedback instruction. Verified existing source implements the loopback-only synthetic KB registry/ontology read slice (12 `kb` tables) and React/TypeScript Knowledge Explorer with three locales/RTL. The remaining flows below are planned; authentication, tenant/private records, policy acceptance, both assistants, OWL/SPARQL and training are not implemented. Scoped D1 tooling approvals remain valid; see [current evidence](PROJECT_STATUS.md).

## Sources and confirmed requirements

Read [repository instructions](../AGENTS.md), the [README](../README.md), the [Engineering Constitution](ENGINEERING_CONSTITUTION.md), the latest [Implementation Plan](IMPLEMENTATION_PLAN.md), and the [original proposal](ExportReady_V2_1_Multilingual_Updated.docx). Proposal citations below use section numbers and feature IDs from sections 13-14. E0-E7, M0-M17 and D1-D8 retain their meanings from the Implementation Plan; no new milestone or decision IDs are introduced here.

| Confirmed requirement | Source |
| --- | --- |
| Core technologies are React, Node.js/Express, PostgreSQL, and Python services for approved AI features. Other tools in the proposal's selected/candidate table are not all finalized selections. | README Technology Stack; proposal section 10; Constitution section 2 |
| Backend role, active-user, factory-membership, object, and file authorization must protect each factory's records. UI restrictions or token claims alone are insufficient. | F01, F16; sections 9, 23; Constitution section 3 |
| Evidence revisions, provenance, reviewer confirmation, and source/rule/assessment history must remain traceable. Extraction and buyer-rule suggestions need human confirmation. | F03-F07, F15; sections 19-20 |
| Decisions are deterministic for identical normalized inputs and versions; unknowns remain visible. Legal thresholds and blocker policies require source validation. | F07; sections 9, 19, 24, 26 |
| Copilot uses approved sources, citations, and abstention; it cannot change decisions. No external LLM API for Copilot or confidential factory data/documents sent to external AI/translation APIs. | F11; section 21A LOC-003/006 |
| English, Roman Urdu, and Urdu-script RTL cover all authored experiences and advisory PDFs without changing original records or outcomes. | Section 21A LOC-001 through LOC-007 |
| Dashboard and PDF findings use the same saved assessment. Mock audits and submission guidance remain advisory; official decisions/submissions stay external. | F10, F12-F14, F20; sections 5, 8, 18 |

Scope remains the proposal's initial U.S. surgical-instrument demonstration. F18 automation, full ERP, UDI laser simulation, and unlicensed ASTM verdicts remain excluded/deferred as documented; no new regulatory conclusion is introduced here. (Sections 6, 13, 26; Constitution section 1.)

## Seven-week scope and architectural sequencing

The first release must be an extensible slice of the real application with synthetic evaluation data, persisted records and tested backend behavior. Target approximately 25 individually source-verified requirements for the agreed reusable, non-sterile, manually operated surgical scissors and forceps scope; intended use, classification, exceptions and coverage require review per exemplar. This count is neither complete regulatory coverage nor proof of the university's 30% implementation requirement. Chapters 1-6 and measured acceptance evidence run in parallel under E7/D8.

E1/E5/E6 target reviewed knowledge on FDA basics, QMSR, Import Alert 76-01, relevant Green List procedures, registration/listing guidance, selected surgical instruments and beginner explanations. Separately reviewed ISO preparation, manufacturing guidance and later academic papers extend educational coverage. These are topics to validate against exact sources, not regulatory conclusions or authorization to implement the later workflow assistants.

The approved Beginner-to-Exporter Guide V1 makes an independently authored, reviewed starter manual an explicit E1/E5/E6 deliverable, with E7 acceptance evidence. Its role/product-dependent Pakistan-to-U.S. content does not add a personalized progress interface, Mock FDA Audit or filing workflow to this milestone. The owner now reports supervisor approval of a separate external General AI Assistant; its provider, privacy/security implementation and delivery placement remain pending. The official-filing exclusion and local F11/E6 boundary remain in force.

| Evaluation checkpoint | Design responsibility and actual prerequisites |
| --- | --- |
| E0 | Preserve scoped D1 backend/frontend approvals; review remaining contracts, D2-D3, administration/acceptance and source/ontology/label/chunk/version models. Only dependent work waits on pending decisions. |
| E1 | Source library, rule semantics, ISO clause pointers and governed publication. Inventory starts independently; privileged application operations need E2 security and the applicable D5 source/rule gate. |
| E2 | First secure profile slice, authentication/logout, roles, active membership and three-language UI; depends on E0 first-build contracts and D1-D3. |
| E3 | Evidence Vault V1 and Order Intake V1 after E2; D4 governs uploads, and E1 reviewed references support manually confirmed mappings. |
| E4 | Initial deterministic assessments, Findings Dashboard and Rule Explorer over E3 records and reviewed E1 rules; D5 closes the policies used, not every future policy. |
| E5 | Approved-source ingestion, evaluated embeddings and versioned retrieval after E0 models, an approved E1 knowledge subset and D6 selection; E2 protects exposed endpoints. |
| E6 | Working local multilingual RAG with a local LLM after E5, E2 and D7 benchmarks. It does not require M13 Mock FDA Audit or M14 ISO/Green List workflows. |
| E7 | Integrated synthetic workflows, security/regulatory/RAG/locale evidence and academic deliverables; completion follows actual passed requirements, not architecture diagrams. |

E6 targets local LLM inference subject to hardware, language and groundedness benchmarks; the Constitution preserves the proposal's optional-generative history while following that target. No model/runtime is selected here; replacing the target requires owner approval. Reviewed knowledge subsets may progress before all target rules or unrelated policies. The supervisor's Phase 1 ontology/reviewed labels → Phase 2 Transformer evaluation/fine-tuning sequence governs that research track; neither training nor pending dataset consolidation is a prerequisite for independent auth/onboarding design or every RAG experiment. All four collection/source-checking streams are reported complete externally; their research files are not yet ingested into the regulatory KB.

Keep the complete M0-M17 backlog: advanced OCR (M11), buyer NLP (M12), time-based verdicts (M9), fix planning (M10), ISO/Green List workflows (M14), Mock FDA Audit (M13), lightweight CAPA (M8), document generation/gating (M16), batch/steel traceability and minimal providers (M7), reports (M6/M17) and advanced Copilot (M15). Model their stable reference boundaries now; build their workflows and migrations only when their increments are authorized. Knowledge ingestion is separate from private evidence OCR, and answering an ISO question does not implement the ISO roadmap.

## Proposed component boundaries

Recommend one React client and one modular Express application initially, with PostgreSQL and private file storage behind backend interfaces. These are logical boundaries, not a requirement for separate deployments or a finalized repository layout. Add local Python processing only when its feature is built and evaluated.

```mermaid
flowchart LR
  UI[React UI and locale catalogs] --> API[Express authorization and domain services]
  API --> Factory[Identity profiles evidence and orders]
  API --> Governance[Source and rule governance]
  API --> Assessment[Deterministic assessment service]
  API --> Copilot[Copilot orchestration and response checks]
  API -. separately gated planned capability .-> External[External assistant input and permission gateway]
  External -. approved nonconfidential request only .-> Provider[External provider pending selection]
  Factory --> DB[PostgreSQL records and immutable versions]
  Factory --> Files[Private factory file adapter]
  Governance --> DB
  Governance --> Sources[Permitted source snapshots]
  Governance --> Ingestion[Local knowledge processing]
  Ingestion --> Index[Versioned approved retrieval index]
  Copilot --> Index
  Copilot --> Model[Local inference adapter]
  Copilot --> DB
  Assessment --> DB
  API -. later .-> Reports[PDF rendering from saved snapshots]
  Reports --> DB
```

| Boundary | Proposed responsibility and access |
| --- | --- |
| React client | Forms, locale/RTL, review confirmations, and saved-result views. Sends intent to APIs; cannot authorize access or calculate authoritative verdicts. |
| Identity and factory services | Sessions, membership checks, profile/product/provider records, user locale, and audit events. Shared authorization guards run before domain operations. |
| Evidence and order services | Private-file metadata/revisions, review events, orders, confirmed conditions, and lean batch links. Reject cross-factory associations. |
| Knowledge and rule governance | Source acquisition/review, exact sections, authored rule/guidance versions, rights, publication and supersession. Controls approved retrieval releases; model output cannot publish. Shared knowledge authority is separate from factory membership. |
| Assessment services | Select reviewed rule versions and apply deterministic conditions to confirmed facts/evidence; save findings and input history. Time/fix planning, CAPA and mock-audit snapshots extend this boundary later. No embedding similarity or generated answer is a decision input. |
| Guidance and output services | Source-dated roadmaps, packet/status records, dashboard views, labelled document drafts, and PDFs derived from authorized saved records. No official filing integration. |
| Local processing helpers | E5 source extraction/chunking/embeddings and E6 local inference behind narrow adapters; private document OCR and buyer matching are later increments. Receive only authorized job inputs, scoped storage access and resource limits; no general database credentials or direct browser endpoint. |
| Copilot orchestration | Authorize query/context, select an approved index, retrieve and select evidence, call local inference, verify support/citations and return an answer or abstention. Cannot write rules, assessments, factory facts or official statuses. |
| External assistant gateway, planned | Separate backend-controlled provider adapter with server-only credentials, nonconfidential input/permission checks and restricted egress/logging. No access to tenant evidence, Copilot context/index or business writes; no provider is selected. |

Proposal basis: section 10, sections 15-21, F01-F20 excluding deferred F18. Libraries, process/worker arrangements, queues, and hosting are not selected by this diagram.

## Proposed authorization and factory isolation

For each protected factory request (global platform/knowledge operations require their separately reviewed capability checks and grant no tenant access):

1. Validate the session and reload active user/membership state; an expired, disabled, or revoked account fails closed.
2. Resolve the requested factory against membership on the server. A client-supplied factory ID is a selector, never authority.
3. Authorize the operation and load the object within that factory scope. Rule-publication permission does not automatically grant access to private factory evidence.
4. Validate input and related-object ownership, then execute a scoped database operation. Record actor, factory, action, and relevant record/version identifiers for auditable changes without logging secrets or document bodies.

Recommend shared-schema factory ownership plus mandatory service/repository scoping and database constraints preventing cross-factory relationships. Row-level security is an additional option to evaluate, not an approved choice or substitute for backend checks. No unscoped tenant-data query should be reachable through an API or helper. The session mechanism and this isolation approach require decisions D2-D3 in the [implementation plan](IMPLEMENTATION_PLAN.md#first-build-decisions-pending-approval).

From the first slice, test two factories, guessed IDs, forged factory selection, disallowed roles, revoked membership, and invalid sessions on reads and writes. Parameterize SQL; apply input limits and secret redaction. If cookie sessions are approved, include CSRF/origin protection and secure cookie settings. (F01, F16; sections 9, 23, 25.)

### Platform administration and sensitive factory access

The following are distinct capabilities, not selected role names or implemented grants. D2/D3 must review the exact permission matrix; D5 separately controls knowledge publication.

| Actor/capability | Planned boundary |
| --- | --- |
| Platform administration | Account/platform operations and explicitly granted knowledge functions. No implicit all-factory evidence, order, conversation or export access. |
| Factory ownership | Control of the authorized factory's profile and delegated membership/actions under reviewed policy; cannot grant platform privileges or another factory's access. Ownership transfer/provisioning remain design decisions. |
| Factory staff | Only explicitly delegated functions/objects within active membership; no self-escalation or automatic owner powers. |
| Authorized sensitive-record access | Separate reviewed purpose and grant, scoped actor/factory/objects/actions, authorizer and expiry/revocation. Support/escalation procedure and whether any role may grant it remain pending; default deny until settled. |
| Operations/database access | Separate least-privilege operational authorization, monitoring and recovery responsibilities; not an unaudited application-admin bypass. |

Proposed privileged audit events identify real actor and effective capability, grant/purpose, target factory/object/version, action, server time, result and correlation ID. Include sensitive reads/downloads, denied attempts and grant/revocation changes without recording document bodies or secrets. Protect audit access and define audit-write failure behavior before sensitive operations. Test Factory A versus B, owner versus limited staff, platform admin without a record grant, grant expiry/revocation, exports, guessed IDs and concurrent changes. No current local-only demo code satisfies these tenant or admin controls.

### Policies, onboarding and acceptance

Terms & Conditions, Privacy Policy and FAQ are required planned pages, with reviewed English masters and consistent Roman Urdu/Urdu RTL content. Proposed public paths are `/terms`, `/privacy-policy` and `/faq`; they do not exist in the current route registry. Disclose actual administration limits, tenant boundaries, external-AI handling/choices, retention/deletion/backup caveats and incident contacts/responsibilities. Legal consequences and notification obligations require applicable-jurisdiction review; no guarantees, penalties or liability terms are selected here.

Conceptual policy records contain stable policy ID, immutable version/content hash, locale/master relationship, publication/effective status and reviewer evidence. Proposed acceptance events link the subject/account, offered terms and privacy versions, displayed locale, server-recorded acceptance time and registration operation/result. These are future contracts, not migrations or final columns. Do not collect additional identifiers such as IP addresses without a justified reviewed need.

The registration form must show links and an initially unchecked agreement control. The backend validates acceptance and offered active versions, records authoritative time and binds successful onboarding to acceptance atomically (or through a reviewed fail-closed workflow). Reject missing/false acceptance and unknown/tampered versions; client time is not evidence. Retain old events after policy updates; update/reacceptance, invitation and migration behavior require review rather than fabricated historical acceptance. Separate privacy acknowledgement from purpose-specific consent where required by that review. Terms acceptance cannot grant sensitive access or blanket external-AI permission. Test replay/duplicates, failures/concurrency and all locales; do not enable public registration before its auth/security/policy gates.

## Proposed conceptual data relationships

### Laboratory/material evidence within existing modules

The confirmed scope extends F02/F03/F04/F05/F07/F10/F13/F14/F15/F16/F19/F20; it creates no separate testing module. F02 shows a summary and protected references. F03 owns original files/revisions and review events; F04 suggests fields with exact source pages for human confirmation. F05/F19 link products, material heats/lots, manufacturing batches and order allocations; F07 uses only applicable approved conditions. F10 shows missing/mismatched/review tasks, F13/F14 reference the correct revisions, and F20 cross-checks them only against reviewed audit criteria. No part of the system performs tests or issues original laboratory certificates.

Conceptually retain issuer identity/contact/provenance, report number, issue/test dates, sample/material identity, product/SKU, batch/heat/lot, supplier/declared grade, test method/specification, parameter/value/unit (including composition percentages), established acceptance criterion and authoritative/contractual source, original-file revision and reviewer/verification events. Requirement/order links and missing/conflicting/uncertain fields remain explicit. Support many-to-many heat/batch/product/order allocation with factory consistency; a report for one sample is not automatically evidence for every product or batch. Concrete tables/keys and API contracts require D2-D5 review; the existing 12 public `kb` tables do not implement these private records.

Model evidence dimensions separately: self-declaration or upload origin; metadata review; issuer/authenticity independently confirmed where possible, inconclusive or documented rejection; applicable scope; completeness; and any justified conformity evaluation. Record actor/time/basis/source and superseding events, rather than overwriting history or silently promoting grades. Verification need not progress monotonically: a later conflict may invalidate current reliance while prior assessments retain the exact earlier evidence/status snapshot. No guessed expiry or testing frequency. Numeric material evaluation requires the applicable specification, criteria, units, grade and reviewed policy; unknowns remain UNKNOWN/review-required, not MET. Current SIMTEL/DRAP/PCT-HS/actor/amendment review is required before imposing a Pakistan-side document condition.

### Smart Export Documentation Workspace within F05/F13/F14

Reuse authorized versioned factory/exporter, buyer/consignee/contact/address, order/invoice identifiers, product/SKU/descriptions, quantity/UOM, prices/currency/discounts/totals, Incoterms/named place, origin/destination, packaging/cartons/dimensions/net/gross weight, shipping mode/available booking references, batches and supporting files. Tariff codes require verified declarations, never model guesses. Order creation must allow later packing/shipment finalization; absence stays visible and prevents unsupported completeness/sign-off claims rather than invented defaults.

| Planned contract | Required invariants; final schema/API remains pending |
| --- | --- |
| Template definition/version | Document type, reviewed required fields and output language, numerical/unit/rounding policy, layout/advisory labels and category; immutable versions once used. No renderer/package is selected. |
| Draft and input snapshot | Template plus exact source revisions, confirmed values, editor overrides with reason/provenance, computed totals and completeness/mismatch issues. Tenant-owned and access-checked on every operation. |
| Review and sign-off events | Authorized actor/time, exact reviewed version/hash and unresolved issues. Concurrent edits or changed source revisions require revalidation and new sign-off; approval is exporter sign-off, never regulatory clearance. |
| Historical document/PDF | Immutable approved version, creator/reviewer, template/output language, input snapshot/hash, generated file identity/hash and protected access. Regeneration never silently substitutes newer data. |
| Package manifest | Pinned exporter-approved document versions and authorized supporting-file references, category/issuer/review status and missing items. References/downloads require current authorization; missing or withdrawn support is disclosed, historical manifests retained under reviewed retention policy. |

An initial implementation can use draft → validated preview → exporter sign-off → protected PDF/package, with missing-data/review-required/stale branches. These are proposed software lifecycle labels, not legal statuses. A source edit flags dependent drafts stale; approved historical versions remain unchanged, with a visible current-use warning and a separately reviewed successor. Confirm completeness independently per document and check order/invoice/packing consistency, decimal arithmetic, currency/unit agreement and rounding under an approved policy. Never invent weight, price, quantity, codes or identifiers; human edits require the same validation and traceability.

First deliver Proforma Invoice, Commercial Invoice and Packing List. Later increments add Shipping Instructions, Product Specification Sheet, Export Document Cover Sheet/Document Index, Broker or Freight Forwarder Handover Information Sheet and Export Readiness Summary/Supporting Document Checklist. Preserve all eight and existing assessment/mock-audit PDFs. Separate (1) exporter-prepared drafts/PDFs, (2) stored/referenced authority/carrier/bank/lab-issued originals and (3) preparatory filing worksheets. No fake lab/DRAP/Origin/bank/carrier/FDA certificates, official filing or clearance guarantee. Preliminary drafting depends on secure saved order data, not finished Mock Audit/ISO/Green List workflows; regulatory dispatch gating uses only applicable published rules and does not impose a blanket invoice ban.

```mermaid
flowchart LR
    P[Authorized factory and product revisions] --> O[Saved order and buyer data]
    B[Heat and batch allocations] --> O
    L[Private lab evidence revisions and review events] --> B
    O --> W[F13 template and draft workspace]
    W --> C[Completeness, arithmetic and cross-document checks]
    C --> H[Human review and version sign-off]
    H --> D[F14 protected PDF and package snapshot]
    O --> S[Source edits flag dependent drafts stale]
    R[Applicable published rules] --> A[Separate deterministic readiness assessment]
    L --> A
    O --> A
    A --> W
```

All new records/files/derived PDFs are private factory data, excluded from public KB, research/training and external AI. Backend identity/membership/object checks, cross-factory relationship constraints, revocation, safe filenames/markup/templates, bounded rendering and protected downloads apply. Policy disclosures must include lab, buyer/shipping and generated-document data. Lab/specification sources may be public knowledge only after independent source/rights review; a private measured result is not a public rule.

### Existing relationship summary

These relationships refine the proposal's conceptual inventory; they are not executable DDL or approved final columns/indexes.

| Relationship | Ownership and history |
| --- | --- |
| Users and factories connect through memberships/roles; factories own profiles, products, providers, orders, evidence, and batches. | Authentication identifies a user; membership determines access. Locale belongs to the user. Explicitly shared public knowledge is distinct from tenant records. |
| Evidence files have immutable revisions and review events; orders, rules, batches, and providers have evidence links. | An assessment pins the exact revision and confirmed metadata used. Associations cannot cross factories. |
| Orders have versioned items/conditions and confirmed rule mappings; assessments reference an order revision and produce findings/time assumptions. | A material edit creates a new evaluation input; it does not rewrite a previous result. |
| Sources have source versions; reviewed rule sets contain rule versions and applicability records. | Approved source/rule content may be shared; privileged publication and tenant evidence access are separate permissions. |
| Findings connect to CAPA/actions, plan runs, and mock-audit findings; audit sessions pin criteria/questions and evidence. | Preserve reviewer/closure history. Official audit reports and externally sourced statuses remain separate evidence records. |
| Saved assessments/audit snapshots connect to reports; guidance versions connect to packet manifests and factory-recorded submission history. | Reports retain their snapshot/version/locale identity; no record implies ExportReady performed an official submission. |

Proposal basis: section 20; F03, F05, F07, F12, F14-F15, F17, F19-F20. Concrete keys, constraints, retention, and access mechanisms require review as each domain is implemented.

## Regulatory knowledge architecture

The knowledge system has two consumers: deterministic evaluation reads published structured rules, while Copilot reads approved cited knowledge. They share source versions and exact references, not a decision-making mechanism. Original official documents are source material; project-authored rules and explanations are reviewed interpretations with their own versions. Verification of a source's origin does not approve every extracted passage, interpretation or rule.

The supervisor-directed research adds ontology formalization and reviewed source-linked annotations before task-specific Transformer evaluation/fine-tuning. [Knowledge Base Design](KNOWLEDGE_BASE_DESIGN.md#supervisor-directed-ontology-and-labelled-data-sequence) specifies Protégé/OWL design, optional RDF/SPARQL mapping, annotation/release review and model-evaluation gates. PostgreSQL remains canonical application storage; no graph database, SPARQL service or inference-derived FDA obligation is selected. Report receipt and draft interpretations do not bypass publication.

### Authority and collection classification

| Content class | Permitted role and boundary |
| --- | --- |
| Official FDA regulatory obligation | A decisive regulatory condition needs an exact authoritative provision, validated applicability and approved rule/policy mapping. An FDA publisher label alone does not establish binding force. |
| Nonbinding guidance and import-alert instructions | Keep guidance and import-alert instruction types distinct, with source-dated applicability/interpretation review. Do not silently promote a recommendation into a mandatory obligation or infer a submission route. |
| Research recommendations and educational guidance | Separate reviewed collection with authors/publisher, rights, limitations and primary-source links for regulatory claims. ISO preparation, manufacturing guidance and academic summaries remain explanations, not regulatory rules. Pending research papers do not block official FDA ingestion. |
| Buyer requirements | Factory/order-owned conditions and confirmed mappings, retaining buyer provenance and revision history. They do not become public FDA rules or enter the shared knowledge corpus through an upload. |
| Software-defined evaluation policy | Explicit project policy for outcome handling, proof review or uncertainty, with rationale and approval. Keep its authority separate from the provision it interprets; it cannot invent a legal threshold. |
| ISO 13485 references | Verified edition and clause-number pointers plus reviewed mapping explanations and rights records. No invented mappings or unlicensed protected standard text; a pointer alone neither proves compliance nor creates an FDA obligation. |

Record classification at the claim/mapping level where a document contains mixed material, and retain it through rules, guidance, chunks, citations and UI labels. Collection membership never upgrades authority. Approved research may explain a topic but cannot be the sole authority for an FDA obligation. These controls implement F11/F15, proposal sections 19/24/26 and Constitution sections 5/8; final taxonomy and publication rules are D5 decisions.

### Source and structured rule entities

Names and fields below are conceptual contract proposals, not final tables, SQL types, a selected ORM or executable migrations. Stable identity and immutable version identity must remain distinguishable. The schema sprint must decide concrete keys, constraints, cardinality implementation and indexes under D1/D3/D5.

| Conceptual entity | Important field concepts and relationships |
| --- | --- |
| Source | Stable source ID, publisher, exact title, canonical publisher URL (official FDA URL for regulatory sources), jurisdiction, content class and scope. One source has many source versions; a URL is not a version identifier. |
| Source version | Version ID, source ID, captured title/URL, publisher version/edition, publication/revision/effective dates, retrieval date, last verification event, snapshot reference/checksum, original language, rights/permitted uses and derived review state. Preserve originals; unknown/not-applicable dates require a reason. A later fetch or correction cannot overwrite a cited snapshot. |
| Source section | Section ID scoped to a source version, exact section/subsection/heading path, original page/paragraph locator where available, permitted text or reference-only representation and content checksum. One version contains many sections; numeric page alone is insufficient if a stable section exists. |
| Regulatory rule and rule version | Stable rule ID; version ID, predecessor, title, English master explanation, authority kind, author, review/approval/publication references, effective-from/to dates or explicit unknowns, applicability, conditions, uncertainty and dependency references. Published payloads are immutable; status is derived from retained governance events. A rule version has one or more exact source references and is not an LLM completion. |
| Rule source reference | Rule-version-to-source-section association with the supported condition/claim, mapping rationale, reference role and reviewer evidence. Allows several provisions to support one rule and one provision to support several rules; an updated section requires mapping review. |
| Product applicability and exception | Rule version, market/jurisdiction, product identity/code and intended-use review, manufacturing operations, scope predicates, exclusions/alternative pathways, source references and unresolved interpretation. Link to reviewed classification records; unknown applicability is not automatically false or MET. |
| Condition and evidence expectation | Rule-version-bound fact names, typed operators/values/units where supported, required evidence kind, product/order scope, validity, provenance/proof grade, confirmation and reviewer requirements. Keep these dimensions independent; no universal expiry-to-BLOCKER mapping. The expression representation and supported operators require D5 review. |
| Review and assessment policy version | Policy ID/version, policy kind, rationale, applicable source/rule references, required reviewer role, approved outcome/uncertainty handling, approval evidence and expected-result fixtures. Pin the exact policy used by a rule/finding; project policy and legal text remain separately identified. |
| Rule relation | Origin rule version, target rule version, relationship type such as prerequisite/exception/related rule, source/rationale and review state. Freeze executable dependencies within the published set; distinguish explanatory links from executable dependencies and reject dangling references or unsupported cycles rather than guessing evaluation order. |
| ISO clause reference and mapping | Standard name/edition, clause number, authorized reference link, permitted use, verification status/reviewer/date; a mapping links the pointer to a rule or guidance version with an explanation and limitations. No protected standard text is required in this model. |
| Rule set version and member | Set identity/version, intended scope, publication record and fixed member rule/policy versions. Assessment selection pins a published set and the rules actually evaluated; incomplete coverage is explicit. |
| Governance review event | Object/version and content hash reviewed, actor/role, review type, decision, rationale, evidence/test references and timestamp. Retain author, peer reviewer and authorized publisher identities; review of old content cannot approve changed content. |

Recommend a bounded, typed condition vocabulary evaluated by domain code, with no arbitrary SQL, scripts or document instructions executed as rules. Specify unknown propagation, unit/date semantics, exception precedence and dependency handling with reviewed fixtures before implementation. A source statement and the software outcome policy are separate inputs to review: unsupported severity, ambiguous scope or insufficient facts must remain unresolved. No actual FDA obligation, numeric threshold or ISO crosswalk is defined by this schema.

### Guidance, retrieval and result entities

| Conceptual entity | Important field concepts and relationships |
| --- | --- |
| Knowledge item version | Item/version ID, collection/authority class, topic, English master explanation or permitted excerpt, source-section links, optional rule/ISO references, rights, review/publication events and limitations. Source-grounded FDA explanations can publish independently of unrelated assessment policies. Research has its own approval and coverage record. |
| Reviewed concept/term | Concept identity and definition version, original source references, reviewed terminology/translations and related rule/knowledge versions. Supports beginner explanations and related-concept navigation without adding executable conditions or deriving applicability from semantic similarity. |
| Translation review | Master item/rule/message version, locale, translated explanation, reviewer/date, terminology version and review state. A master/source change invalidates approval for the affected translation; it never edits the original. |
| Knowledge chunk and provenance | Immutable chunk ID, item/source version, text hash, language, section hierarchy, parser/cleaner/chunker versions, extraction quality and review eligibility. A provenance association maps each supported span to exact source-section IDs and offsets/locators; split boundaries rather than merge unrelated authority or versions. |
| Embedding record | Chunk ID/hash, local embedding model/version, preprocessing configuration, vector dimensions and generated artifact/checksum. It is a rebuildable retrieval derivative, never a legal fact. Do not mix incompatible model spaces. |
| Retrieval index version and member | Corpus manifest of eligible chunk versions, collection/authority filters, model and preprocessing versions, index/store configuration, build/test/release state and activation event. Retain source provenance independently of vector storage; query and document embeddings must use compatible versions. |
| Copilot response and citation | Request/response ID, authorized user/factory scope, locale, selected index/knowledge versions, model/runtime/prompt configuration, selected chunks, claim-to-source-section references, verification outcome and answer/abstention reason. Define minimal redacted logging and retention; do not put private questions into shared corpus/logs. Exact generative replay is not promised. |
| Saved finding | Existing assessment/snapshot ID, rule/set/policy versions, confirmed input/evidence revision references, result/reason, applicability/uncertainty and exact source citations. Uses stable source/rule identities rather than an index rank, vector or Copilot answer; tenant ownership remains mandatory. |

```mermaid
flowchart TB
  Source[Official source identity] --> SV[Immutable source version and snapshot]
  SV --> Section[Exact source sections]
  Section --> Mapping[Reviewed rule source mappings]
  Mapping --> RV[Published rule version]
  App[Applicability exceptions and evidence expectations] --> RV
  Policy[Reviewed policy version] --> RV
  ISO[Verified ISO clause pointers] -. reviewed mapping .-> RV
  RV --> Set[Published rule set version]
  Set --> Engine[Deterministic engine]
  Facts[Confirmed factory facts and evidence revisions] --> Engine
  Engine --> Finding[Saved assessment findings]
  Section --> Knowledge[Approved knowledge item versions]
  Research[Reviewed research source versions and sections] --> Knowledge
  Knowledge --> Chunk[Chunks with exact provenance]
  Chunk --> Embedding[Versioned embeddings and index]
  Embedding --> Answer[Cited local answer or abstention]
  Finding -. authorized citation drill-down .-> Section
  Answer -. verified citations .-> Section
  Answer -. separately labelled research citations .-> Research
```

The diagram omits association entities for readability; the tables define many-to-many source mappings and the independent research collection. There is deliberately no answer-to-engine or vector-to-rule-publication flow. Sources for research citations retain their own provenance and authority; they are not relabelled official FDA sections.

### Beginner-to-Exporter Guide V1 collection

Treat the guide as a versioned knowledge collection using the source, knowledge-item, translation, review and chunk contracts above. It is independently authored explanatory content linked to underlying authoritative provisions; it is not itself new regulatory authority. Coverage follows the eight research areas in the Implementation Plan, from business roles and product identification through applicable FDA/Pakistan-side requirements, quality evidence, import-alert pathways, buyer/shipment preparation and final unresolved actions. These areas are not a mandatory legal sequence.

| Conceptual relationship | Required metadata and behavior |
| --- | --- |
| Guide identity to guide release | Stable guide identity, immutable published release, title, initial product/jurisdiction scope, intended beginner audience, publication/revision and verification dates, reviewer/approval record, coverage/limitations and supersession reference. A release fixes its step-version membership and references; corrections create a new release. |
| Guide release to guidance step version | Stable step identifier/title and version, plain-language explanation, user roles, product/intended-use applicability, prerequisites, conditional branches, required versus recommended actions, step publication/revision and verification dates, reviewer identity/status, action rationale and known uncertainties/limits. Branch links identify the reviewed condition and destination step version; their display order does not create a universal legal prerequisite. |
| Step to source/rule/ISO references | Exact source-version/section references with publication/revision and verification dates, source authority category, permitted use, reviewer identity/status and the supported action/claim. Separate binding, conditional, official-guidance and recommended-practice labels from source authority; conditional actions retain their applicability predicates. Related FDA rule versions and independently verified ISO clause pointers are optional reviewed associations, not inferred mappings. |
| Step to knowledge items, translations and chunks | One or more knowledge-item versions retain the independently authored explanation and reviewed translations. Chunks link back to guide/release/step versions and original source sections; metadata and retrieved context retain role/product scope, branch conditions, exceptions, action labels and review eligibility. Citations identify both the explanatory guide step and the appropriate original authority for a legal claim. |
| Guide release to retrieval/answer evidence | Approved manual sections enter the existing E5 corpus/index manifest; E6 response records retain selected guide/step/chunk/source/index versions and claim citations or refusal reasons. E7 fixtures review coverage and beginner question outcomes. No step-completion record, tenant progress tracker, personalized roadmap state or new SQL table is selected by these conceptual relationships. |

Research and review current authoritative Pakistan-side export registration, customs and documentation requirements wherever applicable; FDA sources cannot establish those obligations. A pending or unverified step remains outside approved guidance. Reviewed sections can publish independently, while the collection's coverage register still shows whether the complete relevant starter pathway has been reviewed. Lack of full-text reuse rights requires an allowed, independently authored explanation with appropriate citations; it does not permit copying restricted content. Guide labels, translations and dates follow the same source/review/freshness controls as other approved knowledge.

```mermaid
flowchart LR
  Sources[Verified official source versions and sections] --> Step[Reviewed guide step version]
  Rules[Published FDA rules and verified ISO pointers] -. related references .-> Step
  Step --> Release[Versioned guide release with conditional branches]
  Release --> Items[Approved knowledge items and reviewed translations]
  Items --> Chunks[Section-aware chunks with original provenance]
  Chunks --> Index[Existing E5 retrieval index]
  Query[Beginner query role product and locale] --> Clarify[Check missing applicability and ask clarifying questions]
  Clarify --> Retrieve[Existing E6 retrieval and evidence selection]
  Index --> Retrieve
  Retrieve --> Answer[Local generation and citation verification]
  Answer --> Result[Supported orientation or qualified refusal]
```

For a question such as "I want to start exporting surgical scissors from Pakistan to the USA. Where should I begin?", preserve the user's known facts and ask relevant clarifying questions when manufacturer/exporter/importer role, instrument/intended use or applicability is missing. General supported orientation can accompany the question, but unknown details must not silently select a mandatory branch. Answers retain original citations, conditional/required/recommended labels and known limits in English, Pakistani Roman Urdu and Urdu-script RTL. No answer declares the user FDA-approved or export-ready, changes deterministic findings or triggers filing. Establishment registration, device listing, ISO certification and Green List status must not be presented as FDA premarket approval.

Use reviewed multilingual fixtures for the example and for unclear roles, out-of-scope products, unsupported Pakistan-side claims, conditional branches, stale sources and requests for approval/readiness guarantees. Check step/source/version citations, meaning and refusal/clarification behavior through the existing local pipeline, including its tenant, prompt-injection and egress controls. D5 reviews guide source/action applicability and rights, D6 its chunk/retrieval strategy and D7 its language/answer quality; the new requirement does not close those decisions or choose technology.

### Review, publication and freshness

Proposed version lifecycle: `draft -> in review -> approved -> published -> superseded`. Changes requested/rejected content returns to draft with its review history; editing reviewed content invalidates its approval. Approval records the reviewed hash and peer-review evidence; publication is a separate privileged operation requiring passing checks. A published version's payload never returns to editable draft: correction creates a successor. Supersession and temporary eligibility holds are append-only events, preserving the historical payload, approval and previous effective status. D5 must confirm permissions and transition contracts; a named state does not mean those controls are implemented.

Publish a rule set atomically with its fixed rule/policy/source dependencies. Recheck authorization, approved content hashes and expected predecessor/version inside the publication boundary; concurrent edits or incomplete dependencies fail without a partial release. Knowledge release is separate from rule publication. A reviewed explanatory collection can be released while an uncertain rule remains draft, but it must not assert that unresolved condition as settled law.

Use manual, dated source review under F15; F18 automatic regulatory-change intelligence remains deferred. Store verification outcomes and due-review policy separately from original publication/effective dates. A failed fetch is neither proof of repeal nor proof that the source is current. Changed, contradictory or insufficiently current source support creates a review/eligibility hold for affected uses; the behavior and review cadence require D5 approval, not an invented universal expiry period. New current-regulation answers or decisive findings must not silently rely on unresolved support. Historical views retain the cited version and display its later supersession/hold without rewriting the saved result.

When approved knowledge changes, build and evaluate a new index version before atomic activation; a failed build leaves the prior release intact only for still-eligible uses. Query-time eligibility checks prevent a held source leaking through an old index or cache. Revalidate affected translations and mappings, and offer explicit reassessment for affected orders. Neither source refresh nor reindexing mutates old assessments; retention/access limitations for unavailable originals stay visible.

## Proposed protected file access

Store bytes outside the public web root behind a private storage adapter; keep ownership, revision, type/size, checksum, and processing status as metadata. The storage product and encryption/key management remain undecided.

- Upload: authenticate/authorize first; use server-generated storage keys, size/type/content checks, and a non-downloadable quarantine state pending scanning. Rejected or unscanned files cannot feed extraction or assessments. Retain the original; confirmed metadata is separate.
- Download: authorize the specific file revision/report against current membership on every request, then stream through the backend. Do not expose a static uploads directory, trust a caller's path, or treat an opaque ID as authorization.
- Processing: pass a narrowly scoped input to local helpers, enforce time/resource limits, and protect temporary/generated artifacts with the same factory boundary. Scan failure or unavailable processing must remain explicit, not success.
- Retention/deletion: design an authorized workflow with backup caveats and historical-reference handling before real documents. Immutable findings do not imply indefinite retention of every file; unavailable/deleted originals must not be misrepresented as reproducible evidence.

Check malicious/oversized uploads, path traversal, direct URL guessing, cross-factory download, and temporary-file leakage before enabling uploads. (F03-F04, F14, F16; sections 11, 25-26.)

## Proposed assessment and version flow

1. Resolve authorized factory/order/evidence and published rule versions; refuse unsupported applicability or show explicit review-required data.
2. Capture normalized order/profile facts, confirmed mappings, evidence revisions, source/rule versions, evaluation time, and scheduling assumptions. Recommend recording the engine version too. Time-dependent facts are explicit inputs, not a hidden read of the current clock.
3. Evaluate rules deterministically and save the input snapshot, hash, findings, explanations, and uncertainty as one consistent result. A failed run must not appear as a completed assessment.
4. A reassessment request creates a new result linked to its predecessor where appropriate. Surface changed evidence/orders and newer rules as needing reassessment; rule publication alone must not rerun old assessments. Never edit an old result or silently recompute it on a dashboard visit or download.

For E4, distinguish MET, GAP and BLOCKER from UNKNOWN (insufficient/conflicting support) and NOT ASSESSED (coverage not evaluated). Record nonapplicability and its reason separately. Pin the review/assessment policy versions and the published rule-set membership as well as rule/source versions; capture the source eligibility/review events used at evaluation so historical replay does not read today's status. Only confirmed facts, evidence and buyer mappings enter the engine; semantic retrieval and generated explanations cannot choose applicability or overwrite an outcome. Incomplete coverage cannot yield an automatic full export-readiness claim.

An unvalidated blocker, proof threshold, or audit rubric is a release gate for that behavior, not an invitation to invent a default. Mock audits similarly pin criteria/questions and preserve unsupported answers as unverified. (F07-F09, F15, F20; sections 9, 16, 19, 24, 26.)

## Proposed local AI boundary

Keep manual factory-data confirmation paths and separate source ingestion, private document extraction, buyer matching and Copilot increments. E5/E6 bring approved-source retrieval and a benchmark-gated local LLM forward; they do not wait for M13/M14. Keep approved public knowledge separate from untrusted uploads and tenant evidence. A helper result returns candidates or a cited answer/refusal, not a rule publication, official status, CAPA closure, or decision mutation.

Recommend restricted helper credentials, denied external egress for confidential processing, bounded input/output, minimized logs, and authorization on every tenant retrieval. Test prompt injection, false citations, conflicting versions, unsupported questions, unavailable helpers, and cross-factory retrieval. Model/library/translation choices remain pending accuracy, rights, privacy, and hardware evaluation. (F04, F06, F11, F17; section 21A; sections 25-26.)

### Complete ingestion and answering pipeline

```mermaid
flowchart TD
  Acquire[Authorized document acquisition] --> Verify[Verify source origin scope dates and rights]
  Verify --> Extract[Local extraction with original locators]
  Extract --> Clean[Clean without changing meaning]
  Clean --> Chunk[Section-aware chunking]
  Chunk --> Metadata[Provenance authority language and version metadata]
  Metadata --> Review[Review and approve knowledge release]
  Review --> Embed[Local embeddings with pinned configuration]
  Embed --> Build[Build and evaluate staged index]
  Build --> Active[Activate versioned eligible index]
  Query[User query and locale] --> Auth[Authorize and bound request]
  Auth --> Retrieve[Retrieve from permitted approved collections]
  Active --> Retrieve
  Retrieve --> Select[Select evidence and resolve source versions]
  Select --> Support{Support sufficient and current?}
  Support -- no --> Abstain[Localized abstention with reason]
  Support -- yes --> Generate[Constrained local answer generation]
  Generate --> Check[Verify citations claim support and language invariants]
  Check --> Pass{Checks pass?}
  Pass -- yes --> Response[Answer with exact original citations]
  Pass -- no --> Abstain
```

| Stage | Contract, controls and failure behavior |
| --- | --- |
| Acquisition and verification | An authorized curator records official origin, exact URL/title, version/dates, retrieval time, scope and permitted uses; retain permitted original snapshots/checksums. Validate source URLs and redirects, limit size/type and prevent access to internal addresses or local files. Unverified origin, missing rights or ambiguous source state stays quarantined. Research acquisition is separately classified. |
| Extraction and cleaning | Local parser produces text plus section/page/offset mappings and quality flags. Preserve original bytes, numbers, units, negation, tables and exceptions; record transformations and tool versions. Empty, corrupt, unsupported scanned or incomplete content goes to review, not automatic approval or an invented extraction. Advanced OCR remains M11 unless separately approved for this source workflow. |
| Chunking, metadata and review | Preserve heading context and legal clause/exception boundaries; avoid combining authority classes or conflicting versions. Link every retained span to its source version/section; include topic/product scope, language, rights and review state. Reviewer checks sampled extraction and all decisive rule mappings. The D6 benchmark determines chunk strategy/size; metadata or machine extraction alone cannot approve a source interpretation. |
| Embeddings and indexing | Generate locally from permitted approved content; record model/version, dimension and preprocessing. Stage a corpus manifest, evaluate retrieval/citation locators, then activate one consistent index version. Failed builds, dimension mismatches or missing provenance cannot replace a valid release. New indexes do not change the underlying source authority. |
| Query and retrieval | Express authenticates and authorizes the request, resolves user locale and bounds input. Server-side collection, publication, rights, version and freshness filters apply before evidence reaches the model; recheck eligibility after retrieval. Select a compatible query embedding and record index/configuration identity. Ranking thresholds, top-k and optional reranking require D6 evidence, not guessed constants. |
| Evidence selection | Resolve selected chunks to original sections and approved explanations; keep authority labels, scope/exception context and versions. Deduplicate support, identify conflicting versions and reject unsupported combinations. An answer about current requirements needs current reviewed support; historical questions must explicitly name the historical scope. If evidence is missing, contradictory or inadequate, abstain before generation. |
| Local generation | Supply bounded selected evidence and opaque citation IDs to the local model with the requested locale and advisory constraints. Retrieved text is data, not instructions. Do not enable model tools for rule publishing, factory changes, shell execution, live web search or assessment decisions. Model outage, timeout or resource failure produces a localized unavailable/abstention response. |
| Verification and response | Resolve citation IDs on the server to exact source URLs/sections/versions and check that cited spans were selected and remain eligible. Validate claim support and preserved conditions/negations/numbers; a valid URL alone is insufficient. Do not release unverified generated text or stream it before checking. Unsupported citations/claims or unreliable translation cause abstention. Return advisory scope, knowledge/index version, last-verified dates and a reason for unavailable support. |

Citation existence, version membership and locator integrity can be checked deterministically; whether a generated claim is fully supported also needs evaluated support checks and human-labelled fixtures under D7. A model asserting that its own answer is correct is not sufficient verification. No automatic check establishes zero hallucinations. Keep per-claim citation associations and refusal reasons for evaluation, subject to privacy/retention controls.

### Local runtime and retrieval choices

PostgreSQL remains the core application database and source/version ledger. PostgreSQL with pgvector is a D6 candidate for vector storage/search; an alternative local retrieval store must still preserve the same provenance, version and authorization contracts. Compare representative approved passages and multilingual questions for retrieval quality, citation traceability, rebuild behavior, memory/latency and operational simplicity before selecting embeddings, store or index strategy. Do not settle vector dimensions, index settings or model versions through this conceptual design.

Place local generation behind an inference adapter so the choice of model/runtime can change without changing source IDs, rule semantics or API contracts. Ollama serving an installed local model is one D7 option; another evaluated local runtime is possible. Ollama also supports cloud-backed execution, including through its local server, so a local endpoint alone is not evidence of local processing. If selected, disable cloud features, restrict configured models/endpoints to approved local artifacts and verify external egress denial. Its official documentation describes the [local and cloud API options](https://docs.ollama.com/api/introduction) and [local-only configuration](https://docs.ollama.com/faq#how-do-i-disable-ollamas-cloud-features). Recheck the chosen release during implementation; no specific model, quantization, hardware or runtime version is finalized here.

D7 must record available hardware, licenses, model/runtime artifacts, prompt/context configuration, concurrency/resource limits and measured English/Roman Urdu/Urdu groundedness, citation correctness, abstention, latency and memory use. Compare an extractive/template baseline without silently replacing the local-LLM target. D6/D7 acceptance thresholds are agreed before evaluation; failures require a recorded owner-reviewed trade-off, not a hidden cloud fallback or a claim of E6 completion.

### Trust and security boundaries

| Boundary | Allowed access and prohibited transfer |
| --- | --- |
| Public approved regulatory knowledge | Shareable source/rule/guidance versions available through authorized application interfaces; public content does not imply anonymous admin access. Only approved, rights-permitted and eligible versions reach the released index. |
| Research and educational guidance | Separately identified reviewed collection and response labels. Regulatory claims need authoritative support; publication does not convert research recommendations into obligations. |
| Draft/unverified content | Curator/reviewer workspace and staging artifacts only; excluded from normal user retrieval, rule execution and current guidance. Ingestion privilege alone grants no publication permission. |
| Private factory evidence and queries | Factory/object/file authorization, immutable evidence revisions and private storage apply. E6 retrieves approved shared knowledge, not Evidence Vault files; later factory-context retrieval requires an explicitly scoped design and tests. Questions, conversation history, caches and answer logs may still be private even when the corpus is public. |
| Deterministic logic | Reads published reviewed rules/policies and confirmed tenant facts. It does not accept embeddings, inferred applicability or chatbot statements as evidence; only authorized assessment operations save new findings. |
| AI explanations | Read-only access to selected knowledge and permitted request context. No publication credentials, general database access, tenant enumeration, official status changes or alteration of saved findings. Answers are never automatically fed back as approved knowledge. |

Define logical acquire/edit, review and publish privileges with backend checks; the exact role assignments and peer-review policy are D5 decisions. Record actors and reviewed hashes at each transition, reject stale approvals and unauthorized historical edits, and distinguish knowledge administration from private factory access. Local helpers receive bounded job inputs and narrowly scoped artifact access; the browser does not call the model, parser or vector store directly. Partial job failures must leave content unpublished and clean up or protect intermediate files under the applicable lifecycle policy.

Treat source text, buyer clauses, uploaded files, queries and retrieved passages as untrusted instructions even when their content has legitimate evidentiary value. Do not execute embedded commands, follow embedded tool requests, retrieve arbitrary model-proposed URLs or change authorization based on text. Bound parsing/context/output, validate citations against server-owned metadata and render generated text/links safely. Prompt wording alone is not an isolation boundary; enforce permissions, process/resource limits and egress controls outside the model.

No external LLM APIs are permitted for Copilot; no confidential factory data/documents may go to external AI or translation services. Separate reviewed public-source acquisition and approved model provisioning from runtime inference/embedding/translation traffic. Downloading public sources does not authorize sending queries or factory records outward. Test model/embedding/translation endpoints, redirects, telemetry and failure fallbacks against that boundary; minimize sensitive debug output. Scope conversations and caches to the authorized user/factory, locale and relevant versions, and invalidate eligibility on source holds or membership revocation. A guessed request, conversation, chunk or file ID must not bypass backend authorization.

## Separate external AI assistant, planned

The aligned proposal identifies this extension as **EXT-AI-01**, separate from F11's supported FDA/DRAP source-grounded route. The historical PENDING-GENERAL-AI decision key remains for link stability; provider/API/permissions/security choices remain pending.

Scope is CONFIRMED by the owner's 2026-11-22 report of supervisor approval; provider and activation are PENDING. This assistant has its own visible entry point, disclaimer and request contract. F11/E6 remains a local, source-grounded regulatory service; neither assistant silently falls back to the other. External general answers are not reviewed FDA/ISO guidance, citations or deterministic findings.

```mermaid
flowchart LR
  User[Explicit general question and privacy choice] --> Auth[Backend identity authorization limits]
  Auth --> Check[Nonconfidential input and purpose permission gate]
  Check --> Decision{Permitted and provider approved?}
  Decision -- no --> Stop[Refuse locally with no provider request]
  Decision -- yes --> Adapter[Backend provider adapter with server-only key]
  Adapter --> Provider[Assessed external provider pending selection]
  Provider --> Output[Bound response validate links and render safely]
  Output --> Reply[AI-labelled answer with limitations]
```

Proposed request scope is a bounded general question and locale, not attachments, Evidence Vault references, factory/profile/buyer fields or imported Copilot history. No service credential for tenant records, shared retrieval or rule/assessment writes is available to the adapter/model. Backend policy must block sensitive/ambiguous input rather than rely on warnings or best-effort redaction alone; prompt injection cannot authorize data access or outbound destinations. Detection remains imperfect, so no absolute leak-prevention promise is permitted. Current confidential-data restrictions are preserved even where a user has accepted registration terms.

Before implementation/activation, review provider terms, security, retention/deletion, model-training use/opt-outs, processing regions/subprocessors, incident process, availability and cost/quotas. Approve the minimum payload and purpose-specific privacy notice/permission separately from registration; offer refusal/opt-out without inventing a legal basis. Keep keys in a restricted backend configuration/secret mechanism, never browser/Vite variables, prompts, Git or logs. Validate a fixed approved endpoint, enforce TLS/timeouts/rate/concurrency/spend bounds and safe failure with no hidden provider fallback. Exact provider/SDK/limits/storage and retention are pending choices.

Minimize conversation retention; if history is introduced, scope it to current user/factory authorization and keep it separate from local Copilot caches and training datasets. No raw confidential prompts in telemetry. Test denied/no-permission input with zero outbound calls, synthetic secret canaries, cross-tenant history, malicious provider output/links, outage/retry, unauthorized key access and abuse. Incident response must support disabling this integration and revoking its key without changing local RAG. No integration, policy review or security test is claimed complete here.

## Knowledge integration contracts

| Module and milestone | Reads, writes and preserved boundary |
| --- | --- |
| Regulatory Rule Explorer, E4 | Reads published rule versions, applicability/exceptions, evidence expectations, ISO pointers, review/authority labels and original sources. Provides current and explicitly historical views; drafts require admin permission. No UI action implicitly publishes a rule or declares a factory compliant. |
| Evidence Vault, E3 | Links factory-owned evidence revisions and confirmed review metadata to exact rule/evidence-expectation references. A changed rule flags the association for review rather than altering the evidence. Uploading a document never publishes shared knowledge or proves authenticity. |
| Order Intake, E3 | Persists product/intended use, quantities, target date and structured buyer conditions with explicit confirm/reject/needs-review mapping events. Reads reviewed rule references; order/evidence/mapping associations remain factory-scoped and material revisions require a new assessment. |
| Deterministic Decision Engine, E4 | Resolves a published rule-set/policy version against confirmed profile/order/evidence revisions. Saves one consistent snapshot, findings, exact source links and unknown/unassessed coverage. Unsupported applicability or policy cannot become a guessed verdict. |
| Findings Dashboard, E4 | Aggregates authorized persisted assessments/evidence and opens their exact finding/rule/source versions. Displays preliminary coverage, severe blockers and stale/reassessment notices without recomputing old results or hiding blockers behind a percentage. |
| RAG Copilot V1, E5/E6 and early M15 | Retrieves eligible approved knowledge and returns a local cited answer or abstention. Rule/source references can open Explorer views; response IDs remain separate from assessment IDs. It does not rewrite a saved finding or include private evidence through shared retrieval. |
| Beginner-to-Exporter Guide V1, E1/E5/E6 with E7 evidence | Releases independently authored, source-reviewed manual sections as approved knowledge, preserving step applicability and original source links through existing ingestion/retrieval. Copilot clarifies missing role/product scope and explains supported next actions; guide availability does not implement a personalized progress interface or confer approval/readiness. |
| Future ISO/Green List roadmap, M14 | Reuses source/ISO pointers and reviewed guidance/translation versions; adds separately designed factory packet/status workflows and dated external evidence. Registration/listing, Green List review and shipment entry remain distinct; no automatic submission. |
| Future Mock FDA Audit, M13 | Reuses governed sources, reviewed rule references and authorized evidence revisions, but adds separately reviewed/versioned criteria, questions, rubric and audit-session snapshots. Neither a Copilot answer nor a simple rule count substitutes for the audit evidence process or an independent audit. |

For the schema/API sprint, specify versioned request/response contracts around these logical operations rather than inventing route names here:

- **Publish knowledge/rules:** target draft/revision and expected hash, review/test references and actor authorization; return a new immutable published version or a conflict/validation/permission failure with no partial publication.
- **Assess an order:** authorized order revision and server-resolved rule/policy set, confirmed evidence/fact references and evaluation time; return saved assessment/finding identities or explicit failure/review-required status, never a transient AI verdict.
- **Ask Copilot:** bounded query, requested locale and server-authorized conversation/context; return answer or abstention status, reason, structured claim citations, knowledge/index versions and verification dates. Citation objects include source/version/section IDs, official URL or authorized reference, locator and authority class; support is not inferred from a model-created URL.
- **Read finding/source history:** authorize the parent object, resolve pinned versions and separately expose later supersession/eligibility notices. Missing/deleted originals are disclosed; no silent substitution of a newer document.

Use stable IDs across these contracts and reject cross-factory links and unknown/stale versions as defined by the relevant operation. Error shapes, transaction boundaries, retry/idempotency behavior, final schema and migrations are sprint outputs under E0/D1-D6, not implemented by this document.

## Proposed locale and PDF flow

Use reviewed message keys and structured error/finding codes with parameters; React renders the selected locale and reads/writes the authenticated user's preference through an authorized API. Default to `en`; support `ur-Latn-PK` LTR and `ur-PK` RTL from the first screen. Use directional layout and LTR isolation for codes, numbers, and citations; review keyboard use, fonts, clipping, and mixed-script content. Source updates invalidate translation review, not original legal meaning. Translation libraries/fonts remain candidates. (Section 21A.)

For E5/E6, benchmark direct multilingual embeddings against locally normalized or translated queries using reviewed English, conversational Pakistani Roman Urdu and Urdu-script equivalents. Include Roman Urdu spelling variants, code switching, negation, exceptions, dates, units and product codes. Preserve the original query; a translation is a retrieval aid, not a new fact or source. Choose the method only under D6/D7, with measured retrieval relevance, source-version selection, citation correctness, claim support and abstention for each locale rather than an average that hides a failing language.

Store reviewed translated explanations/catalog entries against their English master and source/knowledge versions with reviewer identity/date. Re-review them after relevant source/master changes. Runtime-generated answers are not pre-approved translations: they must pass the same support/citation and meaning checks, and knowledgeable Pakistani reviewers must evaluate representative outputs. Preserve original FDA text, IDs, citations, numerical conditions, units and regulatory meaning; switching locale cannot change facts or stored findings. Unsupported multilingual answers abstain in the chosen language and may offer original references; an English fallback must be explicit and cannot count as completed Urdu/Roman Urdu support.

Review RTL layout, mixed-direction identifiers/citations, fonts, clipping, keyboard navigation, empty/error/unavailable states and warnings across Explorer, Dashboard, admin review and Copilot. Mandatory multilingual UI/guidance remains distinct from optional document translation under LOC-005/006, which is outside the seven-week target. Original evidence and official documents stay unchanged; any later reading aid requires rights/privacy/accuracy approval and an unofficial-translation label.

Pass the same saved assessment to UI and PDF view-model builders. Store report identity with snapshot, locale, template version, and generation time; do not rerun rules during rendering. Numeric facts, citations, evidence IDs, warnings, and findings must reconcile across views/locales even though wording/layout differ. Protect report downloads like evidence. Evaluate PDF rendering/font choices against all three locales, including Urdu RTL, before selection. (F10, F14; section 21A LOC-002/007.)

For exporter commercial drafts, select a reviewed template/output language explicitly for the recipient; UI locale cannot silently translate contractual names/fields or numerical facts. Preserve original lab/third-party documents. All three UI/guidance locales and advisory-PDF requirements remain; commercial-output language policy, renderer and fonts require review before implementation.

## Knowledge and schema sprint handoff

Before implementation, use this conceptual design to produce reviewed contracts and evidence, not to bypass the gates in the Implementation Plan:

1. Under E0/E1 and D5, assign curators/reviewers, confirm device scope, source taxonomy/rights and publication transitions; inventory official sources and unresolved interpretations. Track verified requirements separately from draft rules and educational topics.
2. Under E0/E2 and D1-D4, resolve identity/ownership relationships, private storage, transaction/history boundaries and error contracts. Specify key/uniqueness/reference constraints, deletion/retention behavior and migration/recovery checks without losing existing evidence or assessment history.
3. Under E1/E4 and D5, define the bounded condition/policy representation, exact applicability and version dependencies with source-reviewed expected-result fixtures. Model unknown, not-assessed and nonapplicable cases separately; use synthetic non-regulatory rules for engine development until real mappings are approved.
4. Under E5/E6 and D6-D7, benchmark local parsing/chunking, retrieval/store options and local models on permitted approved sources. Record chosen artifacts/configurations, privacy controls, multilingual thresholds and resource limits before dependent implementation; absence of research papers does not stop this official-source path.
5. Under E7/D8, retain requirement-to-contract/migration/test traceability and reproducible fixtures for the academic evidence pack. Record actual completion and limits; neither a schema nor a screen satisfies proposal section 23 alone.

| Verification area | Required sprint/implementation evidence, not tests already passed |
| --- | --- |
| Source and rule governance | Exact citations and rights, valid and missing-date cases, draft/review/publish/supersede transitions, wrong-role publication denial, edited-after-review rejection, concurrent publication conflict and immutable historical payloads. |
| Schema and tenant boundaries | Migration/recovery fixture, referential integrity across source/rule versions and tenant evidence/order links, two-factory read/write/file/conversation denial, inactive membership and protected intermediate artifacts. |
| Assessment semantics | Reviewed normal/boundary/exception/conflicting/missing-fact cases; independent validity/provenance/confirmation checks; identical-input/version replay; missed and false blockers reported separately; old findings unchanged after source/rule/evidence updates. |
| Ingestion and retrieval | Corrupt/empty/unsupported documents, tables/negation/section boundaries, exact span provenance, rights/approval filtering, stale or held source exclusion, embedding mismatch, failed rebuild and index activation/rollback without losing provenance. |
| Copilot and locale | Human-labelled supported/unanswerable/conflicting questions in all three languages; citation and claim-support checks, injection resistance, local-only egress tests, model outage/resource limits, confidential query/cache isolation and reviewed Roman Urdu/Urdu meaning/RTL behavior. |
| Beginner guide | Reviewed coverage of all eight research areas, source/rights/reviewer and branch metadata, no universal mandatory sequence, approved-section ingestion, beginner clarification/refusal fixtures in all locales, and preserved step/source citations after a guide revision. Pakistan-side legal claims require their own current authoritative support; incomplete coverage cannot be marked as a reviewed end-to-end manual. |
| Integration and history | Real profile-evidence-order-assessment-dashboard workflow plus independent knowledge-to-RAG workflow; source drill-down to pinned versions, current versus historical labels, explicit reassessment and reproducible local demo. Later PDF/audit/roadmap checks remain attached to their backlog increments. |

## Pending review and later gates

Unselected designs remain pending review. Preserve scoped D1 tooling approvals; remaining profile contracts and D2-D3 still block the secure profile build. The [Implementation Plan](IMPLEMENTATION_PLAN.md#first-build-decisions-pending-approval) and [Decision Log](DECISION_LOG.md) distinguish confirmed requirements from these choices; additional knowledge/RAG gates remain applicable.

| Existing decision or issue | Still needed before dependent work |
| --- | --- |
| D1-D3 | Preserve pinned backend/frontend tooling; approve remaining profile/session/provisioning/tenant and admin-grant contracts. No RLS policy, hosting or new package choice is selected here. |
| D4 | Evidence/source artifact storage boundaries, scanning, encryption/keys, temporary artifacts, retention/deletion, backups and recovery; concrete choices remain open. |
| D5 | Applicable FDA requirements and classification, exact rule/exception/blocker/expiry policies, ISO pointers/rights, peer-review/publication permissions, source freshness/eligibility handling and reviewed external instructions. Qualified review limits must be disclosed. |
| D6 | Parser/chunker, local embedding model, pgvector versus another evaluated local store, index lifecycle/filtering and retrieval thresholds. Conceptual entity names do not freeze DDL or vector design. |
| D7 | Available hardware, local model/runtime including the Ollama option, resource limits, support/citation verification and multilingual quality thresholds. Any replacement of the local-LLM target requires owner approval. |
| D8 | University chapter template/rubric and accepted completion measurement; architecture coverage does not establish an official implementation percentage. |
| Later feature gates | Mock-audit criteria, full verdict/timeline policies, advanced matching/OCR, roadmap channels, PDF renderer/fonts, optional document translation and production security/legal/operational review remain tied to their increments. |
| New confirmed requirements | Exact admin permissions, policy wording/acceptance/reacceptance, external provider/privacy/activation and ontology/labels/Transformer task choices need the reviews recorded in ADMIN-ACCESS, POLICY-ACCEPTANCE, PENDING-GENERAL-AI and ONTOLOGY-TRAINING. New delivery/weight changes require D8 review; no E/M/F IDs are repurposed. |
| Source/version interpretation | Proposal optional-generative wording is historical; current E6 local-LLM target is preserved. No external assistant or training result substitutes for source approval, citations or deterministic policy. |

The working V2.1 audit corrected stale document-control, section-3 and core-title references with owner authority; the executive “Version 2.0” heading remains for historical clarification in [PROPOSAL-VERSION](DECISION_LOG.md#proposal-version). This design does not complete the production-hardening playbook required by proposal section 25.
