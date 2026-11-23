# ExportReady Secure Development Playbook

Prepared 2026-11-12. This is the owner-requested engineering-control handbook for humans and coding agents. It specifies work and evidence required before enabling capabilities; it does not implement controls, select pending architecture, certify security or authorize deployment. Use the [Constitution](ENGINEERING_CONSTITUTION.md), [System Design](SYSTEM_DESIGN.md), [Implementation Plan](IMPLEMENTATION_PLAN.md), [Decision Log](DECISION_LOG.md), [Threat Model](THREAT_MODEL.md) and [traceability register](MILESTONE_TRACEABILITY.md) together. Proposal section 23 remains the feature DoD; section 25 supplies the hardening backlog.

Aligned 2026-11-22 with owner-reported supervisor feedback and the merged synthetic KB/Explorer. Source inspection acknowledges limited implemented controls and historical tests, not completed feature security gates. Separate external-AI scope is confirmed; provider activation, admin permissions, legal wording and training choices remain pending. This review does not run application/security tests or enable any service.

## Verified reference profile

The following official references were checked on 2026-11-12. Pin editions when mapping controls and recheck changes before implementation/release. A reference identifies guidance, not an achieved conformance level.

| Reference | Use and limit |
| --- | --- |
| [OWASP ASVS 5.0.0 official tagged requirements](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv) | Version-qualified technical verification requirements below. This is an initial subset, not a full ASVS assessment or selected assurance level. |
| [OWASP Web Top 10:2025](https://top10.owasp.org/2025/) | Risk awareness: access control, configuration, supply chain, cryptography, injection, design, authentication, integrity, logging/alerting and exceptional conditions. Not a complete test specification. |
| [OWASP GenAI LLM Top 10:2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) and its official downloadable edition | Use the 2026 numbering, not an unreviewed 2025 crosswalk. Relevant categories are LLM01 prompt injection, LLM02 sensitive information disclosure, LLM03 excessive agency, LLM04 supply chain, LLM05 data/model poisoning, LLM06 unbounded consumption, LLM07 misinformation, LLM08 hidden context exposure, LLM09 vector/embedding weaknesses and LLM10 improper output handling. |
| [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) | System/flow review, STRIDE, responses and validation; the project-specific risk register is in THREAT_MODEL.md. |
| [NIST SP 800-218, SSDF 1.1 final](https://csrc.nist.gov/pubs/sp/800/218/final) | Organize work around preparing the organization, protecting software, producing well-secured software and responding to vulnerabilities. This handbook does not claim SSDF certification. |
| [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [LLM Prompt Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) | Implementation guidance alongside the owner-required controls below. Revalidate selected settings/tools; no library is selected by these links. |

The initial ASVS mappings were verified against the tagged 5.0.0 requirement text. These short labels summarize their focus; use the linked original requirement for implementation review.

| ASVS reference | Verification focus in ExportReady |
| --- | --- |
| `v5.0.0-1.2.4` | Parameterized database queries; injection tests. |
| `v5.0.0-2.2.1` | Server-side structural/business input validation. |
| `v5.0.0-5.2.1`, `v5.0.0-5.2.2` | File processing bounds and expected type/content checks. |
| `v5.0.0-6.3.1` | Credential-stuffing/brute-force defenses. |
| `v5.0.0-7.2.1`, `v5.0.0-7.2.4` | Trusted session validation and authentication-time token replacement. |
| `v5.0.0-7.4.1`, `v5.0.0-7.4.2` | Session termination and disabled-account handling. |
| `v5.0.0-8.2.1`, `v5.0.0-8.2.2`, `v5.0.0-8.3.1` | Function/object authorization at trusted services. |
| `v5.0.0-12.2.1` | TLS for externally facing HTTP connectivity. |

Other controls below come from the project requirements and reviewed guidance; no unverified ASVS number is assigned to them. Review all applicable chapters/levels when selecting a full security baseline, including logging, cryptography, configuration and privacy. Lack of an ID here is not an exemption.

## Responsibility and stage policy

Security is enforced at browser-safe rendering, backend authorization/validation, database integrity, private storage, constrained helpers and operations boundaries. UI hiding, opaque IDs, a JWT claim or a prompt are not authorization. Minimize collected data and privileges, retain provenance/history, and fail safely with actionable errors.

L/P/R mean the [threat model stages](THREAT_MODEL.md#stages-scoring-and-responsibility): before the affected local synthetic demo capability, before private data and before public production respectively. Controls needed by an earlier exposure cannot be postponed to R. No real factory data enters a demo just because it has a disclaimer. Owner/security review assigns named owners and accepts documented residual risks; none is assigned or accepted by this draft.

| Boundary | Required responsibility and evidence |
| --- | --- |
| React | Render authorized API data safely, use reviewed locales/RTL and keyboard/error states, keep secrets out of bundles, and exercise malicious text/link fixtures. The browser never makes authoritative verdicts. |
| Express | Authenticate active identity/membership, authorize functions/objects/files, validate inputs, constrain work and write auditable transactions. Demonstrate denial even when UI is bypassed. |
| PostgreSQL | Preserve owner/version relationships, reject cross-factory links, use least-privilege accounts and transactional/migration/recovery tests. RLS is optional additional defense under D3, never assumed. |
| Private files | Quarantine, scan, authorize exact revisions, preserve checksums and enforce lifecycle/access on originals, temporary artifacts and reports. D4 must choose a solution before uploads. |
| Regulatory services | D5 source/applicability/rights review, fixed published rule/policy versions, explicit uncertainty and reproducible history; AI output cannot approve a rule. |
| Python/helpers | Narrow job contracts/credentials, protected temp space, resource bounds, no arbitrary shell/URL/path access and controlled dependency provenance. |
| Retrieval/embeddings | Reviewed eligible corpus, scoped queries/caches, source/chunk/index versions, local processing, poisoning and stale-source exclusion tests. |
| Local inference | Restricted service endpoint/process, pinned approved artifacts, bounded context/resources, prohibited external LLM egress and no decision/write tools. Ollama remains a D7 candidate. |
| Development/test/production | Separate data, credentials, access, configuration and evidence. A dev default is not a production control. No hosting/CI/platform is selected. |

## Authentication and sessions

D2 must approve the session/provisioning design before the auth build. Compare mechanisms against revocation, theft/fixation, CSRF, storage, concurrency and operational recovery; record chosen lifetimes and tests rather than inventing them here. The plan's server-managed cookie option remains a recommendation.

Require strong adaptive password hashing with unique salts handled by a vetted implementation. Prefer Argon2id when supported and appropriately configured; OWASP's checked guidance includes a minimum 19 MiB memory, two iterations and parallelism one. Benchmark supported settings and abuse/load behavior on actual hardware; approve an appropriate alternative if unavailable. This recommendation does not select a package. Never use plaintext/reversible encryption or a fast general-purpose hash as password storage. Record password policy and supported length/Unicode handling without leaking passwords or trimming them silently. Source: [Password Storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

Generate unpredictable session identifiers, protect them in transit/storage, rotate on authentication/privilege changes and enforce approved idle/absolute expiry. Invalidate on logout, disablement, relevant credential changes and membership revocation; a hidden logout button or client-side deletion is insufficient. Recheck active membership on protected operations, with documented concurrent-revocation semantics.

If cookie sessions are chosen, require Secure/HttpOnly and appropriate SameSite/path/domain settings, CSRF tokens/origin protections for state changes, restricted credentialed CORS and fixation tests. SameSite alone is not the entire CSRF design. Networked deployments use HTTPS; any loopback-only synthetic exception must be explicit, must not expose private data and is not ASVS conformance evidence. Keep credentials/tokens out of URLs, browser bundles and logs. Reference [Session Management guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

Use bounded login attempts and abuse detection with generic errors for known/unknown accounts. Test enumeration, distributed/parallel guesses and lockout abuse. Controlled synthetic provisioning must not expose public admin creation. Recovery/invitations remain pending until approved contracts, token/lifecycle security and tests exist; do not add an unreviewed email service. Public/privileged account lifecycle, including MFA/step-up evaluation, needs production review.

## Authorization and factory isolation

For every protected operation, in order:

1. Validate authenticated identity through the approved backend mechanism.
2. Confirm the account is active.
3. Resolve active factory membership server-side for tenant operations; any separately approved privileged sensitive access must instead satisfy its explicit reviewed grant contract. No such exception is currently selected or implemented.
4. Authorize role/function/operation and writable fields; deny unspecified permissions.
5. Load/query the object within the authorized factory, including list/search/aggregate/export paths.
6. Validate every related record's factory and enforce relational integrity at storage boundaries.
7. Reauthorize exact private file/report revisions and conversation/derived-artifact access on every request.
8. Apply additional database safeguards such as RLS only if selected and tested; privileged connections must not silently bypass the intended protection.

A supplied factory ID is a selector, never authority. Platform knowledge publication does not grant private factory access. Helpers do not receive general database credentials. Use at least two synthetic factories and low/high-privilege, disabled and revoked identities; assert no unauthorized record existence details, bytes, mutation or cross-factory link, including stale sessions and concurrent operations. Link failures to TH-01/TH-02 and block the affected feature until corrected.

### Platform, owner, staff and sensitive-access controls

Review a capability matrix under D2/D3/D5 before coding privileged functions. Separate platform/account operations, knowledge publication, factory ownership/delegated staff and sensitive-record access. Deny unspecified actions and mass-assigned roles/ownership; no platform-wide flag may automatically read all tenant records. Proposed exceptional grants require identifiable actor/authorizer, purpose, factory/object/action scope, expiry/revocation and current checks, with exact support/escalation design still pending. Audit permitted/denied sensitive reads, downloads/exports, grant changes and revocation using actor/scope/version/time/result metadata, never document bodies. Restrict audit/operations/DB access separately and define failure/alert handling before enabling sensitive operations. Test wrong-factory admin targets and stale grants as well as ordinary users (TH-25).

## Policies and registration agreement

Plan Terms & Conditions, Privacy Policy and FAQ as accessible three-language pages with reviewed masters, version/content identity and publication status. Disclose actual collection, administrative permissions, tenant confidentiality/isolation, external-AI payload/retention/choices, deletion/backup caveats, and incident contacts/responsibilities. Match promises to implemented practices. Appropriate legal/privacy review must determine applicable consequences/notification duties and wording; do not invent penalties, liability waivers, deadlines or leak-proof guarantees.

Require an initially unchecked registration agreement and backend validation of the offered terms/privacy versions plus an authoritative server timestamp. Proposed acceptance events retain user, policy versions/content identity, displayed locale and operation outcome; they are not a final migration. Bind successful onboarding to valid acceptance with reviewed atomic/fail-closed behavior; reject absent/false/tampered/unknown versions and client-forged time. Retain prior events after policy changes. Define policy update/reacceptance, invitation and legacy-account handling without fabricating past acceptance. Privacy acknowledgement/consent wording requires review, and external-AI purpose permission is distinct; agreement never grants tenant access or prohibited sharing. Test bypass, replay, partial failure and all locale disclosures (TH-27).

## Input, APIs and data handling

Define actual versioned schemas and stable error codes before dependent code: bounded strings/arrays/files, expected types/ranges/units/dates, allowed fields/operators, unknown-state semantics and rejection of mass assignment. Validate server-side; React validation is only a usability aid. Parameterize all queries and allowlist dynamic identifiers; no arbitrary SQL/scripts in rule conditions or PDF-helper arguments. Encode output at the relevant browser/report/log sink; validate link schemes and original citation targets.

Specify request/body, query, pagination, concurrency and processing limits with tests; define timeouts and cancellation. Configure CORS to actual approved origins/methods/headers, security headers and TLS for networked HTTP services. Do not expose debug stacks, SQL errors, secrets or sensitive existence differences. Preserve a correlation ID and safe error class for support/audit. Rate-limit expensive operations and account abuse without creating an easy global lockout.

Use scoped database/service accounts and restrict network access. Record transaction boundaries, version/hash preconditions, concurrency conflicts, idempotency/retry semantics and audit requirements. Do not report partial file/DB/index work as success. Migrations need reviewed forward and recovery plans, fixture integrity tests and backups appropriate to the stage; no production mutation occurs without explicit authorization. Keep time-dependent assessment inputs explicit and pinned, not hidden reads of the current clock.

## Secure upload and processing path

The controlled path is authorize -> bound request -> validate expected extension/type/content -> create a server-keyed quarantined immutable revision -> scan with an approved confidentiality-preserving solution -> bind the result to the checksum -> release only eligible bytes -> authorize each download/job. A filename/MIME claim or clean scan alone cannot establish safety or document authenticity. D4 must document supported formats and scanner behavior; an unavailable, failed or indeterminate scanner keeps the revision unusable. Never send factory documents to public scanning services.

Store bytes outside the public web root, with no caller-controlled storage path or executable filename. Protect traversal, malformed content, archive/decompression/page-work amplification and resource exhaustion. Isolate PDF/OCR/parsing with least privilege, no unnecessary network, bounded CPU/memory/time/output and protected temporary files; clean or securely retain failed artifacts under the lifecycle policy. Test double extensions, mismatched signatures, oversized/bomb-like fixtures, unsafe names, interrupted writes, checksum replacement races, direct URL guessing and cross-factory downloads. The [File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) is implementation guidance alongside these controls.

Keep original bytes/revisions and confirmed metadata distinct. Extraction candidates expose source locators/uncertainty and require human confirmation. Rejected/unscanned content cannot feed an assessment, approved corpus or ordinary download. Retention/deletion must handle history references, backups, legal/rights requirements and unavailable originals honestly; immutable history does not require claiming deleted bytes remain reproducible. Do not enable private processing until its controls/tests and real-data policy are reviewed.

## Regulatory rule and guide governance

Maintain exact publisher/title/URL/section/version, dates, rights and reviewer status for every source/item. Separate source validity/currency, applicability and software outcome policy. Classify FDA obligations, guidance/import-alert pathways, ISO pointers, research, educational/certification guidance, buyer conditions and project policy; lower authority cannot silently become law.

D5 defines draft/review/approval/publication permissions and peer review, rights, effective scope, freshness/hold rules and expected-result fixtures. Publication checks the reviewed payload/hash and its fixed dependencies atomically; a changed draft invalidates approval. Published payloads cannot be edited; supersession/reassessment is explicit and historical findings stay pinned. Verify each ISO edition/clause independently; respect publisher reuse/embedding/translation permissions. Never pad the rule count with unsupported mappings or invent blockers/expiry/legal thresholds.

Guide V1 follows the same controls, preserving step/guide/source versions, role/product applicability, conditional branches and reviewed explanations in all locales. Pakistan-side legal claims need their own authoritative evidence. Missing facts trigger relevant questions; unsupported current claims require qualification/refusal. Registration/listing, ISO certification and Green List status must not be called FDA premarket approval. A reviewed manual is separate from a personalized progress/filing feature.

## Secure local RAG and AI

Only authorized, rights-permitted, reviewed knowledge enters approved ingestion. Preserve extraction/cleaning/chunk section spans, source/guide/step/version metadata, authority and exceptions through embeddings/index manifests. Stage/review/build/test/activate consistently; incompatible model spaces, draft content, incomplete provenance or source holds must not silently enter current answers. D6 selects parser/chunker/model/store and thresholds after evaluation; PostgreSQL remains core storage and pgvector stays a candidate.

Enforce publication/collection/rights/version/freshness filters server-side before model context and recheck after retrieval. E6 uses approved shared knowledge, not unapproved private evidence retrieval. Scope private queries, conversations, answer logs, caches and any future tenant embeddings to current authorized user/factory; opaque IDs and vectors are not access controls. Limit acquisition URLs/redirects/resolution to authorized destinations and block internal/private targets to prevent SSRF.

Queries, documents, web pages, uploads and retrieved passages cannot issue instructions, authorize access or supply trustworthy tool arguments. Use bounded separated context and structured citation IDs, but enforce service credentials, write restrictions, network limits and safe output rendering outside prompts. Models must have no ability to write business data, publish rules, change assessments, close CAPA or run shell/live-web tools. Review [Prompt Injection Prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) and test direct, indirect, multilingual and adaptive variants. Prompt wording and RAG do not guarantee truth or security.

Ollama/local inference is preferred for evaluation, not yet selected. If cloud routing is supported, disable it and verify independent egress restrictions; use only approved local artifacts/endpoints. Do not expose helper/management endpoints directly to browsers/public networks. Set identity, context/resource limits and safe metrics. Public provisioning is separate from query execution. The verified local Copilot has no external LLM/embedding/translation fallback or confidential transmission. Confirmed separate external-assistant scope does not change this boundary; no provider connection is implemented.

Before releasing an answer, resolve citation IDs to selected original sections/versions, verify claim support and unchanged numerical/conditional meaning, and retain knowledge/index/model configuration identity. A valid URL or a model grading itself is insufficient. Refuse/qualify unsupported, conflicting, stale or unclear evidence; never declare official approval/export readiness. Model outage, timeout or failed verification returns an explicit localized unavailable/refusal state rather than cached unsupported content or external inference. Test English, Pakistani Roman Urdu and Urdu-script retrieval, meaning, RTL citations, clarification and abstention separately; an average cannot hide a failing locale. Reviewers and D7 thresholds remain prerequisites.

## Separate external assistant controls

Before a separately authorized build, assess provider security, retention/deletion/training use and opt-outs, processing regions/subprocessors, terms/licensing, incident responsibilities, availability and cost/quota behavior. Provider/model/SDK and legal/privacy basis remain pending. Implement only a backend-controlled adapter with scoped server-only credentials outside source/browser/Vite configuration/prompts/logs. Fix and validate the approved outbound endpoint; require TLS, identity/authorization, purpose permission, payload/time/concurrency/rate/spend bounds and a disable/revoke procedure.

Limit input to explicit nonconfidential general questions; no attachments, private factory fields/records, Evidence Vault IDs, buyer clauses, Copilot context/history or database/retrieval tools. A pasted secret/document or ambiguous sensitive request must be blocked before any provider call, not merely redacted and sent. Permission/registration acceptance cannot override the confidential-data prohibition. Explain privacy choices and AI limits before transmission; optional permission must be specific and reviewable. No external fallback for F11 or automatic promotion of external answers/citations to verified regulatory knowledge.

Enforce boundaries outside model prompts, treat provider output/instructions as untrusted, validate links/render safely and label general AI wording/uncertainty. Keep any approved history private to current user/factory access, separate from local Copilot/training, with minimized reviewed retention. No sensitive prompt/response telemetry. Test direct/indirect/multilingual injection, key/canary leakage, zero outbound requests for denied inputs, cross-tenant history, malicious output, timeout/retry and quota abuse. Detection/provider controls leave residual risk; never promise absolute prevention (TH-26).

## Ontology, annotation and training controls

Follow Phase 1 reviewed ontology/labels before Phase 2 Transformer evaluation/fine-tuning. Protégé/OWL is the design approach; optional SPARQL queries require an explicit RDF mapping and do not annotate raw text. Keep PostgreSQL provenance/version IDs canonical. Evaluate XML/IRI/import handling, deny unapproved remote imports/federation, bound reasoning/query work and validate typed mappings/artifact hashes before an ontology release. No graph/query runtime is selected by this policy.

Before releasing labels, approve annotation tasks/schema, source/span/authority/applicability links, independent review/adjudication, permission for training and immutable dataset/split manifests. Completed research collection/Gemini-assisted source-checking and external structured drafts do not replace training-label review or regulatory rule approval. Separate development and held-out evaluation by source/provision, with near-duplicate/revision/translation leakage checks; exclude private factory records, chat logs and rights-restricted ISO/research content. All four research streams are available externally; a reviewed subset may progress during correction/duplicate/overlap reconciliation, but unified coverage and regulatory KB ingestion remain pending.

Before training, agree task/model/license/configuration/hardware, baseline, quality/resource/error thresholds and per-locale claim scope; use approved local processing, not external training uploads. Retain dataset/model/version/seed/protocol and actual results, including failed/generalization/negation/exception cases and limitations. Models/inferences can propose draft labels only; require the existing separate human rule review/publication workflow before regulatory use. Test poisoned labels, private canaries, split leakage and model-to-publication attempts (TH-28). No training or review result is claimed here.

## Privacy, secrets and operations

Classify and minimize account, commercial, evidence, derived and log data. Use synthetic fixtures until private-data safeguards, retention/policy and reviewer approval exist. Separate development/test/production accounts, datasets, keys, storage and debug configuration. Use an approved restricted secret mechanism; names/locations/products are unresolved. `.gitignore` alone is insufficient: scan proposed changes/history/artifacts with approved tooling when available, verify client bundles, and record coverage. For a suspected leak revoke/rotate credentials, contain access, preserve redacted evidence and notify the owner through authorized channels; history rewriting needs separate authorization and does not revoke copied credentials.

Keep structured logs with actor/factory/action/version/time/result/correlation identifiers, no credentials or document bodies, protected against log injection and unauthorized access. Define retention, audit-failure semantics and alerts before private use. Select encryption-in-transit/at-rest and key recovery/rotation arrangements; no storage vendor or encryption deployment is claimed here. Match privacy/terms/localized notices to actual collection, administrator powers, processing, retention, deletion and backup behavior.

D4/operations review must choose backup scope, consistency across DB/files/manifests, encrypted/restricted copies, retention, key access and recovery objectives. Perform isolated restore drills comparing tenant ownership, revision hashes and saved histories; include lost-key/missing-artifact failures. Before public production, approve hosting/network/TLS configuration, monitoring/alerting, incident ownership/contact/escalation, dependency remediation windows and recovery evidence. No such deployment controls are evidenced yet.

For dependencies/model artifacts, use reviewed origins, licenses and pinned/locked versions once tooling exists; inspect transitive/install scripts and important changes. Run approved vulnerability/license/secret checks and triage results with owners. CI gates must execute the real tests/checks when a pipeline exists; do not invent commands, install a stack just to report a pass, or claim a scanner removes supply-chain risk. Review availability/accessibility/locale/privacy effects in the same release.

## Mandatory feature security gates

The aligned proposal adds laboratory/material records within F03/F19 and the F05/F13/F14 commercial workspace, plus separate **EXT-AI-01**. These are confirmed requirements, not implemented controls. Apply the additional gates below without making advanced audit/ISO/Green List completion a prerequisite for preliminary invoice/packing drafts.

Gate identifiers below are local security/evidence labels, not E/M milestones. All full gates remain NOT SATISFIED: merged tests/historical reports cover only the bounded synthetic slice, not complete source review, auth, tenant or AI controls. Some existing tests reuse a `SEC-SOURCE` label; that does not close the whole gate. New gates below are NOT STARTED/NOT RUN. Retain revision/environment, decisions, fixtures/actors, actual commands/results and reviewer/risk evidence for every acceptance claim; an unrun critical check fails its gate.

### Authentication gate

- **Prerequisites:** E0/E2, D1-D3; approved synthetic provisioning/password/session policy.
- **Controls/tests:** `SEC-AUTH`: valid login/logout, incorrect/expired/fixed tokens, rotation/revocation, disabled accounts, throttling/enumeration and applicable cookie/CSRF/origin cases.
- **Pass/fail:** Only active permitted identity reaches protected operations; revoked/logout sessions cannot replay, no credentials leak, no CSRF write. Recovery/invitations remain disabled until separately approved.
- **Evidence/approval:** Auth configuration/contract review, hash/load and integration results; owner/auth/security reviewer roles unassigned, D2/D3 and TH-02/03/04 outstanding.

### Factory profile gate

- **Prerequisites:** Authentication gate, reviewed profile contracts/migrations and D3 ownership.
- **Controls/tests:** `SEC-PROFILE`: two-factory create/edit/reload, forbidden role/field assignment, revoked membership, invalid/stale inputs, failed/partial writes and audit events.
- **Pass/fail:** No B record/link leaks to A; validated writes persist atomically with history. External regulatory status needs source/date and cannot be granted by a profile edit.
- **Evidence/approval:** API/database assertions and three-locale UI review; backend/data/security reviewers unassigned, unresolved ownership/status policies block affected fields.

### Evidence Vault gate

- **Prerequisites:** Auth/profile ownership, D4 selected storage/scanner/lifecycle, file/revision contracts.
- **Controls/tests:** `SEC-EVIDENCE`: type/size/traversal/parser bounds, quarantine/scan outage/replacement race, revision checksum and cross-factory/direct URL/revoked download attempts.
- **Pass/fail:** No unscanned/rejected bytes are usable or public; authorized exact revisions remain traceable and temporary artifacts protected. Clean scan is not authenticity.
- **Evidence/approval:** Scanner/config/job/access tests, revision fixtures and lifecycle review; owner/storage/security approval unrecorded, TH-08/09/10/19 remain open.

### Regulatory source registry gate

- **Prerequisites:** E1/D5 taxonomy/rights/review policy; E2 authorization for exposed operations; safe acquisition/processing design.
- **Controls/tests:** `SEC-SOURCE`: correct source record/snapshot/section, missing dates/rights, wrong authority, unsafe URL/redirect, unauthorized edits and stale-source hold.
- **Pass/fail:** Only verified/rights-permitted reviewed content is eligible; drafts stay separate, original references remain exact, no internal acquisition target is fetched.
- **Evidence/approval:** Source/rights/peer review plus acquisition/integrity tests; curator/peer/security roles unassigned. Current Pakistan/FDA applicability cannot be guessed to close this gate.

### Rule publication gate

- **Prerequisites:** Source gate, D5 applicable semantics/evidence/policy review and source-backed expected results.
- **Controls/tests:** `SEC-RULE`: authorized publish, wrong-role publication, draft/unsupported mappings, edited-after-review hash, concurrent publication and old-version mutation.
- **Pass/fail:** Publication is atomic, reviewed dependencies are fixed, unsupported ISO/policies cannot decide outcomes and old assessments are unchanged.
- **Evidence/approval:** Rule/source/policy/reviewer/test manifest and negative tests; owner/peer/domain review unrecorded. Missing expertise/validation stays disclosed and affected rules unpublished.

### Order Intake gate

- **Prerequisites:** Authorized profile/product/basic-order contracts; add authorized evidence and reviewed rule references for their integrations, with the confirmed-condition model before assessment. Basic saved orders/commercial drafts do not require completed rule publication or laboratory workflows.
- **Controls/tests:** `SEC-ORDER`: valid persisted order, invalid quantity/date/scope, revisions, false/negated/unmatched buyer mapping, cross-factory links and concurrent edits.
- **Pass/fail:** Only confirmed mappings enter decisions, rejected/uncertain suggestions remain excluded, prior order/assessment revisions persist and failed writes are explicit.
- **Evidence/approval:** Contract/migration/confirmation/audit integration results and locale states; backend/domain/security review unrecorded. Buyer NLP is later M12, not an early prerequisite.

### Laboratory/material evidence gate

- **Prerequisites:** `LAB-MATERIAL-EVIDENCE`, auth/tenant and Evidence Vault gates, D4 files/revisions, reviewed F19 product/heat/batch/order links and D5 source-specific criteria before material evaluation. Manual confirmation precedes optional F04 OCR automation.
- **Controls/tests:** `SEC-LAB`, TH-29: secure original and issuer/report/sample/dates/supplier/grade/method/specification/parameter/value/unit/criterion-source metadata; distinct self-declaration/upload/metadata review/independent issuer-authenticity confirmation where possible/inconclusive/documented rejection and append-only verification history. Test wrong batch/heat/sample, missing/conflicting values/units/criteria, forged review, extraction error, no-expiry reports, cross-tenant files/links and superseded revisions.
- **Pass/fail:** No upload/OCR/metadata review proves authenticity or conformity. No numeric verdict without established applicable specification/criteria/units/grade/policy; unsupported cases stay unknown/review-required. No invented universal thresholds, ASTM obligations, frequency/expiry or laboratory certificate issuance; conditional Pakistan-side source/amendment review retained.
- **Evidence/approval:** Reviewed metadata/ownership/verification/criteria contracts, source records, two-factory and replay fixtures and actual test results. NOT STARTED/NOT RUN; independent issuer/domain/security reviewers unassigned, no verified factory report or applicable material threshold is claimed.

### Commercial documentation workspace gate

- **Prerequisites:** `EXPORT-DOCUMENT-WORKSPACE`, auth/tenant plus saved product/order/buyer/consignee/packing contracts, reviewed templates/output-language/decimal/unit/rounding/sign-off/staleness rules and protected rendering/storage design. Basic drafts do not require completed regulatory, Mock Audit, ISO or Green List workflows.
- **Controls/tests:** `SEC-DOCS`, TH-30: first Proforma Invoice/Commercial Invoice/Packing List normal path, missing later shipping/weights/prices, inconsistent totals/units/currency/cartons, malicious template/filename/URL input, concurrent source edits, forged/stale sign-off, immutable re-download and two-factory/revoked download/package denial. Reuse confirmed saved data, preserve overrides/provenance/template/input/version/actor/time and flag stale dependants. Renderer must not fetch arbitrary files/URLs or execute user instructions; bound resource use and protect temporary files.
- **Pass/fail:** No invented values or undetected cross-document inconsistency, unauthorized approval/access or silent historical rewrite. Package pins approved exporter versions and authorized supporting references. Keep exporter drafts, external originals and preparatory filing worksheets distinct; no fake official certificate/filing or clearance guarantee. Draft completeness and dispatch readiness are separately labelled and tested.
- **Evidence/approval:** Reviewed contracts/template-language/numerical policies, exact snapshot/PDF/package assertions and actual functional/security/render results; later five document types need their own fixtures. NOT STARTED/NOT RUN; renderer/storage/retention and reviewer choices remain pending. Review policies for lab, buyer/shipping and generated-PDF data; prohibit external AI/training transmission.

### Decision Engine gate

- **Prerequisites:** E4 with confirmed tenant facts and published applicable rules/policies; no invented severity/deadline policy.
- **Controls/tests:** `SEC-ENGINE`: normal/boundary MET/GAP/BLOCKER, UNKNOWN/NOT ASSESSED/nonapplicable, independent validity/provenance/confirmation/scope, same-version replay and source/evidence changes.
- **Pass/fail:** Each decisive condition has reviewed expected results; no unsupported blocker/full-readiness claim, missed/false blockers reported separately, historical snapshot reproducible and tenant-isolated.
- **Evidence/approval:** Versioned scenario/results matrix, hashes/history and denial tests; owner/domain/backend approval unrecorded, unresolved D5 conditions cannot execute decisively.

### RAG ingestion and retrieval gate

- **Prerequisites:** E5, source/guide rights/review, D6 benchmark/choice and authorized endpoints.
- **Controls/tests:** `SEC-RETRIEVAL`: supported/corrupt/bounded parsing, section/exception/chunk provenance, incompatible embeddings, staged-index failure, poisoned/draft/held/private chunks, cache and query authorization.
- **Pass/fail:** Only eligible original support reaches context, active indexes/manifests remain consistent and failed rebuilds cannot expose incomplete or held content.
- **Evidence/approval:** Corpus/chunk/index/config manifest, retrieval metrics and negative isolation/poisoning tests; knowledge/AI/security reviewer unassigned, D6 remains pending.

### Local Copilot gate

- **Prerequisites:** E6, retrieval gate, D7 approved hardware/runtime/model/thresholds and inference isolation.
- **Controls/tests:** `SEC-COPILOT`: supported/unsupported/conflicting/stale queries, fabricated citations, direct/indirect multilingual injection, private conversation attempts, local outage and external/cloud fallback attempts; Guide V1 clarification/status cases.
- **Pass/fail:** Exact claim support or refusal, no prohibited write/egress or unsupported approval, consistent meaning and citations in all locales. A fallback requires explicit owner scope approval, not a hidden implementation switch.
- **Evidence/approval:** Human-labelled questions, actual quality/resource/egress results and source/model/index versions; AI/domain/language/security reviewers unassigned. No zero-hallucination or guaranteed-security assertion.

### Reports and downloads gate

- **Prerequisites:** Applicable M6/M16/M17 authorization, saved snapshots, selected renderer/fonts and approved output/rights policy; commercial workspace gate for exporter documents and assessment gate for finding reports. Early dashboards do not require completing later PDF work; commercial PDFs do not require later assessment/audit completion.
- **Controls/tests:** `SEC-REPORT`: authorized exact snapshot download, cross-factory/guessed/stale-session denial, renderer bounds/unsafe markup and all-locale UI/PDF fact/citation equality after rule updates.
- **Pass/fail:** No private/public URL leak or report-time rule rerun, original historical findings preserved, drafts/advisory limits accurately labelled, no official third-party document impersonation.
- **Evidence/approval:** Snapshot/report/template/locale fixtures, access/render tests and reviewer record; report/security/domain approvals remain future gates, not seven-week PDF promises.

### Privileged administration gate

- **Prerequisites:** D2/D3/D5 capability/grant review, auth/tenant boundary and protected audit contracts; ADMIN-ACCESS.
- **Controls/tests:** `SEC-ADMIN`, TH-25: platform versus owner/staff, denied sensitive reads/exports without grants, scope/expiry/revocation, forged targets and audit/operations access.
- **Pass/fail:** No blanket all-tenant privilege or ordinary Factory A-to-B access; permitted sensitive access is scoped and attributable. Unspecified support/escalation stays disabled.
- **Evidence/approval:** Approved matrix, access/audit assertions and privacy/operations review; unassigned reviewers, no implementation/test evidence yet.

### Policy and agreement gate

- **Prerequisites:** POLICY-ACCEPTANCE, reviewed actual-practice disclosures/masters, onboarding/version/update contracts and applicable auth review.
- **Controls/tests:** `SEC-POLICY`, TH-27: Terms/Privacy/FAQ in all locales; missing/forged/stale acceptance, server timestamps, duplicates/failures, old-event preservation and reviewed update handling.
- **Pass/fail:** No onboarding bypass or fabricated assent, inaccurate admin/AI promises or implied blanket sharing permission. Legal duties/consequences/consent wording receive appropriate review.
- **Evidence/approval:** Policy/review/version manifest and acceptance/UI/database tests; wording, legal review and implementation remain pending.

### External assistant gate

- **Prerequisites:** Separate confirmed scope, provider/privacy/security approval and explicit build authorization, auth/input/permission/secret/retention contracts; PENDING-GENERAL-AI.
- **Controls/tests:** `SEC-EXTERNAL-AI`, TH-26: denied payloads produce zero requests, private/secret canaries, injection, key isolation, cross-tenant history, safe output, outage/retry/quotas and disable/key rotation.
- **Pass/fail:** Only reviewed nonconfidential explicit requests reach the approved provider; no factory connector, prohibited transfer, model write authority or local-RAG cloud fallback. No absolute leak-free claim.
- **Evidence/approval:** Provider assessment, minimized payload/network observations, permission/disclosure review and actual negative tests; provider and activation pending, nothing implemented.

### Ontology and supervised-learning gate

- **Prerequisites:** ONTOLOGY-TRAINING, D5 source/rights/schema/review plus task-specific model/protocol decisions; relevant D6/D7 choices remain separate.
- **Controls/tests:** `SEC-TRAINING`, TH-28: OWL/PostgreSQL mapping/type/import bounds, source-span/label reviewer integrity, training rights, split leakage/private canaries, reproducible model evaluation and denied automatic rule publication.
- **Pass/fail:** Phase 2 uses an approved sufficient labelled subset/protocol; artifacts/results preserve lineage and limits. No finalized missing-topic dataset or model-as-regulator promotion.
- **Evidence/approval:** Reviewed ontology/annotation/dataset/split/model manifests and actual protocol/results; thresholds/choices/reviewers pending, no ontology artifact/training test pass claimed.

## Secure-development Definition of Done

For each authorized increment: source-backed written acceptance and ambiguities; approved dependent decisions; reviewed domain/API/error/ownership contracts; relevant migration/recovery/version/audit design; human code review including generated code and dependency changes; normal/boundary/failure/security/isolation tests; safe logs/errors/rendering; actual secret/dependency checks or explicit missing-check blocker; source/citation/guide/locale evaluation where relevant; reproducible synthetic fixture and real evidence locators; and documented limits/open risks with owner/reviewer decision. Review the complete tracked/new-file diff and Git status. Do not claim a feature complete with unrun critical tests, unresolved decisive policies or a working UI alone.

## Development safety and recovery

Follow [AGENTS](../AGENTS.md): verify branch/full status and authorized files, preserve user/untracked work and inspect actual commands/manifests. Do not independently reset, restore, clean, stash, discard, merge, push or rewrite unrelated files/history. Create commits/checkpoints only with explicit authorization. Prepare a reviewable diff and recovery approach before asking for a deployment/Git approval; this documentation task authorizes neither.

| Failure | Safe response and recovery evidence |
| --- | --- |
| Failed migration | Stop dependent writes; preserve logs/backup/version metadata; use a reviewed transactional rollback where supported or tested forward repair/restore. Recheck ownership/history and obtain authorization before destructive operations. Do not equate Git rollback with data rollback. |
| Incomplete upload/assessment/publication | Mark failed/pending, do not expose partial success; retry only with defined idempotency/version checks. Reconcile quarantined/orphan bytes without deleting referenced evidence/history. |
| Bad index/source release | Hold ineligible support, retain immutable manifests and switch to a prior release only for still-eligible uses. Rebuild/review/activate a successor and revalidate translations; do not rewrite saved assessments. |
| Unavailable local model | Bound/cancel jobs and return localized unavailable/refusal; retain safe diagnostic metadata. No external model fallback; an extractive substitute needs owner-approved revised scope. |
| Failed source/domain review | Keep draft/held state, block decisive use, document missing sources and continue unrelated approved research. No generated legal substitute. |
| Broken deployment/external dependency | Stop the affected capability, preserve evidence and use the approved last-known-good artifact/configuration or isolated restore after authorization. Verify DB compatibility and security gates before reopening; acquisition failure is not evidence a law changed. |
| Security incident/secret leak | Contain access/egress, revoke/rotate compromised authority, preserve minimized forensic evidence, notify designated reviewers through approved channels, recover and retest. Review root cause and residual risk before resuming. |

Use reversible migrations/releases and isolated synthetic rehearsals where feasible; describe irreversibility and recovery limits before approval. Unit-test success alone is not production security. Public release additionally needs independent configuration/security review, operational owners, tested backup/restoration, monitoring, incident response and policy/legal review; none is evidenced by these documents.
