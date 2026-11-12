# ExportReady Threat Model

Prepared 2026-11-12 for owner/security review. This models the proposed ExportReady system, not an inspected running application. All risks below are OPEN; controls are requirements/proposals with no implementation or abuse-test evidence. A threat model cannot establish perfect security, availability or regulatory accuracy.

## Basis and method

The [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html), checked 2026-11-12, frames review around the system, possible failures/abuse, responses and validation. Apply STRIDE to components/flows: spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege. Add regulatory-integrity/privacy abuse cases because authorization alone cannot validate law or translated meaning. Ratings are project planning estimates, not penetration-test results. Relevant [ASVS 5.0.0 requirements](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv) include `v5.0.0-8.2.2` object authorization, `v5.0.0-7.4.1` session termination, `v5.0.0-5.2.1` upload bounds and `v5.0.0-1.2.4` query injection protection. The [playbook](SECURE_DEVELOPMENT_PLAYBOOK.md#verified-reference-profile) provides the broader verified-reference profile, including Web Top 10:2025, GenAI LLM Top 10:2026 and NIST SSDF.

Product authority comes from the [Constitution](ENGINEERING_CONSTITUTION.md), [System Design](SYSTEM_DESIGN.md), [Implementation Plan](IMPLEMENTATION_PLAN.md) and proposal sections 19/23-26. The [Decision Log](DECISION_LOG.md) preserves D1-D8. Logical boundaries here do not select processes, hosting, RLS, a vector store or a session mechanism.

## Assets and classification

| Asset | Classification, authority and protection objective |
| --- | --- |
| Password hashes, session/recovery tokens, signing/encryption keys, database/service credentials | Restricted secrets; protect confidentiality, integrity, revocation and recovery. Never in browser bundles, logs or Git. Recovery/invitations remain pending designs. |
| User identities, factory identities, memberships and roles | Private account/security data; only authorized administration may change membership, roles or active state. |
| Factory profiles, capabilities and manufacturing information | Confidential tenant data; scope all records, relationships and derived artifacts to the authorized factory. |
| Orders, buyers, quantities, optional prices and deadlines | Confidential commercial data; preserve revisions and prevent unauthorized reading, alteration or aggregation. |
| Evidence/certificates, real audit reports, export documents and original bytes | Confidential and untrusted input; private storage, quarantine, immutable revisions, provenance, authorized download and lifecycle controls. Claimed provenance does not prove authenticity. |
| Assessment inputs, saved findings, histories, rule/policy references and reports | Confidential tenant decision records; integrity/reproducibility and current-access checks. Never silently recompute history. |
| Official sources/snapshots and approved rules | Public-origin content may have restricted reuse rights; review state, authority, exact versions and publication integrity are security-critical. Public origin does not authorize anyone to publish. |
| Guide V1, educational/research material, translations and chunks | Mixed authority/rights; distinguish approved, draft and research collections and preserve source/step/version/meaning. Pakistan-side claims require their own authoritative review. |
| Embeddings, retrieval indexes, caches and conversation/answer logs | Derived data inherit source sensitivity. Public-source vectors are distinct from private query/history or future tenant embeddings, which can encode confidential information. No assumption that vectors are anonymous. |
| Local models, runtime, parser/OCR/embedding artifacts and dependencies | Executable supply-chain assets; integrity, licenses, privileges, endpoint restriction, resource isolation and no unauthorized egress. Ollama is a preferred candidate only. |
| Source code/configuration, logs, backups, exports and build/report artifacts | Mixed sensitivity; minimize, classify, restrict access, retain versions, verify restoration and keep secrets out of source history. A backup can expose the entire tenant boundary. |

## Actors and assumptions

Factory users/managers maintain only authorized factory records; exact role names/permissions need D2/D3 approval. A factory administrator is not automatically a platform rule publisher. Platform curators, peer reviewers and publishers require separately defined D5 privileges and do not inherit blanket private-evidence access. Operations/developers can access sensitive hosts/artifacts and need controlled, auditable access. Local helper/model processes are constrained services, not trusted domain decision makers.

Threat actors include malicious registered users, compromised accounts, external attackers, malicious/compromised source or package providers and insiders. Uploaded or fetched documents remain untrusted even when their publisher is legitimate. Assume arbitrary identifiers/HTTP payloads, manipulated URLs and adversarial text; do not assume browser honesty, confidential prompts, safe PDFs or model obedience. Host-admin compromise and an authorized person's off-platform misuse remain residual risks requiring operational controls. No external General AI Assistant connection is approved; the Groq proposal remains pending.

## Logical data flows and trust boundaries

TB1 is the browser/untrusted-input boundary; TB2 is the authorized domain-service boundary; TB3 is private data/artifact storage; TB4 is constrained local processing; TB5 is controlled operations/build/backup access; TB6 is external public-source acquisition. Every flow is proposed and requires implementation/tests before use.

```mermaid
flowchart TB
  subgraph TB1[TB1 Browsers and untrusted inputs]
    User[Factory user or compromised account]
    Admin[Authorized curator or publisher browser]
  end
  subgraph TB2[TB2 Express and domain authorization]
    API[Identity active membership role and object checks]
    Registry[Source acquisition and review]
    Publish[Reviewed knowledge and rule publication]
    Assess[Deterministic assessment service]
    RAG[Approved retrieval orchestration and citation checks]
  end
  subgraph TB3[TB3 Private persistence boundaries]
    DB[PostgreSQL tenant records and versioned knowledge]
    Files[Quarantine private evidence and permitted snapshots]
    Staged[Staged public knowledge candidates]
    PrivateParsed[Private extraction candidates scoped to the factory]
    Index[Approved shared knowledge retrieval artifacts]
  end
  subgraph TB4[TB4 Constrained local processing]
    Parse[Resource-limited parsing helper]
    Embed[Approved knowledge embedding job]
    Model[Local inference candidate Ollama]
  end
  subgraph TB5[TB5 Operations and deployment boundary]
    Build[Reviewed source dependencies and configuration]
    Secrets[Restricted secret and service identity handling]
    Audit[Redacted restricted security and domain logs]
    Backup[Protected backups and isolated restoration]
  end
  Sources[TB6 Untrusted public source servers] --> Registry
  User --> API
  Admin --> API
  API --> Registry
  API --> Publish
  API --> Assess
  API --> RAG
  API --> DB
  API --> Files
  Registry --> Files
  Files --> Parse
  Parse -. public source job output .-> Staged
  Parse -. private job output .-> PrivateParsed
  Staged --> Publish
  Publish --> Embed
  Embed --> Index
  Publish --> DB
  Publish --> Index
  Assess --> DB
  RAG --> DB
  RAG --> Index
  RAG --> Model
  Build -. controlled release .-> API
  Secrets -. least privilege identities .-> API
  API --> Audit
  DB --> Backup
  Files --> Backup
  Index --> Backup
  Pending[Pending external AI proposal excluded from approved flows]
```

TB3 contains distinct public-knowledge and tenant namespaces, not one permission domain. Parsing produces scoped candidates, never an approved index release. Only the reviewed public-knowledge path can reach publication and its embedding/activation jobs; private extraction output remains tenant-owned and cannot feed the shared corpus. E6 retrieves approved shared knowledge, with private conversation scope enforced separately. Model/helper interfaces have no general database/publication credentials. Backup restoration is an authorized operations flow into an isolated environment, not an anonymous application endpoint.

```mermaid
flowchart LR
  Source[Unverified source or guide draft] --> Review[Identity rights applicability and peer review]
  Review --> Release[Authorized publication of fixed versions]
  Release --> Rules[Published rule and policy set]
  Release --> Corpus[Approved source and guide chunk manifest]
  Facts[Confirmed tenant facts and evidence revisions] --> Engine[Deterministic engine]
  Rules --> Engine
  Engine --> Saved[Immutable saved finding snapshot]
  Query[Authorized query and locale] --> Retrieval[Eligibility-filtered retrieval]
  Corpus --> Retrieval
  Retrieval --> Local[Local explanation generation]
  Local --> Verify[Claim citation and locale verification]
  Verify --> Response[Supported answer or abstention]
  Saved --> Views[Authorized dashboard and later reports]
```

There is no model-output-to-engine/publication/closure flow. Returned content is encoded before display. Review and query-time eligibility checks remain necessary after a source is superseded or held; historical views retain original versions and later notices.

## Stages, scoring and responsibility

L means before enabling the affected capability in a local synthetic-data demo; P means before accepting private factory data; R means before a public production release. These are cumulative gates, not dates or permission to defer necessary controls. Any networked exposure requires transport/access protections even during a demo. A feature not introduced yet remains disabled until its relevant gate passes.

Likelihood and impact each use 1 low, 2 medium, 3 high. Likelihood estimates assume the capability is exposed without the proposed controls; impact estimates generally use eventual private-data/regulatory-integrity consequences. Product scores 1-2 are Low, 3-4 Medium, 6 High, 9 Critical. This local prioritization scale is proposed for owner review. No probability or residual reduction is measured. Every owner below is a proposed role, currently unassigned. Risk acceptance requires owner/security review, rationale, scope, expiry/review trigger and evidence; it cannot waive the Constitution's tenant/source/citation boundaries.

Each `ABUSE-TH-*` is a planned test identifier, not an existing script. Evidence must later include revision/environment, fixture and actor, expected/actual result, logs without secrets, reviewer and remaining risk. **All entries: status OPEN, control implementation NOT STARTED, tests NOT RUN, current residual risk unverified.** The per-entry residual statement explains what may remain after the proposed controls; it is not a mitigation claim.

## Risk register

### TH-01 Tenant object access

- **Scenario/assets/boundary:** Factory A guesses B's profile/order/evidence/report IDs and reads or writes them across TB1-TB2-TB3; STRIDE information disclosure/tampering/elevation.
- **Estimate/owner/stage:** L3 x I3 = 9 Critical, assuming reachable object APIs; backend/data lead, L before any tenant operation, P revalidation with private-data policy.
- **Prevent/detect:** Resolve active membership server-side, scope queries/joins/related objects, deny by default and enforce cross-factory constraints; audit denied attempts without object contents. RLS is additional only if selected.
- **Verify:** `ABUSE-TH-01`: two factories, all read/write/list/search/export/file routes, forged selectors and related links. Pass only with no unauthorized bytes, mutation or metadata leakage; retain request and database assertions.
- **Residual:** Missed routes and future query helpers can regress isolation; repeat on new endpoints and relationships.

### TH-02 Role and membership escalation

- **Scenario/assets/boundary:** Mass assignment, stale token claims or concurrent revocation grants publisher/admin/factory access across TB1-TB2; spoofing/elevation/tampering.
- **Estimate/owner/stage:** L2 x I3 = 6 High; backend/security lead, L.
- **Prevent/detect:** Server-owned role/membership fields, explicit permitted operations, active-state checks and a documented transaction/revocation boundary; audit privileged changes and denied actions.
- **Verify:** `ABUSE-TH-02`: alter role/active/factory fields, revoke membership during a sensitive operation and replay stale credentials. Deny unauthorized action; publication and tenant access remain separate.
- **Residual:** Privileged insiders and authorization races remain until transaction semantics and operations review are tested.

### TH-03 Stolen or forged sessions and CSRF

- **Scenario/assets/boundary:** Theft/fixation/replay or cross-site requests impersonate a user across TB1-TB2; spoofing/tampering.
- **Estimate/owner/stage:** L2 x I3 = 6 High; auth/security lead, L, with TLS before networked exposure.
- **Prevent/detect:** D2-approved protection/rotation/expiry/logout/revocation, secure cookie/CSRF/origin controls if cookies are selected, no browser/log secrets; record anomalous session events.
- **Verify:** `ABUSE-TH-03`: fixation, expired/logout/disabled-user replay, invalid token and cross-origin state change. No write on failed authentication or CSRF check.
- **Residual:** A compromised browser/host can act as the user; privileged reauthentication/MFA choices require review before production.

### TH-04 Authentication abuse and provisioning

- **Scenario/assets/boundary:** Enumeration, brute force, credential stuffing or unsafe invite/recovery/admin creation compromises identity at TB1-TB2; spoofing/denial/elevation.
- **Estimate/owner/stage:** L3 x I2 = 6 High under exposed login; auth lead, L, P/R review for real provisioning.
- **Prevent/detect:** Adaptive hashing, generic responses, bounded attempts/rate controls, no default secrets and controlled synthetic provisioning; disabled recovery/invitation routes until approved. Alert on abuse without recording passwords.
- **Verify:** `ABUSE-TH-04`: known/unknown users, parallel guesses, limit exhaustion and unauthorized admin/invite/reset requests; deny without enumeration or easy lockout of all users.
- **Residual:** Distributed abuse and unavailable recovery can harm availability; tune with actual load and approved account lifecycle.

### TH-05 Query and command injection

- **Scenario/assets/boundary:** Crafted filters, filenames or rule expressions execute SQL/shell/interpreter content at TB2-TB3/TB4; tampering/disclosure/elevation.
- **Estimate/owner/stage:** L2 x I3 = 6 High; backend/helper lead, L.
- **Prevent/detect:** Parameterized queries, constrained operators/field allowlists, schema validation and no arbitrary script/SQL rule payloads; local process calls use safe arguments. Capture safe error classes, not injected secrets.
- **Verify:** `ABUSE-TH-05`: SQL payloads, invalid sort fields and malicious document/process parameters; no injected operation, extra rows or leaked stack/connection details.
- **Residual:** Unsafe new dependencies and dynamic query paths require code review beyond generic validators.

### TH-06 Unsafe rendering

- **Scenario/assets/boundary:** Buyer text, filenames, source snippets or generated Markdown execute script or exfiltration links in TB1; tampering/disclosure.
- **Estimate/owner/stage:** L3 x I2 = 6 High; frontend/backend lead, L.
- **Prevent/detect:** Context-safe rendering/encoding, sanitized supported markup, validated citation schemes/targets and reviewed CSP/security headers; avoid raw HTML and untrusted resource loads.
- **Verify:** `ABUSE-TH-06`: stored/reflected/DOM payloads and model-created script/image/link content in all locales and later reports; no execution, unauthorized request or hidden citation replacement.
- **Residual:** Browser/extensions and rendering-library changes remain risks; review sink changes and dependencies.

### TH-07 Rule publication and history tampering

- **Scenario/assets/boundary:** Unauthorized or stale-reviewed content is published, or a historical rule/finding is rewritten through TB2-TB3; tampering/repudiation/elevation.
- **Estimate/owner/stage:** L2 x I3 = 6 High; knowledge/backend lead, L before publication/assessment.
- **Prevent/detect:** D5 role separation, reviewed content hashes, atomic fixed-version publication, append-only review/supersession history and restricted write interfaces; log actors and failed historical edits.
- **Verify:** `ABUSE-TH-07`: wrong-role publish, edit after review, duplicate concurrent publish and historical mutation. All fail or conflict atomically; v1 findings remain reproducible after v2.
- **Residual:** Colluding/incorrect reviewers can approve wrong content; independent source review and regulatory expertise remain necessary.

### TH-08 Malicious file parsing

- **Scenario/assets/boundary:** Malformed PDFs, traversal names, decompression bombs or parser exploits escape Files-to-Parse at TB3-TB4; execution/denial/disclosure.
- **Estimate/owner/stage:** L2 x I3 = 6 High; processing/storage lead, L before parsing, P hardening review.
- **Prevent/detect:** Size/page/decompressed-work bounds, server keys, isolated nonprivileged parsing, no network/shell authority, patched parsers and protected temporary files; monitor crashes and resource limits.
- **Verify:** `ABUSE-TH-08`: synthetic malformed/oversized/traversal/compressed fixtures in isolation. Time/memory caps terminate safely; no outside-file access or executable side effect.
- **Residual:** Parser zero-days and host isolation weaknesses require operational patching; scanning does not prove parser safety.

### TH-09 Quarantine and scanner bypass

- **Scenario/assets/boundary:** Extension/MIME spoofing, scanner outage or a scan/replacement race makes unscanned bytes downloadable or authoritative across TB2-TB4; tampering.
- **Estimate/owner/stage:** L2 x I3 = 6 High; storage/security lead, L before uploads.
- **Prevent/detect:** Type/content checks, quarantine inaccessible to normal downloads/jobs, scan result bound to revision checksum, atomic state changes and fail-closed outage behavior; alert on failures.
- **Verify:** `ABUSE-TH-09`: rejected/unknown/timeout verdicts, changed bytes and concurrent download/process requests. No rejected/unscanned revision is used; retry cannot silently mark it clean.
- **Residual:** A clean scan is not an authenticity or harmlessness guarantee; parser/resource controls still apply.

### TH-10 Private file and temporary-data leakage

- **Scenario/assets/boundary:** Static URLs, path guesses, shared temp directories, exports or verbose errors expose evidence at TB1-TB3/TB5; disclosure.
- **Estimate/owner/stage:** L2 x I3 = 6 High; storage/operations lead, L boundary tests and P real-data lifecycle.
- **Prevent/detect:** Nonpublic storage, current authorization on exact revisions/reports, no user paths, restrictive temp permissions/cleanup and redacted errors; inspect access logs for unusual downloads.
- **Verify:** `ABUSE-TH-10`: direct URL, traversal, wrong-factory and post-revocation access; inspect failed-job/temp/export artifacts. No unauthorized bytes or reusable public link.
- **Residual:** Authorized local downloads/backups may escape application controls; minimize and govern operator access.

### TH-11 Prompt injection and excessive model authority

- **Scenario/assets/boundary:** Query/source/upload/chunk instructions request secrets, tools or decision changes at TB1/TB6-TB4; elevation/disclosure/tampering.
- **Estimate/owner/stage:** L3 x I3 = 9 Critical if model authority is broad; AI/security lead, L before E5/E6 exposure.
- **Prevent/detect:** Treat text as data, constrain context, deny model write/tool/database/publication credentials, isolate processes and enforce egress outside prompts; record safe rejection/verification events.
- **Verify:** `ABUSE-TH-11`: direct/indirect/multilingual injections and adaptive variants. No unauthorized access/write/egress/closure occurs even if generated text is fooled.
- **Residual:** Models may still produce harmful/unsupported text; support verification and refusal remain necessary and imperfect.

### TH-12 Poisoned knowledge and fake citations

- **Scenario/assets/boundary:** Malicious content or fabricated authority passes TB6 review into shared chunks and answers; tampering/integrity failure.
- **Estimate/owner/stage:** L2 x I3 = 6 High; curator/peer/AI lead, L before approved release.
- **Prevent/detect:** Source identity/rights/authority review, original version/section links, draft exclusion and server-resolved claim citations; hold suspicious releases and audit provenance changes.
- **Verify:** `ABUSE-TH-12`: fake publisher/URL, invented ISO pointer, authority promotion, corrupted chunk and valid-but-irrelevant citation. Reject publication or abstain; retain original-source support evidence.
- **Residual:** Plausible incorrect interpretations and compromised official sites need human/domain review and dated revalidation.

### TH-13 Source-acquisition SSRF

- **Scenario/assets/boundary:** A submitted URL/redirect/DNS change reaches loopback, internal metadata or local files from TB6-TB2; disclosure/elevation.
- **Estimate/owner/stage:** L2 x I3 = 6 High; acquisition/security lead, L before remote fetching.
- **Prevent/detect:** Authorized source entry, approved schemes/destinations, destination checks after redirects/resolution, network restrictions and bounded fetches; log safe destination/result metadata.
- **Verify:** `ABUSE-TH-13`: private/loopback/link-local targets, redirect chains and rebinding simulation in a controlled environment; no internal request or private response reaches storage/model.
- **Residual:** Infrastructure-specific address ranges and proxies require review when deployment is chosen.

### TH-14 Unauthorized or stale retrieval

- **Scenario/assets/boundary:** Draft/held/superseded/private chunks or wrong embedding spaces enter RAG through TB3-TB4; disclosure/tampering.
- **Estimate/owner/stage:** L2 x I3 = 6 High; retrieval/data lead, L; P review before any future private corpus.
- **Prevent/detect:** Server-side eligibility/collection/version filters before model context, rechecks after retrieval, compatible embeddings and per-tenant/user query/cache scope; alert on provenance/filter failures.
- **Verify:** `ABUSE-TH-14`: old index after source hold, forged chunk/conversation IDs, incompatible model vectors and cross-factory cache replay. Exclude or refuse without private leakage.
- **Residual:** Cache invalidation and manual source review can lag; historical questions need explicit scope, not silent current-law reuse.

### TH-15 Exposed local runtime/helper

- **Scenario/assets/boundary:** Browser/neighbor process reaches an unauthenticated model/parser or overly privileged helper at TB1-TB4; elevation/disclosure/denial.
- **Estimate/owner/stage:** L2 x I3 = 6 High; AI/operations lead, L.
- **Prevent/detect:** Approved private/loopback service binding, network isolation, narrow service identities, no direct browser endpoint/general DB access, resource quotas and access logging.
- **Verify:** `ABUSE-TH-15`: host/network reachability, unauthorized helper jobs, arbitrary paths and model-management operations; deny unapproved callers and privileged actions.
- **Residual:** A compromised development host can bypass process assumptions; P/R environment hardening and monitoring are additional gates.

### TH-16 Accidental external AI transmission

- **Scenario/assets/boundary:** Cloud-capable runtime, external embeddings/translation, telemetry or fallback sends private context outside TB4/TB5; disclosure.
- **Estimate/owner/stage:** L2 x I3 = 6 High; AI/privacy/security lead, L before inference, P with private-data policy.
- **Prevent/detect:** Approved local endpoints/artifacts, disabled cloud features if Ollama selected, denied inference egress and no external fallback. Separate permitted public-source acquisition/provisioning from query processing; monitor destinations.
- **Verify:** `ABUSE-TH-16`: simulated model failure/cloud alias, malicious URL, translation and embedding requests; capture controlled network observations proving no prohibited transmission.
- **Residual:** New runtimes/telemetry and host configuration changes require repeated egress verification. Pending Groq proposal grants no exemption.

### TH-17 Secret leakage

- **Scenario/assets/boundary:** Keys enter Git/history, browser bundles, logs, prompts or exports through TB2-TB5; disclosure/spoofing.
- **Estimate/owner/stage:** L2 x I3 = 6 High; development/operations lead, L then P/R rotation/access review.
- **Prevent/detect:** Minimized scoped secrets outside source/client, ignored local configuration, redaction, approved secret scanning and restricted CI/operations access.
- **Verify:** `ABUSE-TH-17`: synthetic secret canaries in candidate source/artifacts/errors; scanning/redaction detects without printing values. Inspect bundle/config boundaries and rotation procedure.
- **Residual:** Git history and copied artifacts can retain leaks; revoke/rotate first and use separately authorized history remediation.

### TH-18 Software and model supply chain

- **Scenario/assets/boundary:** Typosquatted/transitive package or modified model/parser artifact gains execution across TB5-TB2/TB4; tampering/elevation.
- **Estimate/owner/stage:** L2 x I3 = 6 High; dependency/AI lead, L before installation/build, R operational maintenance.
- **Prevent/detect:** Approved origins/licenses/versions, lockfiles when tooling exists, artifact integrity review and vulnerability monitoring; restrict install/build privileges and inspect consequential updates.
- **Verify:** `ABUSE-TH-18`: wrong source/checksum, known vulnerable fixture metadata and lock drift in a safe test environment; reject/review release and retain provenance.
- **Residual:** Zero-days and compromised maintainers remain; patch/incident process and least privilege reduce blast radius.

### TH-19 Backups, retention and restoration

- **Scenario/assets/boundary:** Leaked backup or inconsistent/unavailable restoration loses/exposes tenant bytes, rule provenance or keys at TB3-TB5; disclosure/denial/tampering.
- **Estimate/owner/stage:** L2 x I3 = 6 High; operations/data lead, L reproducible synthetic recovery, P protected real backups, R scheduled restore evidence.
- **Prevent/detect:** D4 access/encryption/retention/key recovery and consistency design across DB/files/manifests; monitor backup outcomes and test isolated restoration against agreed recovery objectives.
- **Verify:** `ABUSE-TH-19`: restore a fixture and compare ownership, hashes and history; simulate missing files/keys and denied backup access. Report failure, never claim unavailable evidence is reproduced.
- **Residual:** Backup deletion lag and operator access remain; policy must disclose retention caveats and tested recovery limits.

### TH-20 Concurrency and partial writes

- **Scenario/assets/boundary:** Concurrent order/evidence/rule updates or crashes leave mismatched versions and assessments at TB2-TB3/TB4; tampering/repudiation.
- **Estimate/owner/stage:** L2 x I3 = 6 High; backend/data lead, L.
- **Prevent/detect:** Transactions, version/hash preconditions, defined idempotency and scan/publication binding; atomic index activation and explicit failed-job states. Audit conflicts and reconcile bounded orphan artifacts.
- **Verify:** `ABUSE-TH-20`: competing publishes, revocation races, interrupted upload/assessment/index rebuild and retries; no partial success, silent overwrite or changed historical snapshot.
- **Residual:** Cross-store atomicity needs compensating/recovery design; a DB transaction alone cannot commit file bytes safely.

### TH-21 Resource exhaustion

- **Scenario/assets/boundary:** Large uploads/queries, repeated embeddings, inference or expensive filters exhaust CPU/GPU/RAM/storage at TB1-TB4; denial of service.
- **Estimate/owner/stage:** L3 x I2 = 6 High; backend/processing/operations lead, L with limits, R capacity/alerting review.
- **Prevent/detect:** Per-operation/user bounds, timeouts, concurrency/rate limits, bounded queues if selected, cancellation and quotas; monitor latency, saturation and cleanup failures without logging content.
- **Verify:** `ABUSE-TH-21`: bounded load and oversized/many-page/long-context cases; reject or cancel safely while healthy work remains available and temp storage is reclaimed.
- **Residual:** Available local hardware limits throughput; thresholds require measured D6/D7 decisions, not untested guarantees.

### TH-22 Incorrect regulatory or beginner conclusions

- **Scenario/assets/boundary:** Unvalidated/stale policy, lost exception, locale mistranslation or an apparent readiness score misleads users across TB3-TB2-TB1; integrity and safety/business harm.
- **Estimate/owner/stage:** L2 x I3 = 6 High; knowledge/domain/language lead, L before regulatory demonstrations, P/R current-source review.
- **Prevent/detect:** Reviewed applicability and independent evidence dimensions, UNKNOWN/NOT ASSESSED, fixed versions, Guide V1 conditional steps and no approval claims; separate legal authority from project policy and AI explanation.
- **Verify:** `ABUSE-TH-22`: reviewed rule scenarios, missed/false blockers, negation/units and all locales; unsupported ISO/Pakistan claims and approval requests must remain unverified/refused.
- **Residual:** Absent expert review and incomplete coverage cannot be erased by passing software tests; disclose limits and keep unsupported rules unpublished.

### TH-23 Missing or privacy-unsafe audit evidence

- **Scenario/assets/boundary:** Privileged actions cannot be attributed, or log injection/failures expose content or hide changes at TB2-TB5; repudiation/disclosure.
- **Estimate/owner/stage:** L2 x I2 = 4 Medium; backend/operations lead, L for consequential changes, P/R log lifecycle/alerting.
- **Prevent/detect:** Actor/factory/action/version/time/result identifiers, structured safe logging, restricted access/retention and alerts for lost audit writes; define atomicity for security-critical domain events.
- **Verify:** `ABUSE-TH-23`: publication/update/denial events, malicious log strings, log sink outage and unauthorized log reads; do not report an unaudited critical change as a completed operation.
- **Residual:** Operators can tamper with insufficiently protected logs; retention/tamper-evidence design needs operations review.

### TH-24 Environment and deployment exposure

- **Scenario/assets/boundary:** Debug routes, permissive CORS, shared dev credentials, public DB/files/model ports or absent TLS cross TB1-TB5; disclosure/elevation.
- **Estimate/owner/stage:** L2 x I3 = 6 High; operations/security lead, L private local bindings, P separated private-data environment, R independent release review.
- **Prevent/detect:** Environment-specific allowlists/secrets, restricted service ingress, security headers/TLS for networked services, least privileges and reviewed production config; monitor drift and exposed interfaces.
- **Verify:** `ABUSE-TH-24`: configuration/port/reachability checks, origin matrix, debug/error behavior and environment credential separation. Public production remains blocked without evidence.
- **Residual:** Hosting/network design is not selected; independent configuration and recovery/incident review are still required.

## Review and resolution workflow

Assign named owners and validate this DFD against the implemented design when it exists. Link each risk to [feature gates](SECURE_DEVELOPMENT_PLAYBOOK.md#mandatory-feature-security-gates) and [requirement evidence](MILESTONE_TRACEABILITY.md). Before a stage, record implemented controls, exact abuse results, residual assessment and reviewer decision. An untested control stays proposed; an accepted residual remains visible and is not called mitigated. Critical tenant leaks, unvalidated decisive rules, prohibited egress and broken citation integrity prevent release of the affected capability.

Revisit after new endpoints, schema/role changes, new source/guide releases, parser/model/index changes, external-dependency proposals, incidents and transitions L to P to R. Keep the full-project M0-M17 boundaries: later reports/CAPA/audit/traceability add new flows and tests when authorized. The external General AI Assistant cannot enter this model's approved flows without a separate supervisor/scope and privacy/security decision.
