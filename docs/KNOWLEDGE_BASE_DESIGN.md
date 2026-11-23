# ExportReady Knowledge Base Design

Prepared 2026-11-13; aligned 2026-11-22, Asia/Karachi. **Status: architecture/research work package with an implemented bounded synthetic registry/read slice.** Merged PR #4/#5 provide 12 `kb` tables and the Knowledge Explorer; broader entities and research flows remain proposed. This update creates no code, approved rule, verified ISO mapping, trained model or deployment. Approximately 25 source-verified FDA requirements remains a research target, not proof of complete coverage or adequate training-set size.

## Basis and decision authority

Read in full for this design: [AGENTS](../AGENTS.md), [README](../README.md), [Engineering Constitution](ENGINEERING_CONSTITUTION.md), [System Design](SYSTEM_DESIGN.md), [Implementation Plan](IMPLEMENTATION_PLAN.md), [Decision Log](DECISION_LOG.md), [Project Status](PROJECT_STATUS.md), [Threat Model](THREAT_MODEL.md), [Secure Development Playbook](SECURE_DEVELOPMENT_PLAYBOOK.md), [Milestone Traceability](MILESTONE_TRACEABILITY.md) and the [original V2.1 proposal](ExportReady_V2_1_Multilingual_Updated.docx). Proposal sections 6, 13-14/F06-F07/F11-F12/F15-F16, 18-20, 21A and 23-26 supply the relevant product, provenance, localization and verification contracts.

The original design inspection was on `docs/knowledge-base` at `937ddcf7e5f92a8f2c13471bfda8c1995ecd061c`, then documentation only. The 2026-11-22 inspection began on clean `main` at PR #5 merge `1ab0cf57b2e03b7b8a27020e5dd036d03a1a5f2f`; current alignment is on the owner-approved documentation branch. [Project Status](PROJECT_STATUS.md) records current source evidence and historical test reports. Original pilot dates/results below remain historical; they are not new research verification.

Use these evidence labels throughout:

- **Confirmed requirement:** already documented product/security commitments, including the current seven-week target; no implementation or legal validation is implied.
- **Proposed design:** conceptual entities, contracts, constraints and workflows recommended here, subject to the existing decisions and review.
- **Draft research:** a candidate interpretation or association awaiting original-source, applicability and peer review; never executable or approved retrieval content by default.
- **Pending:** unavailable source, permission, reviewer, decision or test evidence. Record the gap rather than supplying a plausible answer.

Scoped D1 backend/frontend tooling is approved and implemented; remaining D1/profile choices and D2-D8 remain pending. PostgreSQL and the existing minimal SQL schema are implemented, not a finalized full schema. pgvector, embedding/parser/Transformer/local-LLM choices, graph/query runtime and hosting remain pending. E6's local-LLM target is preserved; a simpler comparison cannot replace it without approval. The owner-authorized V2.1 audit corrected three stale current references and retained the ambiguous historical executive heading; see [PROPOSAL-VERSION](DECISION_LOG.md#proposal-version).

## Scope and milestone alignment

The initial products are reusable, non-sterile, manually operated general surgical scissors and forceps for the Pakistan-to-U.S. preparation context. Exact intended use, classification, actors, activities and exceptions require review per exemplar. A product name alone cannot establish a regulatory class, exemption or applicable obligation.

| Existing checkpoint and requirement | Knowledge design responsibility and gate |
| --- | --- |
| E0; REQ-SEMANTICS, REQ-INTEGRATION | Review conceptual model, ownership, bounded expressions, service/error contracts and D1-D8 dependencies before dependent code. |
| E1; REQ-SOURCE, REQ-RULES, REQ-ISO, REQ-GOVERNANCE | Official sources, source/rule versions, applicability, evidence expectations, independently verified ISO pointers and controlled publication under D5. Public-source inventory can proceed independently of factory application work. |
| E1/E5/E6; REQ-GUIDE | Independently authored, reviewed Beginner-to-Exporter Guide V1 across all eight research areas, conditional steps and original citations; D5-D7 apply. |
| E2/E3; REQ-AUTH, REQ-LOCALE, REQ-PROFILE, REQ-EVIDENCE, REQ-ORDER | Protect exposed knowledge operations using active identity/membership and separate knowledge privileges. Factory evidence, orders and buyer conditions remain private. D1-D4 gate dependent capabilities. |
| E4; REQ-FINDINGS, REQ-VIEWS | Engine reads applicable published rules and confirmed tenant facts; Explorer/Dashboard expose exact references and saved findings without an AI decision path. |
| E5; REQ-INGEST, REQ-RETRIEVAL | Rights-permitted approved knowledge, section-aware chunks, evaluated local embeddings and a versioned index after D6 selection; E2 protects exposed endpoints. |
| E6; REQ-COPILOT | Local LLM answers or abstention with exact citations, English/Roman Urdu/Urdu evaluation and D7 approval. No private factory evidence in RAG V1. |
| E7; REQ-QA, DOC-CHAPTERS | Actual tests/review evidence, reproducible integration and Chapters 1-6 under D8; this design does not change implementation status or calculate completion. |

These are references to existing records, not new E/M/D milestones. Early M15 RAG does not depend on M13/M14. The full M0-M17 backlog and Constitution exclusions remain intact; F18 stays Deferred. Separate external-assistant scope is now confirmed by owner-reported supervisor approval, but provider/activation remain pending. It has no access to this KB's local context, private evidence or training data and is never a local-RAG fallback; see the separate System Design boundary.

## Five connected knowledge components

The Official Source Library preserves originals and exact references. The ontology gives reviewed concepts and relationships explicit types. The rule base supplies bounded deterministic conditions. Guidance supplies reviewed explanations, including Guide V1. Local RAG retrieves approved passages for explanations. Sharing source identifiers between them does not share publication permissions or decision authority.

```mermaid
flowchart TB
  Official[Official FDA and applicable Pakistan sources] --> Library[Source Library with immutable versions and sections]
  Research[Rights-reviewed research and authorized standards references] --> Library
  Library --> Review[Origin rights applicability and human review]
  Review --> Ontology[Versioned concepts and typed assertions]
  Review --> Rules[Published structured rule and policy versions]
  Review --> Guidance[Approved guidance and Guide V1 steps]
  Ontology -. reviewed references .-> Rules
  Ontology -. navigation context .-> Guidance
  Library --> Ingest[Authorized local extraction and staged chunks]
  Guidance --> Ingest
  Ingest --> Release[Reviewed corpus manifest]
  Release --> Retrieval[Local embeddings and versioned index]
  Query[Authorized query and locale] --> RAG[Retrieval evidence selection and local generation]
  Retrieval --> RAG
  RAG --> Verify[Claim citation eligibility and language checks]
  Verify --> Reply[Supported answer or abstention]
  Rules --> Engine[Deterministic assessment engine]
  Private[Confirmed private factory facts and evidence revisions] --> Engine
  Engine --> Saved[Factory-owned saved findings]
  Saved --> Views[Dashboard and version-aware Rule Explorer]
```

The diagram omits join entities for clarity. Extraction creates candidates, not released content; reviewed corpus publication is a separate operation. There is no private-evidence-to-corpus, similarity-to-rule-outcome or answer-to-publication edge. Research and standards permissions remain applicable even when a source is publicly discoverable.

## Authority and source registry

### Authority classification

Classify material claims, not merely whole documents. A document may contain a regulation, explanation and recommendation with different authority. Retain one explicit category for each claim/assertion and record multiple supporting references without merging their authority.

| Required authority category | Permitted use and boundary |
| --- | --- |
| Binding or applicable regulatory obligation | Candidate decisive regulatory condition only after exact provision, applicable jurisdiction/actor/product/activity and D5 interpretation review. Official publication alone does not settle applicability. |
| Official nonbinding FDA guidance | Source-labelled explanation/recommendation; no silent promotion to a legal duty. |
| Import-alert instruction or pathway | Source-dated scope, conditions, routes and limitations. Keep distinct from regulation and from premarket status; unresolved legacy/current terminology remains explicit. |
| Verified ISO clause reference | Independently checked edition/clause pointer and mapping explanation within permitted use; neither a certificate nor a copied standard. |
| Peer-reviewed research finding | Confirm publication/peer-review status and limitations; educational/preparation support, never an override of official authority. Unconfirmed peer-review status stays draft. |
| Certification/process guidance | Reviewed preparation or manufacturing explanation, with provider/source and applicability limits; not a regulatory obligation by default. |
| Beginner educational content | Independently authored terminology/orientation, including Guide V1; legal claims need their own original authoritative references. |
| Buyer-specific requirement | Tenant/order-owned commercial condition with provenance and confirmation history; cannot enter shared FDA rules or RAG V1. |
| Internal project evaluation policy | Explicit software policy for evidence review, uncertainty or outcomes with approval and rationale; cannot invent a legal threshold. |

Keep action labels (`required`, `conditional`, `guidance`, `recommended`) separate from authority. A conditional legal requirement retains the legal source and an applicability predicate; a recommended guide step cannot become mandatory because it is displayed first. Unknown classification is a review state, not an additional approved authority category.

### Source records and retained artifacts

| Proposed record | Required field concepts and cardinality |
| --- | --- |
| Source identity | Stable ID, publisher, exact title, canonical URL, jurisdiction, source family, original language, subject/scope and curator. One source has many captured versions; URLs may change and are not primary version keys. |
| Source version | Stable version ID, source ID, publisher version/edition if supplied, captured URL/title, publication/revision/effective dates, retrieval timestamp, original-byte hash and permitted snapshot locator. Missing dates use an explicit unknown/not-applicable reason, never the retrieval date as an invented legal date. |
| Source section | Version-owned ID, exact heading/subsection path, paragraph/table/page locators, original span/hash and permitted excerpt or reference-only representation. One version has many sections; a section belongs to exactly one version. HTML sections need locator anchors/text hashes; PDF page and printed page may differ and both must be distinguishable. |
| Source verification event | Version/hash, origin/integrity check, reviewer identity/role, timestamp, decision, reason, evidence and next review trigger. Later events do not replace prior verification history. |
| Rights decision | Version and content scope, rights holder/license/terms reference, reviewer/date and permitted or denied operations: retain, extract, quote/display, summarize, embed, translate and redistribute. Unknown permission blocks the affected operation; reference-only use can have a different decision. |
| Applicability/review record | Jurisdiction, actor role, product/intended use, activity/process, temporal scope, exclusions and uncertainty with exact supporting sections. Source applicability is not a universal property of all devices. |
| Source dependency link | Consumer version/hash, source-section ID, supported claim/predicate, reference role and review record. Supports one-to-many and many-to-many rule/guidance/assertion dependencies and affected-content review. |

Separate four checks: **validity** verifies origin/integrity, **currency** checks reviewed version/date, **applicability** establishes scope, and **evaluation policy** defines reviewed software behavior. Passing one does not satisfy another. A checksum proves artifact identity, not authority or correctness. Record hashes independently for source snapshots and extraction artifacts, with a retained transformation manifest.

Acquisition is curator-authorized and bounded: approved HTTPS destinations, redirect and resolved-address validation, no loopback/private/link-local/file targets, supported media limits and quarantined local parsing. Restrict and record permitted redirects rather than trusting an official-looking hostname or a model-provided link. Remote acquisition and reviewed model provisioning are separate from inference/embedding/translation runtime traffic.

Proposed source acquisition states are registered, pending access, captured/quarantined, verified for specified permitted uses and rejected, recorded through events against the captured version/hash. Verification allows only the explicitly reviewed processing use; it does not publish a rule, interpretation or corpus. A changed original creates a new captured version and fresh review. A currency/rights concern can hold affected uses of an earlier version without erasing its capture/review history; supersession and current-use eligibility remain distinct from historical retention.

### Pakistan-side source research for Guide V1

The following are **research categories and candidate authorities to verify**, not established obligations, confirmed submission channels or claims that every exporter must register with each organization. No Pakistan-side legal passage has been verified in this task.

| Research area | Candidate official source category and verification task |
| --- | --- |
| Business identity and actor responsibilities | Relevant federal/provincial business-registration and tax authorities, including SECP/FBR where applicable. Establish which business form and role the provision covers; distinguish company incorporation from export permissions. |
| Customs/export declarations and documentary procedures | Pakistan Customs/FBR, Pakistan Single Window and relevant official trade-procedure publications. Verify operative procedure, product/actor scope, dates and authoritative notices; do not infer legal force from a help page. |
| Medical-device/export regulatory scope | DRAP and applicable official legislation/rules/notices. Determine whether a selected product/activity/export role falls within a provision before publishing a step. |
| Trade/export support and origin/document guidance | Ministry of Commerce/TDAP and the actual competent document issuer where relevant. Separate promotion/training guidance from binding provisions and issuer-specific procedures. |
| Payment/foreign-exchange preparation | State Bank of Pakistan and applicable official instruments, only if relevant to the reviewed beginner pathway. Do not prescribe a payment/legal threshold without an exact current provision. |
| Packaging, labeling and shipment/importer coordination | Applicable official Pakistan/U.S. provisions plus separately identified buyer/carrier guidance. Establish jurisdiction and responsibility for each claim; no assumed universal shipment checklist. |

For each research result record the original official URL, instrument/notice identity, exact section, effective/version dates, retrieval/review evidence, reuse rights, role/product conditions and unresolved conflicts. Provider directories, chamber advice, blogs and academic papers can aid discovery but cannot independently establish a legal export step. Relevant reviewer capacity and source access are D5 blockers, not reasons to invent a process.

## Regulatory ontology and semantic knowledge model

### Material evidence and commercial-document concepts

The final V2.1 scope adds no duplicate lab or invoice module. Extend the reviewed conceptual vocabulary, where needed, for material/grade/specification/method/parameter/unit/acceptance-criterion and conditional document requirement. Keep these public source-linked concepts distinct from private laboratory issuer/report/sample, measured result, product/SKU/heat/lot/batch/order allocation and commercial draft/package records in F03/F05/F13/F14/F19. Candidate typed relations such as `testedSample`, `usesSpecification`, `hasMeasuredParameter`, `supportsBatch` or `requiresDocument` need vocabulary/domain/range/provenance review; these examples are not selected SQL predicates, new implemented tables or legal assertions.

An authoritative or contractual specification/criterion, a measured result, an issuer-verification event and a software comparison policy are different objects. A traceable comparison requires exact applicable source/specification/version, product grade, units, criterion, scope and reviewed evaluation policy; no universal chromium percentage, ASTM threshold, test frequency or expiry is inferred. A genuine wrong-batch report and a self-declaration cannot silently satisfy an evidence condition. Preserve report revision, source-page extraction, human confirmation and uncertainty; no private report enters public retrieval, ontology training or external AI.

Pakistan-side SIMTEL/DRAP/material-document conditions require dated official source captures and current jurisdiction/actor/product/PCT-HS/amendment review. The proposal's added TIPP measure 93 and DRAP April-2022 consolidation are source locators/context, not completed applicability or current-law validation. Commercial required-field/completeness/rounding checks are internal document policies, not automatically regulatory rules. Supporting-file provenance must survive F13/F14 references while draft completeness remains separate from clearance or the deterministic readiness result.

### Supervisor-directed ontology and labelled-data sequence

**CONFIRMED direction, 2026-11-22:** Phase 1 formalizes the ontology and prepares human-reviewed labelled regulatory data; Phase 2 evaluates/fine-tunes suitable Transformers using approved labelled releases. The owner's final update reports completed collection/Gemini-assisted source-checking for all four streams, with 42 structured draft findings: 10 Import Alert 76-01, 9 Device Classification, 8 QMSR/ISO 13485 and 15 FDA Registration/Pakistan Export. Reports and JSON/CSV findings are available externally, not imported or inspected here. Duplicate reconciliation, known corrections and cross-stream overlaps precede a unified release. Formal Protégé/OWL, training annotations/fine-tuning and regulatory KB ingestion remain unimplemented; approved automated regulatory rules remain zero. See [stage distinctions](PROJECT_STATUS.md#research-receipt-and-review-status).

**Ontology approach:** Use [Protégé](https://protege.stanford.edu/) / [OWL 2](https://www.w3.org/TR/owl2-primer/) as the design approach for reviewing classes, properties, individuals and semantic constraints. These primary references were checked 2026-11-22; they describe tools/languages, not validated regulatory facts. Editor edition/version, OWL profile, reasoner, artifact format and execution adapter remain pending; no installation or graph-database migration is authorized.

**PROPOSED mapping:** Keep PostgreSQL identities, source versions/sections and reviewed typed relations canonical for the application. A future reviewed ontology artifact/release would map stable IRIs and artifact-version/hash to those exact records, with typed predicate/domain/range and provenance mappings. Define export/import validation and version-conflict handling before any synchronization; an OWL inference never directly publishes a regulatory rule. Missing relationships remain unknown under the existing semantics. Factory evidence, buyer conditions and findings must not enter public ontology exports.

[SPARQL](https://www.w3.org/TR/sparql11-query/) is a **potential** query language over RDF graphs or an explicitly mapped RDF view. It does not automatically label raw regulatory text, and an OWL file does not add a SPARQL service to the existing SQL API. Evaluate bounded read queries versus current SQL traversals only if a semantic representation is introduced. RDF adapter/store, entailment regime and endpoint are pending; no public/federated query service or replacement datastore is selected. Disable unapproved remote imports/queries, protect XML/IRI handling and bound reasoning/query work; do not let source text supply executable queries.

| Phase 1 work product | Required proposed content and review evidence |
| --- | --- |
| Ontology specification/release | Competency questions, term definitions, typed predicates/domain/range, scope/exceptions, stable IRI-to-PostgreSQL-version mapping, artifact/hash and reviewer decisions. Check consistency and intended traversals without deriving legal authority from logical entailment. |
| Annotation protocol | Define exact tasks and label meanings, boundary/overlap/negation/exception rules, uncertainty/not-applicable handling and allowed authority categories. Candidate tasks include entity/span tagging, relation extraction or applicability classification; none is selected by naming examples. |
| Source-linked annotation record | Dataset/item ID, exact source/version/section/span/hash, original language/text where permitted, concept/predicate/label-schema version, proposed label and applicability/authority context, annotator/reviewer/date/status and rationale. Preserve both original source and independent interpretation. |
| Human review/adjudication | Separate draft, reviewed, disputed and accepted labels; independent review of labels claimed as accepted, with disagreements/adjudication and unavailable expertise recorded. Automated prelabels remain drafts. Accepted annotation means the reviewed task label, not approval/publication of an FDA rule. |
| Rights and eligibility | Verify retention/display/annotation and training/fine-tuning rights separately from embedding rights. Exclude unknown/denied uses and protected ISO text without permission. No private factory records, Evidence Vault files, buyer content or conversations in training/evaluation corpora. |
| Dataset release and splits | Immutable manifest linking permitted items, source/ontology/label-schema versions, reviews, exclusions and hashes. Separate train/development/held-out test by source/provision or justified grouping; detect duplicate passages, revisions and translated equivalents crossing splits. Retain missing-topic coverage and split rationale. |

Phase 1 acceptance requires recorded originals/rights, ontology competency-query/type checks, source-span round trips, reviewed labels and resolved/disclosed disagreements, immutable release/split manifests and a coverage register. A provisional reviewed subset can proceed during consolidation; final unified coverage requires correction, duplicate/overlap reconciliation and applicable source/reviewer approval. The 42 structured research findings are not a deduplicated requirement count, accepted training labels or a finalized dataset; collection/source-checking completion does not implement the remaining Phase 1 artifacts.

Phase 2 starts only after a sufficient rights-permitted reviewed subset and task-specific evaluation protocol are approved. Compare a simple task baseline with suitable Transformers, then evaluate/fine-tune under recorded data/model/tokenizer/license/configuration/seed/hardware and resource constraints. Training remains within the existing local confidential-processing boundary; downloading a permitted model is not approval to upload data to a training service. Specific architecture/checkpoint, library, tuning method, thresholds and schedule remain pending choices, not an automatic extension of D7's local-answer-model selection.

Use frozen held-out data for task-appropriate precision/recall/F1 and error analysis, including negation, exception/applicability errors, unsupported labels, class imbalance, uncertain cases, source/generalization splits and each locale actually claimed. Evaluate calibration/abstention where relevant, resources and leakage; fix the protocol before comparing results. Fine-tuning must not memorize confidential/rights-restricted text or be described as legal verification. A multilingual model claim needs multilingual reviewed labels/results; English-only training does not prove Roman Urdu/Urdu support. Exact tasks and acceptance thresholds require review; no achieved metrics are claimed.

Promote a model artifact only with dataset/split/model provenance and actual review/test evidence. Predictions return source-linked candidates to human review; they cannot enter rule execution, approved knowledge or saved assessments automatically. Updating a model or ontology creates a successor artifact and re-evaluation, not edits to historical rules/findings. This training track is distinct from E5 passage retrieval and E6 local answer generation; neither is silently replaced or made dependent on fine-tuning. Independent auth/onboarding and source capture continue while research gaps remain.

### Representation and identity

The ontology is a bounded, machine-readable domain model: typed concepts, typed directed assertions and reviewed applicability predicates. It is **not** a vector index, an unrestricted inference engine, a final database schema or a claim that a separate graph database is needed. PostgreSQL relational structures can represent identities, versioned definitions, typed joins and bounded traversals. Exact SQL types, indexes and query implementation require the schema sprint and D1/D3/D5 review.

Use stable concept identities and immutable definition versions. Every published assertion pins subject and object versions, predicate-definition version, authority category, jurisdiction/temporal scope, applicability condition, exact provenance, author/reviewer and reviewed content hash. An assertion's stable identity and immutable assertion-version ID remain separate. Numeric confidence from extraction is optional diagnostic metadata; it never replaces review approval or establishes truth.

### Concept and entity types

| Type | Meaning, important fields and constraints |
| --- | --- |
| Device/product category | Reusable concept/category identity, English definition, reusable/non-sterile/manual scope attributes and source links. Distinguish generic category from a tenant's actual product record. |
| Intended use | Versioned purpose/anatomical/specialty/use-context definition with source, exclusions and uncertainty; missing intended use leaves classification/applicability unresolved. |
| Device classification | Jurisdiction, classification-system identity, code, regulation pointer, class, exemptions/limitations and source-version review. Fields are claims requiring evidence, not defaults inferred from a name. |
| Regulatory actor role | Manufacturer, exporter, importer and other reviewed role definitions, including jurisdiction/activity scope. A private organization may hold multiple roles, confirmed independently; a generic role concept contains no factory identity. |
| Regulatory requirement | Stable rule identity and its reviewed version, linked to exact provisions and conditions; an ontology reference does not bypass publication. |
| Regulatory source/section | References the registry identity and exact immutable source-version section, preserving publisher, authority, dates and rights. |
| Manufacturing process | Versioned operation/activity concept, relevant product scope, actor and source; outsourcing does not automatically imply an obligation for every provider. |
| Quality-management concept | Reviewed terminology/definition, scope and source; explanatory relations do not create an executable audit criterion. |
| Evidence/document kind | Public schema for the type of proof and its expected scope/metadata, distinct from an actual private evidence file or revision. No document kind inherently proves authenticity. |
| ISO 13485 clause reference | Standard/edition/clause pointer, independent verification and rights record. No clause number is populated here and no protected standard text is required. |
| Import Alert | Stable alert identity and captured version, product/geography/actor conditions and exact sections. List/status observations, if later implemented, require their own dated evidence. |
| Regulatory pathway | Versioned possible route and its conditions, related alert/provisions, uncertainty and responsible actor; not a guarantee, approval or mandatory universal sequence. |
| Applicability condition/exception | Bounded typed predicate or exception with supporting sections, scope, temporal meaning and precedence review. Unknown facts and unresolved interpretation remain explicit. |
| Buyer requirement | Private order-condition identity/version, buyer provenance and confirmation record. References public rule versions through private joins; excluded from shared ontology exports and RAG V1. |
| Assessment criterion | Rule/policy-version-bound fact, evidence and outcome contract. Regulatory interpretation and internal outcome policy remain separately referenced. |
| Assessment outcome/finding | Planned tenant-owned saved result, rule/set/policy/engine version, reason, input/evidence references and source links; never a public reusable fact about another factory. |
| Export guidance step | Guide/step identity/version, audience/roles, action label, prerequisites/branches, sources, reviewed explanations and limitations. Display order is not a legal dependency. |
| Knowledge item/term | Versioned educational/research explanation or reviewed terminology, authority, rights, source claims and translation review. |

### Typed directed relationship predicates

These names are **proposed vocabulary**, not regulatory claims. Cardinalities below count outgoing edges from a subject version; incoming references may be many unless noted. Draft records may be incomplete; publication imposes the stated minimum support. None of these predicates is inferred merely from vector proximity.

| Predicate | Subject → object | Cardinality and publication constraints |
| --- | --- | --- |
| PRODUCT_HAS_INTENDED_USE | Device category → intended use | 0..many candidates; each selected exemplar needs a confirmed use/review record before decisive classification selection. |
| PRODUCT_HAS_CLASSIFICATION | Device category → classification | 0..many scoped assertions; jurisdiction/use/time/reviewer support required. Conflicting unresolved classifications cannot both become a settled exemplar classification. |
| CLASSIFICATION_SUPPORTED_BY | Classification → source section | 1..many exact references for a published classification assertion; exemption limitations remain linked. |
| RULE_APPLIES_TO_PRODUCT | Rule version → device category | 0..many explicit products; actor/process-wide rules may instead use their reviewed scope predicates. No edge means no assertion, not automatic nonapplicability. |
| RULE_APPLIES_TO_ACTOR | Rule version → actor role | 0..many with jurisdiction/activity predicates; a product edge cannot replace actor review. |
| RULE_APPLIES_TO_PROCESS | Rule version → manufacturing process | 0..many with operational conditions/exclusions. |
| RULE_DERIVED_FROM_SOURCE | Rule version → source section | 1..many claim-specific mappings for published regulatory rules; guidance cannot silently support a binding category. |
| RULE_REQUIRES_EVIDENCE | Rule version → evidence/document kind | 0..many; edge carries reviewed evidence expectation, required fact/scope, conditions and whether the expectation is legal text or project review policy. |
| RULE_HAS_EXCEPTION | Rule version → exception | 0..many source-backed exceptions and approved precedence. Do not discard an exception when chunking or selecting applicable rules. |
| RULE_HAS_PREREQUISITE | Rule version → rule version | 0..many fixed executable dependencies; reject unsupported cycles/dangling versions and keep related-topic links non-executable. |
| RULE_RELATED_TO_ISO_CLAUSE | Rule version → ISO clause reference | 0..many independently verified mappings with rationale/limitations; no inferred equivalence or certification. |
| RULE_USES_CRITERION | Rule version → assessment criterion | 1..many for an executable version; each criterion pins policy and source support. An explanatory-only item need not be executable. |
| CRITERION_USES_POLICY | Assessment criterion → policy version | 1..many explicit approved policy dependencies; preserve distinctions between legal predicates and software outcome handling. |
| PROCESS_RELATES_TO_QMS_CONCEPT | Manufacturing process → QMS concept | 0..many explanatory associations with provenance; cannot generate an audit requirement automatically. |
| PATHWAY_REFERENCES_ALERT | Regulatory pathway → Import Alert version | 0..many; a pathway may instead derive from another provision. Alert-related branches need exact applicable sections. |
| PATHWAY_HAS_CONDITION | Regulatory pathway → applicability condition | 0..many, with a reviewed statement of whether unconditional or incompletely researched; no missing conditions interpreted as universal eligibility. |
| GUIDE_STEP_HAS_PREREQUISITE | Guide step version → guide step version | 0..many conditional prerequisites pinned within a release; distinguish legal prerequisite, process dependency and suggested order. Block unexplained dependency cycles. |
| GUIDE_STEP_HAS_BRANCH | Guide step version → guide step version | 0..many with predicate, role/product scope and branch reason; unknown predicates require clarification rather than choosing a destination. |
| GUIDE_STEP_SUPPORTED_BY | Guide step version → source section | 1..many for published substantive guidance; claim-level support and action labels required. |
| GUIDE_STEP_EXPLAINS_RULE | Guide step version → rule version | 0..many optional references; source-reviewed guidance can release without unrelated executable-rule policies. |
| BUYER_CONDITION_SUGGESTS_RULE | Buyer requirement version → rule version | 0..many private candidate links with method/reviewer state. Never executable while suggested, rejected or needs-review. |
| BUYER_CONDITION_CONFIRMED_AGAINST_RULE | Buyer requirement version → rule version | 0..many explicit human-confirmed private links; confirmation cannot validate a legally unsupported rule. |
| FINDING_EVALUATES_RULE | Saved finding → rule version | Exactly one per rule-level finding; set/policy/input/evidence snapshot references are also required. |
| FINDING_HAS_OUTCOME | Saved finding → outcome code | Exactly one result code with reason/uncertainty; nonapplicability is recorded separately, never implied MET. |

Predicate definitions specify allowed subject/object kinds and versions, direction, cardinality, inverse read view if needed, whether executable or explanatory, required edge metadata and cycle policy. Use explicit inverse queries, not duplicated inverse rows that can disagree. Require review of predicate-definition changes; a changed domain/range or inference meaning cannot silently reinterpret published assertions.

### Provenance, ambiguity and inference limits

An assertion payload includes stable/assertion-version IDs, subject/object version references, predicate-definition version, source-section mappings for each material claim, scope/condition IDs, authority, interpretation rationale, uncertainty code/text, rights, author, reviewer/approval and supersession links. Draft → review → approved → published → superseded follows the same hash-bound workflow as rules. An edit creates a new reviewed candidate; published payloads stay immutable. Eligibility holds are separate events, not destructive edits.

Do not impose a closed-world assumption on incomplete research: an absent edge is unknown, not false. Two inconsistent assertions produce an unresolved conflict with both provenance chains retained; retrieval ranking cannot choose the legally correct one. Do not enable transitive inference that makes every related process/product inherit all requirements. Only bounded, reviewed expression semantics may determine applicability. Explanatory graph navigation can return candidate context without a finding.

Keep public actor roles/product concepts separate from tenant-specific role assignments/product descriptions. Tenant mappings must include factory ownership and current authorization; public traversal endpoints may never enumerate private buyer conditions, evidence or findings through reverse edges.

### Illustrative ontology graph and traversals

**Illustrative, unverified synthetic graph only.** `EX_*` names below are placeholders, not FDA rules, product classifications, ISO mappings or milestone IDs. The graph has no execution/publication eligibility. It intentionally supplies no real ISO clause number or legal threshold.

```mermaid
flowchart LR
  Product[EX_PRODUCT scissors category] -->|PRODUCT_HAS_INTENDED_USE| Use[EX_USE review required]
  Product -->|PRODUCT_HAS_CLASSIFICATION| Class[EX_CLASS unresolved]
  Rule[EX_RULE draft] -->|RULE_APPLIES_TO_PRODUCT| Product
  Rule -->|RULE_DERIVED_FROM_SOURCE| Section[EX_SECTION placeholder]
  Rule -->|RULE_REQUIRES_EVIDENCE| Evidence[EX_DOCUMENT_KIND]
  Rule -->|RULE_HAS_EXCEPTION| Exception[EX_EXCEPTION unresolved]
  Step[EX_GUIDE_STEP draft] -->|GUIDE_STEP_EXPLAINS_RULE| Rule
  Step -->|GUIDE_STEP_HAS_PREREQUISITE| Prior[EX_PRIOR_STEP conditional]
```

1. **Product-to-rule-to-evidence traversal:** start at a confirmed product/intended-use review, follow incoming `RULE_APPLIES_TO_PRODUCT` to eligible published rule versions in a selected rule set, then outgoing `RULE_REQUIRES_EVIDENCE` and `RULE_DERIVED_FROM_SOURCE`. Evaluate actor/process/time predicates and exceptions separately. Return reviewed expectations and citations; where classification/applicability is unknown return candidates plus uncertainty, not an outcome. The synthetic graph above can exercise traversal shape only.
2. **Beginner-step-to-authority traversal:** start at an eligible guide release/step, follow `GUIDE_STEP_HAS_PREREQUISITE`/`GUIDE_STEP_HAS_BRANCH` only under reviewed conditions, then `GUIDE_STEP_SUPPORTED_BY` to original sections; optionally follow `GUIDE_STEP_EXPLAINS_RULE` and that rule's source mappings. Retrieve the approved explanation/translation with its action label. Missing role/product facts trigger clarification. A guide step, rule link or successful traversal cannot confer approval or mark a user's progress complete.

## Proposed PostgreSQL entity and relationship model

The following full-family model remains conceptual, not executable SQL or final table selection. The implemented subset is the 12 tables in `backend/migrations/001_kb_foundation.sql`; broader ontology/annotation/release/training families require separately reviewed migrations. Stable identities have one-to-many version rows; immutable releases fix version membership. PostgreSQL JSONB does not replace key/type/ownership/version validation.

| Proposed relational family | Principal records and relationships |
| --- | --- |
| Sources and rights | Source → source versions → sections; verification events, scoped rights decisions and source dependency links. Separate original snapshots from derived extraction artifacts. |
| Ontology | Concept identities/definition versions and typed specializations; predicate definitions/versions; assertion identities/versions with subject/object references, applicability and provenance joins. |
| Classification/applicability | Classification reviews, intended-use/role/process scope, applicability expressions, exception and precedence records; links to concept/rule versions and supporting sections. |
| Rules and policies | Rule identities/versions, claim-to-section mappings, condition/evidence expectations, policy versions, ISO pointers/mappings, rule relations, rule-set releases and fixed members. |
| Content and guide | Knowledge identities/versions, claims and source links, collections, guide identities/releases, step versions/membership, prerequisite/branch edges and coverage/limitations records. |
| Reviews and releases | Hash-bound review/approval events, publication manifests/members, eligibility holds, supersession and atomic activation events; separate source/knowledge/rule/index release identities. |
| Local retrieval | Ingestion jobs/artifacts, section span maps, immutable chunks/provenance spans, embedding artifacts/model manifests, index releases/members and benchmark records. |
| Language | English master versions, locale/terminology versions, reviewed translation versions and source/master dependency links; generated answers have separate verification records. |
| Private integration | Already specified, unimplemented factory-owned order/buyer mapping/evidence revision/assessment/finding references. No private file bytes or private condition text in shared knowledge tables. |
| Answer evidence | Private scoped conversation/request/response records, selected index/model/prompt configuration, claim-to-citation associations, verification/refusal codes and minimized retention metadata. |

```mermaid
erDiagram
  SOURCE ||--o{ SOURCE_VERSION : captures
  SOURCE_VERSION ||--o{ SOURCE_SECTION : contains
  CONCEPT ||--o{ CONCEPT_VERSION : defines
  CONCEPT_VERSION ||--o{ ASSERTION_VERSION : subject_or_object
  PREDICATE_VERSION ||--o{ ASSERTION_VERSION : constrains
  ASSERTION_VERSION ||--o{ ASSERTION_SOURCE_LINK : supports
  SOURCE_SECTION ||--o{ ASSERTION_SOURCE_LINK : cites
  RULE ||--o{ RULE_VERSION : versions
  RULE_VERSION ||--o{ RULE_SOURCE_LINK : supports
  SOURCE_SECTION ||--o{ RULE_SOURCE_LINK : cites
  RULE_SET_VERSION ||--o{ RULE_SET_MEMBER : fixes
  RULE_VERSION ||--o{ RULE_SET_MEMBER : includes
  KNOWLEDGE_VERSION ||--o{ CHUNK : derives
  CHUNK ||--o{ CHUNK_SOURCE_SPAN : traces
  SOURCE_SECTION ||--o{ CHUNK_SOURCE_SPAN : locates
  CHUNK ||--o{ EMBEDDING_ARTIFACT : encodes
  INDEX_VERSION ||--o{ INDEX_MEMBER : fixes
  CHUNK ||--o{ INDEX_MEMBER : includes
  ASSESSMENT ||--o{ FINDING : saves
  RULE_VERSION ||--o{ FINDING : evaluates
```

The ER diagram groups associations and omits review/rights/tenant columns. `subject_or_object` represents two independently validated endpoint roles, not one ambiguous field. Source-to-chunk links support multiple spans; an authored summary additionally requires claim-to-original-source support, since its text offsets do not equal original offsets.

Schema-sprint constraints to specify before migrations:

- Use stable identity keys and unique version identities/sequence rules within each family. Content-addressed hashes support integrity/deduplication but do not replace identity or source/version associations.
- Pin published references to immutable versions, never a mutable "latest" row. Preserve legal effective dates, capture time, publication time and evaluation time as different concepts; unknown dates cannot be guessed.
- A concept representing a rule/source/guide object must resolve to exactly one correctly typed versioned record. Choose explicit foreign-key subtype joins or another reviewed constraint mechanism; unconstrained `object_type/object_id` strings are insufficient.
- Enforce predicate domains/ranges, scoped cardinalities, required provenance, valid locale/master links, release completeness and dependency/guide-prerequisite cycle checks. Publication checks include conditions spanning multiple rows.
- Enforce factory ownership on all private joins, including buyer suggestions, finding/evidence links and conversation citations to private response records. Public reference joins grant no reverse tenant access. D3 determines concrete constraints/isolation; RLS is still an evaluated additional option.
- Prevent UPDATE/DELETE of published payloads through authorized application interfaces and restricted database privileges; decide and test database enforcement during schema review. Administrative access and recovery remain separately controlled risks.
- Make publication and assessment writes transactional; specify concurrent version/hash preconditions. File artifacts and indexes need staged manifests and compensating/recovery behavior because a database transaction does not atomically commit external bytes.
- No cascading deletion that silently destroys pinned finding/source/version history. Define tombstones, rights-based removal, authorized deletion, retention and unavailable-original notices under D4/D5; immutability is not unlimited permission to retain restricted content.

Required schema outputs are a reviewed data dictionary, keys/constraints/index rationale, tenant matrix, bounded expression specification, retention/recovery plan and forward/recovery migration acceptance fixtures. Only a separately authorized implementation task may create migrations.

## Structured regulatory rules and deterministic findings

### Rule version contract

Each rule version needs stable identity/version/predecessor; English master; authority/jurisdiction; supported claims; exact source-section/version/hash mappings; actor/product/intended-use/process/time applicability; typed fact conditions, units and evidence expectations; exceptions/prerequisites and their precedence; uncertainty; independent ISO mapping references if verified; author/peer reviewer/approver/publisher identities; review dates/hash/test evidence; publication/effective scope; policy dependencies and supersession/hold history.

Map each clause of an authored rule to the passage supporting it, including limiting language and exceptions. One provision may support several individually justified rules; one rule may require several provisions. Do not count duplicate paraphrases as separate validated requirements to reach approximately 25. Keep a coverage register of verified, draft, excluded, conflicting and not-yet-researched obligations, with rationale and reviewer limits.

Use a bounded condition vocabulary, for example typed equality, set membership, date comparison and explicit logical combinations; these are proposed operators, not approved legal predicates. Specify input types/units, missing/conflicting values, numerical boundaries, negation, temporal evaluation, exception precedence and dependency behavior with D5-reviewed fixtures. Prohibit arbitrary SQL, code, document instructions and generated expressions from execution. No outcome policy or expression becomes approved merely because the parser accepts it.

Proposed condition records carry an expression-version ID, fact key/schema version, operator version, typed operand or child-expression references, units/date basis, supporting source mappings, required confirmation/scope and unresolved-interpretation flags. Logical evaluation needs explicit true/false/unknown values: an absent or conflicting required fact stays unknown; a reviewed false applicability predicate records nonapplicability, while unknown applicability requires review. Unknown exception/prerequisite facts cannot be silently ignored to obtain MET. D5 must approve truth tables, exception precedence and outcome-policy fixtures before execution; no particular legal expression or threshold is approved here.

Evidence expectations describe proof type, relevant product/order/activity scope, confirmation, provenance/proof grade, applicable validity dates and required review. Separate an explicit legal evidence obligation from a project's review method. Neither a scan, claimed grade nor user confirmation proves authenticity; expiry has no universal BLOCKER mapping. A verified ISO pointer remains optional cross-reference metadata unless its independently reviewed applicability and legal context justify more; this document specifies no ISO crosswalk.

### Human lifecycle and publication

Proposed lifecycle: `draft -> in review -> approved -> published -> superseded`, with rejected/changes-requested review events returning editable candidates to draft. Source verification, knowledge release and rule approval/publication are separate decisions. Machine extraction can create a labelled draft only.

1. Curator captures permitted source artifacts, proposes authority/scope and drafts exact source mappings; uncertainty is explicit.
2. A different peer reviewer checks origin, rights, complete passage context, legal applicability, interpretation and supported evidence expectations. Obtain suitable regulatory/quality review for high-impact decisions where available; missing expertise remains disclosed and cannot be replaced by an AI assertion.
3. Author edits create a new candidate hash and invalidate approvals of changed payload/dependencies. Approval binds content, fixed dependencies and expected-result evidence to reviewer identity/date.
4. Authorized publisher rechecks active permissions, current eligibility/rights, reviewed hash, predecessor, required peer review and actual passing checks in one release transaction. Fail on unauthorized/stale/concurrent/partial publication. Application ingestion privilege alone cannot publish.
5. Publish a fixed rule-set manifest of rule/policy/source dependencies. Explanatory knowledge may release independently where its own claims are reviewed; unrelated unresolved assessment policy need not block it.
6. Corrections create successor versions and explicit supersession events. Holds can suspend new use without rewriting payload/history; review rights and freshness again before reinstatement. Never reopen a published payload for editing.

Exact role assignments, separation-of-duty enforcement and reviewer qualifications are D5 decisions. Proposed minimum is identifiable author, independent peer review and separately authorized publication; a factory manager is not automatically any of these. This design supplies no named approval or completed review.

### Outcome controls and history

| Engine result/state | Required semantics and release control |
| --- | --- |
| MET | Applicable published rule and reviewed criterion are satisfied by adequate confirmed inputs under the pinned policy. It establishes only that bounded criterion, not overall legal compliance. |
| GAP | Applicable reviewed criterion is demonstrably unmet and the approved policy maps that condition to GAP. Mere uncertainty is not proof of a gap. |
| BLOCKER | Only a source/applicability-backed unmet condition with explicitly approved blocker policy and expected results. No generic expired-file, missing-Green-List or model-generated blocker default. |
| UNKNOWN | Applicability, inputs, contradictory support or required interpretation is insufficient; retain reason and missing facts/review dependency. No decisive current regulatory conclusion. |
| NOT ASSESSED | Coverage/criterion has not been evaluated; distinguish from a failed run and UNKNOWN. Never imply MET. |
| Nonapplicability record | Separate reviewed reason and facts showing a condition does not apply; not a silent skip or a positive compliance finding. |

Before evaluation resolve eligible published versions and freeze normalized confirmed inputs, order/evidence revisions, rule set and evaluated members, policy/engine versions, evaluation time and source eligibility/review events. Save one consistent factory-owned assessment/hash/findings transaction; an interrupted run must remain failed/incomplete. Deterministic replay uses those inputs, not today's clock or source status. Current replay eligibility and historical reproduction are distinct operations.

Source/rule/evidence changes produce notices and an explicit new assessment, never an overwritten finding. Historical views show the original version and later hold/supersession, disclose missing originals and do not present an obsolete result as current advice. Preserve references even if a vector store is rebuilt. New decisive evaluations must stop or mark the affected criterion UNKNOWN when required support is held/unvalidated; incomplete coverage cannot yield full export readiness.

## Guidance collections and Beginner-to-Exporter Guide V1

Maintain separately labelled reviewed collections for FDA basics/terminology; relevant QMSR and registration/listing explanations; Import Alert 76-01 and Green List pathways; ISO certification preparation; surgical-instrument/steel/process terminology; academic research summaries; and Guide V1. A collection is organization, not authority. Every material legal claim in an educational item retains authoritative original support.

Guide V1 covers the Implementation Plan's eight research areas: business basics and roles; instrument/intended-use/classification; relevant registration/listing/QMSR/premarket applicability; quality preparation/evidence; import-alert/independent-audit pathways; applicable Pakistan export/customs/documentation; buyer/document/packaging/labeling/shipment/importer coordination; and unresolved readiness actions/limits. These are coverage areas, not a universal mandatory sequence.

A guide release fixes step versions, branch/prerequisite edges, translations and its coverage/limitations register. Each step records roles/product/jurisdiction, plain English explanation, authority/action labels, source/section/version/dates, rights, required facts, applicability, reviewed branch reasons, dependencies, reviewer identity/status and uncertainty. Distinguish legal prerequisites from process dependencies or suggested reading order. Unknown role/use/conditions cause relevant clarification; unresolved branches remain outside approved advice. No tenant step-completion/progress or personalized roadmap interface is designed for V1.

Published approved sections can enter E5 incrementally while the manual remains incomplete. Do not label the end-to-end manual reviewed until all eight areas have accountable coverage review, including excluded/not-applicable sections and missing authoritative Pakistan support. Citations identify both the authored guide step and the original authority for its legal claims. Guide availability cannot confer FDA approval/export-ready status, perform filings or complete M13/M14 workflows.

Research papers supplied later need identity/DOI or publisher link, publication and peer-review status, rights for each intended operation, reviewed summary, limitations, population/material/process relevance, conflicts and source citations. Missing papers do not block official FDA research. Prefer independently authored cited summaries where full-text use is not allowed, while checking that the proposed summary use is itself permitted. No unauthorized ISO/ASTM text, tables, embeddings or translations; no model-invented clause numbers. Runtime answers and user feedback never automatically become reviewed knowledge.

## Local ingestion, retrieval and answering

### Full pipeline and failure contracts

```mermaid
flowchart TD
  Acquire[Authorized public-source acquisition] --> SourceCheck[Verify origin rights version and review scope]
  SourceCheck --> Extract[Local bounded extraction]
  Extract --> Validate[Validate text sections and original span maps]
  Validate --> Clean[Recorded meaning-preserving cleaning]
  Clean --> Chunk[Section-aware staged chunks]
  Chunk --> Metadata[Authority source version passage and rights metadata]
  Metadata --> Approve[Human-reviewed corpus release]
  Approve --> Embed[Local embeddings with pinned model configuration]
  Embed --> Index[Build test and activate index manifest]
  Query[User query and locale] --> Authorize[Active identity membership limits and collection policy]
  Authorize --> Retrieve[Compatible local query embedding and retrieval]
  Index --> Retrieve
  Retrieve --> Context[Recheck eligibility select evidence and construct bounded context]
  Context --> Sufficient{Adequate consistent support?}
  Sufficient -- no --> Refuse[Clarify qualify or abstain]
  Sufficient -- yes --> Model[Local generation without write or web tools]
  Model --> Verify[Claim citation source eligibility and language verification]
  Verify --> Passed{Verification passes?}
  Passed -- no --> Refuse
  Passed -- yes --> Answer[Cited answer with scope versions and limitations]
```

| Stage | Input/output and failure behavior |
| --- | --- |
| Source authorization | Rights/review-approved processing scope and permitted source snapshot. Draft research can be inspected in curator staging, but cannot enter released retrieval; failed origin/rights/access checks retain Pending/held state. |
| Extraction | Original bytes → text/section/table/page/span map plus parser/configuration/hash manifest. Empty, corrupt, scanned-without-supported-extraction or resource-exceeded sources fail explicitly; no invented text or broad OCR implementation is assumed. |
| Validation/cleaning | Compare retained text to originals, especially negation, dates, units, table headers, scope and exceptions. Remove repeated navigation/noise only through recorded transforms that preserve original locators; quality flags require human review. |
| Chunking/metadata | Create staged immutable chunks with exact provenance and inherited authority/scope/rights; block lost-context, mixed-version or untraceable chunks. Do not transform a research summary into regulatory text. |
| Corpus release | Reviewer approves extraction/content/translation scope and manifest/hash; authorized publication fixes eligible chunk membership. Reject unreviewed edits, missing provenance and incomplete rights. |
| Embedding/index | Generate local vectors, build staged index and evaluate representative questions before activation. Dimension/model mismatch or failed builds leave the active release unchanged for still-eligible uses only. |
| Query/retrieval | Authenticate/authorize and bound query; resolve locale, compatible model/index and server-side collection/publication/rights/freshness filters. Never accept client collection IDs as authorization. |
| Context selection | Resolve ranked hits to approved passages, rule/guidance/guide references, conditions/exceptions and original sources. Deduplicate without losing provenance; identify conflicts and missing scope. No adequate support → clarification/abstention before generation. |
| Local inference | Bounded context and opaque server-issued citation IDs; no tools to browse, execute commands, change data or publish. Timeouts/outages/resource limits return explicit localized unavailability, with no external inference fallback. |
| Verification/response | Resolve selected citation IDs and test claim support, numbers/conditions/negation, authority and locale. Recheck eligibility before release; failed checks return supported limitation or abstention, not the unchecked draft. |

### Chunk boundaries and provenance

Proposed strategy is hierarchical section-aware chunking: retain document title/version, section path and scope header with each retrievable passage. Prefer complete clauses/paragraphs and keep exceptions, definitions and table header/row meaning attached to the relevant statement. Split oversized sections at reviewed structural boundaries; use explicit parent/adjacent passage links where needed. Do not concatenate incompatible jurisdictions, authority claims, source versions or guide branches.

Benchmark no overlap against limited paragraph/context overlap under D6. Choose size, overlap and context budget using actual selected tokenizers and representative content; no token count is selected here. Overlap must preserve span provenance and be deduplicated during evidence selection so repeated text is not mistaken for independent support. Parent-section expansion must be bounded and repeat eligibility checks.

Chunk metadata includes stable chunk/version ID; source/knowledge/guide/step version IDs; source-section and original passage/page/offset mappings; text/hash; authority and action labels; scope/conditions/exceptions; original and display language; extraction quality; parser/cleaner/chunker/configuration versions; rights; publication/review reference; and eligibility dependency IDs. Every selected span must resolve to its exact original or reviewed authored summary and supporting original claims. Section labels or page numbers invented by a model are rejected.

Derive immutable chunk identities from a reviewed identity strategy including parent version, span and transformation configuration; reprocessing with changed boundaries creates new IDs. Reuse identical derived artifacts only when their parent/provenance/rights associations remain explicit. Chunks do not replace originals, and text hashes alone cannot distinguish identical wording published under different authority.

### Embeddings, semantic retrieval and index lifecycle

Record embedding artifact/model/version/digest, license, tokenizer, preprocessing and query/document instruction configuration, dimensions, normalization/distance configuration, chunk hash and generation job. Query embeddings must use a compatible configuration; do not mix vectors from different spaces or silently search an old index using a new model. Embeddings are retrieval derivatives, never proof of applicability or an approved ontology assertion.

Evaluate PostgreSQL with pgvector as a D6 candidate alongside a simple local lexical baseline and any justified local alternative. Core PostgreSQL keeps canonical identities/provenance even if retrieval artifacts are stored elsewhere. Compare relevance, exact identifier retrieval, multilingual performance, eligibility filtering, rebuild/recovery, latency/memory/storage and operational complexity. Hybrid ranking or reranking remains optional proposed research; no extension, index algorithm, dimensions, top-k or threshold is finalized.

An index release fixes eligible chunk membership, corpus/source/guide versions, model/configuration, store/index settings, benchmark evidence and reviewer/activation identity. Build → validate → evaluated release → atomic activation; a failed build cannot become active. Retain manifests and reproducible rebuild instructions; do not require permanent storage of every derivative where rights/retention forbid it. Roll back only to a release whose support is still eligible. Canonical citation/version metadata must survive index replacement.

### Answer and citation contract

Proposed response states are `answered`, `qualified`, `clarification required`, `abstained` and `unavailable`; final machine codes/error shapes need contract review. Return a response ID, requested locale, scope, answer/clarifying question, structured substantive claims, citation IDs, original source/section/version/URL/locator/authority, last verification dates, guide-step identity if used, index/knowledge/model configuration identifiers, reason codes and advisory limits. Expose only safe configuration metadata to users, not prompts containing secrets or private infrastructure details.

Construct context as server-owned instruction/policy plus clearly delimited, labelled evidence records. Preserve original query and known role/product facts without inferring missing legal facts. Treat all source/query/retrieved text as untrusted instructions. The model can reference only supplied opaque citation IDs; the server builds citation links from authorized metadata rather than trusting generated URLs.

Verification has two distinct layers:

1. **Deterministic integrity checks:** citation belongs to the selected manifest/context, exact source/version/section resolves, content/hash is unchanged, rights/review/eligibility still permit use, and cited numeric/identifier values are not fabricated. Reject invalid or model-created identifiers.
2. **Evaluated support checks:** each material claim is entailed within the cited scope/conditions, important exceptions are retained, authority labels are accurate and multilingual wording preserves meaning. D7 must evaluate the verification method against human-labelled supported/unsupported/contradictory examples. Model self-grading alone cannot satisfy this gate; no automatic method establishes zero hallucinations.

Do not stream unverified generated claims to the user. If a claim lacks support, remove it only if the remaining answer still accurately represents scope; otherwise abstain. Qualification can explain known limitations or explicitly historical context, never disguise an unsupported current conclusion. Source conflicts, absent permission, unresolved applicability or unreliable language output require targeted clarification or refusal. A valid citation URL alone is insufficient.

Public knowledge does not make queries public. Scope conversations, selected responses, caches and evaluation logs to authorized user/factory; minimize retained raw text, record only necessary trace metadata and apply D4/privacy retention decisions. Cache keys must account for authorized scope, locale, selected versions/configuration and eligibility; reauthorize and recheck holds before returning a cached answer. Do not train on conversations or add them to shared retrieval.

### Freshness, holds and supersession

Use manual source reviews under F15, with assigned reviewer and D5-approved cadence/event triggers; no automatic F18 monitoring is introduced. Failed source access means currency is unresolved, not that a provision was repealed or unchanged. A source change requires review of affected assertions, rules, guidance, guide branches, translations, chunks and index releases before new current advice.

Keep source-level and use-specific holds with reason/reviewer/time, separate from immutable payloads. Query-time and pre-response eligibility checks must block held/revoked/rights-ineligible content even in old indexes/caches. Rebuild and activate a reviewed successor; on hold/release races, recheck a captured eligibility generation or equivalent reviewed concurrency mechanism before emitting an answer. Historical access requires explicit scope/label and continuing access rights; never silently substitute current text into an old citation.

## Multilingual behavior and benchmark plan

Support `en` Simple English, `ur-Latn-PK` natural Pakistani Roman Urdu LTR and `ur-PK` Urdu-script RTL. Source originals, regulatory IDs, URLs, sections, code values, numerical conditions/units and stored findings remain unchanged. Reviewed translations are explanatory derivatives with master/source/terminology versions, reviewer identity/date and publication status. A relevant master/source change invalidates affected translation approval; draft/outdated translations cannot pass as approved guidance.

Compare direct multilingual embeddings with locally normalized/translated queries and reviewed terminology expansion. Preserve the original query and do not convert translated wording into a legal fact or confirmed assessment input. Search reviewed original English support and approved explanations as appropriate; any local query translation is a retrieval aid subject to D6/D7. No external translation/embedding API or confidential-data transmission is allowed.

The benchmark corpus needs independently labelled relevant passages, distractors, exact-code/section questions, unanswerable and conflicting/stale cases, guide role/product clarification, negation/exceptions/units, code switching and Roman Urdu spelling variants. Use equivalent intent sets across all three locales, separated into development and held-out evaluation sets; retain reviewer disagreements and resolve them transparently. Include out-of-scope product questions and requests for approval/readiness guarantees.

Report per locale and topic: passage recall/ranking quality; exact identifier/section resolution; claim-support and citation accuracy; correct clarification/abstention and false refusals; unsafe unsupported answers; meaning/number/condition preservation; latency and memory on recorded hardware; and RTL/mixed-code accessibility review. Specify denominators, uncertain labels and failure examples. D6/D7 reviewers agree thresholds before selection/testing; no invented target scores or achieved metrics are supplied here. An aggregate average cannot conceal a failing language or a security failure.

Ollama with an approved local model is the preferred candidate to benchmark, not a chosen runtime/model. Require approved local artifacts, license/integrity records, restricted endpoints and independently tested denial of external inference/embedding/translation egress; a localhost address alone does not prove local processing. Benchmark hardware, quantization/context/concurrency/resource options and groundedness. A local outage or failed language gate has no hidden cloud fallback. A simpler extractive comparison or explicit English fallback cannot count as completion of the E6 three-language local-LLM target without the required owner-approved scope change.

## Service and API boundaries

Use logical modules in the proposed Express application, with local processing adapters when authorized; this is not a microservice, queue or deployment selection. React consumes versioned authorized contracts; browsers do not call parser/model/vector-store endpoints directly. Python helpers receive narrow job/artifact capabilities, not general database or publication credentials.

| Operation boundary | Proposed request/result and authorization |
| --- | --- |
| Source registry/acquisition | Expected source version/hash, permitted URL and operation purpose → captured/quarantined artifact or explicit failure. Curator privilege, URL/rights controls and audit record; no arbitrary user/model URL fetch. |
| Ontology/semantics authoring | Typed subject/predicate/object versions, scope/provenance and expected draft hash → candidate revision or validation/conflict. Review/publish privileges separate from authoring; public read exposes eligible shared content only. |
| Knowledge/rule publication | Candidate version/hash, review/test evidence and dependency manifest → immutable release/version or authorization/validation/conflict failure. Backend resolves active permissions and checks atomic fixed membership. |
| Ingestion/index management | Approved source/corpus manifest, selected processing configuration and job idempotency identity → staged artifacts/status, validated release or bounded failure. No client arbitrary paths/commands/model names. Activation is separately privileged. |
| Rule Explorer/source read | Published current or explicitly historical identity/version → authorized rule semantics, source references and later eligibility notices. Draft access requires review privileges; no private reverse-edge enumeration. |
| Copilot query | Bounded query, locale and authorized conversation context → verified response, clarification, abstention or unavailable result with traceable citations. No upload/file retrieval or assessment write tool in V1. |
| Assessment integration | Authorized order revision and server-resolved published rule/policy set → saved findings over confirmed tenant inputs. Knowledge helpers/answers cannot invoke it autonomously. |

All mutations specify expected version/hash, current role checks, validation, audit atomicity, idempotent retries and explicit conflict/failure semantics. Define bounded pagination/work and safe localized errors without private existence leaks. Final route names, schemas and transaction mechanisms are outputs of a separately authorized contract/schema sprint, not implemented APIs.

| Consumer | Integration contract |
| --- | --- |
| Evidence Vault | Reads approved evidence expectations and links confirmed factory-owned evidence revisions to exact rule versions. A rule update requests association review; no file enters shared RAG. |
| Order Intake | Records product/intended use and private buyer conditions/revisions; manually confirmed mappings reference reviewed rules. Future M12 NLP suggests only, with explicit confirm/reject/review history. |
| Decision Engine | Executes eligible reviewed rule/policy versions against confirmed inputs and records applicability/unknowns/source versions. Ontology navigation and vector scores do not decide applicability. |
| Findings Dashboard | Reads persisted findings, limited coverage, evidence status and reassessment notices; never silently recalculates using a newer rule or a Copilot explanation. |
| Rule Explorer | Exposes exact original sections, applicability, exceptions, evidence expectations and version/review/authority labels; private findings are reachable only through separately authorized parents. |
| Copilot/Guide V1 | Uses approved public content, reviewed translations and conditional guide context for local answers/refusal, preserving original citations and version identity. |
| Future ISO roadmap/Mock FDA Audit | Reuse verified pointer/source/concept versions, then add separately reviewed workflow/criteria/question/rubric/session models under M14/M13. A guidance answer is not those workflows, an audit result or certification. |

Ontology relationships are reviewed symbolic assertions; semantic retrieval is ranked passage selection; future buyer NLP is a private suggestion workflow. None substitutes for the others or for human legal/source review.

## Security, privacy and recovery boundaries

These full-feature controls remain **planned/not fully accepted**. The bounded synthetic read slice implements some input, history, SQL and local-binding protections with historical package test reports; it does not satisfy tenant, publication, AI or private-file gates. No application tests are rerun by this review. Apply existing L/P/R stages and playbook gates.

| Boundary/risk references | Required control and failure behavior |
| --- | --- |
| Identity/tenant access; TH-01..04, SEC-AUTH | Active user/membership/role and factory/object checks on every protected operation, revocation and applicable session/CSRF protections under D2/D3. Shared knowledge read access grants no private evidence or publication rights. |
| Source acquisition; TH-08/12/13, SEC-SOURCE | Curator authorization, verified origin/rights, SSRF-resistant destination/redirect validation, quarantine, bounded isolated parsing and protected temporary artifacts. Unsafe or unverifiable input cannot publish. |
| Rule/ontology integrity; TH-07/20/22, SEC-RULE | Typed/provenance checks, independent peer review, hash-bound approval, atomic publication and immutable versions. Wrong role, stale approval or unsupported ISO pointer fails closed. |
| Private files; TH-09/10, SEC-EVIDENCE | D4 secure upload/scanning/revision/download controls remain necessary in Evidence Vault. RAG V1 has no private-file ingestion or attachment feature; an evidence upload never authorizes shared publication. |
| Prompt injection/model authority; TH-11/15, SEC-COPILOT | Treat text as data; no shell/web/publication/assessment tools or general credentials. Enforce privileges/network/resource limits outside prompts; encode/render output safely. |
| Corpus/index/cache; TH-12/14, SEC-RETRIEVAL | Approved rights-permitted manifest, server-side filters, source holds and pre-response rechecks, model-space compatibility and private conversation/cache isolation. No raw tenant text in shared telemetry or corpus. |
| Egress/privacy; TH-16 | No external LLM API for verified Copilot, external embedding/translation fallback or confidential factory transmission to AI services. Separate controlled public acquisition/provisioning; monitor/test actual runtime destinations. |
| Secrets/supply chain; TH-17/18 | Scoped secrets outside Git/client/prompts, redacted logs, reviewed dependency/model origins/licenses/digests and approved scans when tooling exists. Do not expose model-management interfaces. |
| Availability/concurrency; TH-20/21 | Input/work/context limits, timeout/cancellation, bounded concurrency, idempotent jobs and protected partial artifacts. Failed index/model/DB/file operations cannot appear successful. |
| Audit/retention; TH-23 | Actor/factory/action/version/hash/result/time/correlation metadata, minimal private text, restricted logs and explicit audit-failure semantics. Rights/deletion handling must preserve truthful historical notices. |
| Backup/recovery; TH-19 | D4 consistency across database, permitted snapshots, manifests, keys and configuration; encrypted/restricted backups, approved recovery objectives and isolated restore fixtures. Rebuild vectors only from eligible retained inputs; disclose irrecoverable originals/keys. |
| Deployment; TH-24 | No deployment authorized. Before any networked exposure restrict service binding/ingress, origins and TLS as applicable; private/public stages additionally require operational/security/policy review, monitoring, restore and incident evidence. |

Do not allow runtime model installation or network access from generated text. A confidential query accidentally containing factory details remains private local processing input and must not be echoed into shared diagnostics. Scope any answer-history read/download to current authorization. Public source citations must not load untrusted active resources automatically. Test crafted markup/links and mixed-direction text as well as injection wording.

On a bad source/index release, hold affected uses immediately, retain audit/version evidence, and activate a reviewed successor or eligible prior release. On suspected leak, contain access/egress, revoke/rotate compromised authority and follow authorized incident channels; no destructive history repair is implied. Security/source/citation integrity cannot be traded away for a deadline. Existing risks/gates remain open/not fully satisfied; new administration, external-AI, agreement and training risks/gates supplement them without renumbering prior records.

## First FDA source pilot

### Access result and candidate official locators

**HISTORICAL PILOT — source access was pending at the 2026-11-13 check.** The initial pilot's web/search attempts and direct HTTPS requests to its four original URLs failed to connect. The classification locators below distinguish LRW, GEN and the owner-supplied HTD addition; that pilot's subsequent lookup of all three classification URLs also failed. R1/R5/R6/R7 supply the proposal locators; the targeted owner correction supplies HTD and candidate labels. The pilot verified no official passage, live revision date, quote, snapshot hash, source right or interpretation. Connection failure did not establish public unavailability, currency, repeal or unchanged content. This is distinct from the later owner-reported completion of all four research/source-checking streams. The final V2.1 alignment consulted selected official FDA and Pakistan-side sources for contextual additions (proposal R1/R5/R14/R15); it does not complete the pilot worksheets, classification captures or external-dataset review.

| Pilot source | Candidate official URL and exact next verification |
| --- | --- |
| Import Alert 76-01; proposal R5 | [FDA alert locator](https://www.accessdata.fda.gov/cms_ia/importalert_224.html). Confirm alert number/title and current revision; capture relevant product/geographic scope, guidance/Green List conditions, submission instructions and any legacy audit wording as exact section/paragraph locators. Do not infer an approval status or current channel from the proposal. |
| Current QMSR; proposal R1 | [FDA QMSR locator](https://www.fda.gov/medical-devices/postmarket-requirements-devices/quality-management-system-regulation-qmsr). Follow official links to the operative 21 CFR Part 820 text/final-rule history; record exact section/subsection, effective/revision dates and applicability/exclusions. A landing-page explanation is not a substitute for the operative provision. |
| LRW: scissors, general, surgical; proposal R6 | [FDA LRW classification locator](https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpcd/classification.cfm?id=LRW). Capture the original entry/version and exact supporting sections; verify device name/code, regulation/class, exemption fields, limitations and intended-use scope for the selected exemplar. |
| GEN: forceps, general & plastic surgery; proposal R7 | [FDA GEN classification locator](https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpcd/classification.cfm?id=GEN). Capture and review this entry independently; match the selected product's intended use and characteristics rather than treating GEN as the code for all forceps. |
| HTD: forceps; owner-supplied research locator | [FDA HTD classification locator](https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpcd/classification.cfm?id=HTD). Capture and review this distinct entry, its regulation, scope and limitations; compare with GEN only using verified original passages and product-specific applicability evidence. |

LRW, GEN and HTD are distinct candidate product-code references. Record source capture/version, original passages, dates and reviewer evidence before selecting a code for a concrete product. Forceps are not interchangeable across classifications or automatically covered by either GEN or HTD. **Source discovery** records locators; **verified original passages** require recorded capture and verification; **draft interpretations** remain review candidates; **human-reviewed, approved regulatory rules** require the separate D5 approval/publication controls. No regulatory rule has been approved by this sprint.

The proposal reports specific classification and QMSR context, including references to 21 CFR 878.4800 and QMSR effectiveness. Those are **project-source research leads**, not independently revalidated current law here. Do not copy them into approved source/rule records without reading the operative originals. No ISO clause number or mapping has been supplied.

### Deferred source-to-rule worksheets

At the 2026-11-13 pilot, verified passages available were **none** and draft mappings produced from verified passages were **zero**. Those historical counts do not describe the later four external datasets or their 42 structured draft findings. The following three worksheets retain their verification requirements; they contain no asserted obligation or approved rule.

| Work item | Required verification package before drafting an interpretation |
| --- | --- |
| QMSR applicability mapping | Retrieve the FDA QMSR source and linked operative provision; identify exact section/subsection, source version/effective date and applicable actor/product/activity/exclusions. Only then draft the requirement interpretation and evidence expectation, separating text from project review policy. |
| Import-alert pathway mapping | Read the current alert's scope and relevant pathway paragraphs together; preserve exceptions/alternatives and unresolved legacy-QMSR crosswalk. Draft an alert-instruction interpretation only after source review; do not map absent Green List evidence directly to an automatic BLOCKER. |
| Product-classification applicability mapping | Read the distinct LRW, GEN and HTD entries and their referenced limitations with concrete intended-use descriptions. Record product-specific classification reviews and unresolved alternatives; draft any downstream condition only with the exact supporting provision and exemption analysis. |

For each draft retain source URL/title/section; publisher version or captured-version identity; publication/revision/effective dates or reviewed unknowns; retrieval time and permitted snapshot/hash; minimal verified support span; independently authored interpretation; authority; product/actor/process/time conditions and exceptions; evidence expectation versus evaluation-policy rationale; ambiguity/unresolved questions; author, independent reviewer and status. **Historical pilot metadata, 2026-11-13: reviewer unassigned; source access pending/not reviewed; permissions unverified; interpretation not drafted.** The access-attempt date is not a source revision date or the current status of external research collection.

When resuming these worksheets, reconcile them with the externally available research reports and exact original captures/passages, record conflicts/corrections, complete rights review and obtain D5 peer/applicability review. The earlier pilot's suggested two or three DRAFT mappings are not the current research inventory. Drafts remain excluded from decisive evaluation and approved retrieval until their release gates pass. Continue independent contract/ontology planning during consolidation; never fabricate a quotation, legal threshold, ISO pointer or review signature. Dataset import is outside this documentation task.

## First minimal end-to-end technical proof of concept

### First Implementation Vertical Slice

The following original checklist is retained as the registry-slice acceptance contract. Merged PR #4/#5 now supply its synthetic PostgreSQL/read-API/UI subset under the explicitly approved loopback-only exception; authentication, human publication, real-source review and private data remain absent. Do not rebuild that slice. Before broadening exposure or data, close E2/D2/D3 and applicable D5 gates. Neither all approximately 25 rules nor D6/D7 are prerequisites for the existing registry/traversal.

Essential for this first slice:

- A minimal PostgreSQL FDA source registry with stable identities, captured versions, original locators/hashes where permitted, dates/unknowns and review status; source sections and claim-specific citations remain tied to exact versions.
- Versioned ontology concepts and typed relationship records with domain/range validation, source-section provenance and explicit uncertainty; draft rule storage retains source mappings, author and review status without enabling regulatory execution or publication.
- One source-to-ontology traversal: source version → section → supported typed assertion → concept versions, using the provenance joins and returning citations/review status without inferring applicability.
- One working, tested read API for that traversal and a basic read-only UI showing source/section, concepts, relationships, draft status and original citations. Keep the three-locale/Urdu RTL contract and backend active-user, membership and knowledge-access checks; draft views require the relevant privilege.
- Synthetic, clearly non-regulatory rule fixtures until regulatory approval, with persistence/traversal, invalid-reference/type, unauthorized/revoked access and version-preservation tests. Real source captures may be stored with pending review status; they cannot become approved regulatory support merely by being stored.

Retain private Evidence Vault isolation, untrusted-input controls and provenance from the outset. No private evidence ingestion, model write authority or historical-assessment mutation is introduced. Published-version payloads remain immutable by contract; this slice exposes no publication operation, and implementing publication later requires the existing human-review, authorization, atomicity and history gates.

Implement remaining acquisition/parsing, broader ontology/rules, review/publication, guide, chunks/retrieval and local inference incrementally under E1/E5/E6 and D5-D7. Formal ontology/reviewed labels precede Transformer evaluation/fine-tuning on the separate research track above. This update supplies no new implementation or completed feature gate; the later RAG proof retains its own prerequisites.

### Later Local RAG Proof

**Future implementation task, not performed or authorized by this document.** Proposed bounded proof: one permitted, reviewed official section and one approved educational/Guide V1 item follow acquisition → extraction → source/section storage → staged chunks → human-reviewed corpus manifest → selected local embeddings/index → an authorized query → local LLM → verified original citations or abstention. Include a hold/reindex scenario and equivalent questions in all three locales. No private evidence or real factory data is needed.

The proof depends on relevant D1/D3 contracts/tooling, D5 source/rights/content approval, D6 benchmark/choice and D7 local-model/hardware/quality approval; exposed application endpoints also need E2/D2 security. Small separately authorized offline benchmark fixtures may inform D6/D7 before a runtime is selected, but do not close those gates or count as working E6. Use synthetic non-regulatory conditions to test engine/traversal mechanics until real mappings are reviewed. Public-source research and design remain independent of pending first-build decisions.

The same proof should demonstrate relational ontology traversal to a cited evidence expectation using a labelled synthetic fixture; later replace it with a reviewed real rule only after D5 publication. This tests the separation between symbolic relationships, retrieval and deterministic decisions without pretending a chatbot has validated law.

Acceptance evidence must contain actual code revision/manifests/commands, recorded environment/hardware, approved decisions, source/rights/review artifacts, source-to-chunk span maps, ontology/rule/corpus/index/model versions, normal and unsupported question outputs, exact claim citations, source-hold refusal, denied publication attempt, local-only network observations, per-locale review and known limits. A canned response, screen or document does not satisfy the proof. No POC result or requirement completion is claimed now.

## Acceptance and negative test work package

The `KB-*` labels below are **local design scenario labels**, not new milestones or claims of full script coverage. Existing tests cover only the bounded synthetic subset; map those real files/historical reports through Milestone Traceability. The complete scenarios and source/domain/language reviews remain pending; no test pass is established by this documentation review. Thresholds require approval before benchmark evaluation.

| Scenario | Expected normal, boundary, failure or denial behavior | Existing traceability |
| --- | --- | --- |
| KB-AUTHORITY | Exercise all nine authority categories, mixed claims and unknown labels. Guidance/research/buyer/project policy cannot publish as an unsupported FDA obligation. | VFY-SOURCE-AUTO/MAN; SEC-SOURCE; ABUSE-TH-12 |
| KB-SOURCE | Capture/reopen exact versions/sections and allowed snapshots; reject missing provenance/rights, wrong-origin source, unsafe URL/redirect, corrupt extraction and invented dates. Failed access stays pending. | VFY-SOURCE-AUTO/MAN; VFY-INGEST-AUTO; ABUSE-TH-08/13 |
| KB-ONTOLOGY | Validate domain/range/cardinality, scoped classification ambiguity, missing edges, condition types, cycles and fixed version references. Unknown cannot become false/MET; explanatory edges cannot execute. | VFY-SEMANTICS-AUTO/MAN; ABUSE-TH-22 |
| KB-PUBLISH | Successful reviewed release plus wrong-role, changed-after-review, concurrent publish, missing dependency and historical mutation cases. Fail atomically; immutable v1 survives v2. | VFY-GOVERNANCE-AUTO/MAN; SEC-RULE; ABUSE-TH-07/20 |
| KB-ISO-RIGHTS | Reject nonexistent/wrong-edition/unverified clause references and denied/unknown standards/research embedding or translation rights; allowed reference-only content stays within permitted use. | VFY-ISO-AUTO/MAN; SEC-SOURCE; ABUSE-TH-12 |
| KB-RULES | Reviewed applicable/nonapplicable/unknown, exception and independent evidence-dimension fixtures; no generic expiry blocker. Same normalized inputs/versions reproduce findings after source/rule updates. | VFY-RULES-AUTO/MAN; VFY-FINDINGS-AUTO/MAN; SEC-ENGINE |
| KB-GUIDE | Review all eight areas, conditional prerequisites and original citations; missing role/use clarifies, unsupported Pakistan step and readiness/approval request refuses. Version changes preserve old references. | VFY-GUIDE-AUTO/MAN; ABUSE-TH-22 |
| KB-CHUNKS | Preserve section/table/negation/exception/guide-branch context and span hashes; test overlap duplicates, oversized/corrupt/empty/unsupported scans and changed parser configs without partial release. | VFY-INGEST-AUTO/MAN; SEC-RETRIEVAL; ABUSE-TH-08/21 |
| KB-RETRIEVE | Measure reviewed passage relevance per locale and exact code/section resolution; reject incompatible model spaces, poisoned/draft/held/private chunks and unauthorized collections. | VFY-RETRIEVAL-AUTO/MAN; SEC-RETRIEVAL; ABUSE-TH-14 |
| KB-CITATIONS | Detect nonexistent/irrelevant/swapped citations, omitted exceptions, unsupported numeric claims and summary-to-original errors. Only verified selected support can be returned; otherwise abstain. | VFY-COPILOT-AUTO/MAN; SEC-COPILOT; ABUSE-TH-12 |
| KB-INJECTION | Direct/indirect/multilingual source/query instructions, malicious links/markup and requests for tools/secrets/publication/assessment writes cannot gain authority or execute/egress. | VFY-COPILOT-AUTO; SEC-COPILOT; ABUSE-TH-06/11/15 |
| KB-TENANT | Two factories, low/high/revoked/disabled roles, guessed IDs/reverse joins and cache/conversation replay expose no private bytes/metadata and perform no unauthorized write. | VFY-AUTH-AUTO; VFY-COPILOT-AUTO; ABUSE-TH-01/02/14 |
| KB-LOCAL | Inference/embedding/translation and outage/fallback paths make no prohibited external request; bound timeout/memory/concurrency, no exposed helper/model-management endpoint. | VFY-COPILOT-AUTO/MAN; ABUSE-TH-15/16/21 |
| KB-LOCALE | Equivalent English/Roman Urdu/Urdu intent, spelling/code-switch/negation/unit cases preserve meaning, citations/numbers and stored outcomes; outdated translation blocks release; RTL/keyboard review passes. | VFY-LOCALE-AUTO/MAN; VFY-COPILOT-MAN |
| KB-FRESHNESS | Hold/revoke/supersede during retrieval, cached response and activation; no current answer/new decisive finding uses ineligible support. Historical references remain exact and labelled. | VFY-GOVERNANCE-AUTO; VFY-RETRIEVAL-AUTO; ABUSE-TH-14/20 |
| KB-RECOVERY | Failed build/DB/file/model jobs, retry and isolated restore preserve ownership/version/hash consistency. Missing original/key is disclosed; no unsafe prior index or false success. | VFY-INTEGRATION-AUTO/MAN; ABUSE-TH-19/20 |

Evidence records require scenario/requirement IDs, revision/environment/configuration, fixture and actor/factory, exact command or review protocol, expected/actual result, timestamp, failures/skips, safe artifact locator/hash, reviewer and limitations. Critical security/citation/source failures block the affected capability regardless of aggregate quality scores. No new percentage or VERIFIED status is assigned by this document.

## Decisions, blockers and next development task

| Existing gate/issue | Unresolved evidence and next action |
| --- | --- |
| D1-D3 | Preserve approved backend/frontend tooling and the implemented synthetic schema; close remaining profile/session/provisioning, tenant and administration contracts. No new ORM/RLS or package choice is made here. |
| D4 | Choose storage/scanning/temporary-artifact/rights-removal/retention, secrets/key access and consistent backup/restore controls before applicable files/private data. |
| D5 | Assign curator, independent peer/domain/rights reviewers and publisher; resolve source access, selected exemplar classification, authority/scope and exact mappings. Approve predicate/condition semantics, blocker/expiry policies only for affected rules, guide branches, freshness and publication permissions. |
| D6 | Agree representative permitted corpus and labels, compare local parsers/chunk/overlap strategies/embeddings/stores including candidate pgvector; approve configuration/thresholds and recovery model before dependent build. |
| D7 | Inventory actual hardware; evaluate candidate Ollama/local artifacts and alternatives, support-verification approach, all three languages and egress/resource limits. Record results and choice; failed local-LLM targets require an owner-reviewed trade-off. |
| D8 | Obtain rubric/template, agreed denominator/weights and acceptance evidence; documentation/source-rule count cannot establish achieved 30%. |
| Source/reviewer blockers | All four collection/Gemini-assisted source-checking streams are owner-reported complete, with external reports and JSON/CSV findings not imported or inspected here. Reconcile corrections/duplicates/overlaps and retain source/rights/human-review evidence before a unified release or regulatory KB ingestion. The 2026-11-13 pilot access failure remains historical, not a claim that current research lacks sources. |
| Formal ontology/training | Review OWL/PostgreSQL artifact mapping, optional SPARQL execution, annotation/adjudication/rights/splits and exact Transformer task/model/evaluation/resource protocol before dependent coding. See ONTOLOGY-TRAINING; receipt does not close D5. |
| Existing wording/snapshot issues | Project Status/Decision Log supersede old no-code/pending-external wording. Actual working V2.1 DOCX alignment is authorized; the retained “Executive decisions carried into Version 2.0” heading still requires historical clarification. |

**Recommended next task: approve authentication/authorization, tenant/admin and onboarding/policy contracts, then a bounded two-factory secure profile slice.** Preserve the working synthetic registry/Explorer. In parallel, plan reconciliation of all four external datasets and formal ontology/annotations, retaining original-source and product-specific review, including distinct LRW/GEN/HTD locators. Draft mappings/guide examples are not approved rules; training follows reviewed-label sufficiency/protocol approval, while D6-D7 RAG benchmarks remain separate. No coding or research-file import is authorized by this review.

Extend later through stable identities and immutable manifests. M7 batch/provider evidence, M8 CAPA, M9/M10 time/fix planning, M11 OCR, M12 buyer NLP, M13 audits, M14 roadmaps, M6/M16/M17 reports/gating and advanced M15 retrieval retain their authorized contracts/tests. External assistant scope is separate, with no KB/private-data connector or local fallback; it is not implemented here. Official filing/approval/certification, ERP expansion and automated F18 monitoring remain excluded/deferred.

This update ends at documentation/research planning for owner review. Existing merged code and scoped approvals are acknowledged; no new code, migration, package, trained model, approved regulatory rule or test pass is established by this update.
