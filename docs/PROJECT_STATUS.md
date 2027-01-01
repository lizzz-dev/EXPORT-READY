# ExportReady Project Status

Current status reviewed **2027-01-01, Asia/Karachi**, for owner-accepted **Sprint 2B revision `2b.2` synthetic semantic implementation and targeted hardening** technical closure. **Technical closure: PASS WITH LIMITATIONS (`PASS_SYNTHETIC_ONLY` — verified on schema and local synthetic fixtures; real regulatory research remains quarantined and unapproved).** This supersedes current-state claims in the historical snapshots below; approved feature scope, architecture and unresolved D2-D8 / remaining D1 gates remain unchanged. Read [AGENTS](../AGENTS.md), the [Implementation Plan](IMPLEMENTATION_PLAN.md), [Decision Log](DECISION_LOG.md), [Milestone Traceability](MILESTONE_TRACEABILITY.md) and the [Pending Verification Register](PENDING_VERIFICATION_REGISTER.md) before subsequent work.

## Current repository and technical closure

- Authorized branch: `feat/regulatory-ontology-sprint-2b`, based on PR #10 merge `043167821c6bf601f8c2ce74108c627fd0b770b9` (`origin/main`). Implementation adds the bounded semantic suite under [ontology](../ontology/README.md) (`build.py`, `validate.py`, `schema.ttl`, `schema.owl`, `shapes.ttl`, `shapes-domains.ttl`, `fixtures/*`, `queries/*`, `README.md`, `STATUS.md`) alongside catalog/doc updates (`masterStableId` and `translatorId` aligned in [catalog.json](regulatory-ontology/catalog.json) and [CONTRACT.md](regulatory-ontology/CONTRACT.md), plus pointers in [README.md](regulatory-ontology/README.md) and [HANDOFF.md](regulatory-ontology/HANDOFF.md)). No PR merge, PostgreSQL migration, real-data ingestion, or application-code change is part of this closure.
- **Scoped D1 semantic tooling approval (2027-01-01):** Owner authorized project-scoped semantic tooling isolated under `D:\DevData\semantic-tooling`: Eclipse Temurin OpenJDK `21.0.13.1+2-LTS` JRE (`x64` Windows, single shared JVM), Protégé Desktop `5.6.9` (OWL API `4.5.29`, HermiT `1.4.3.456`, ELK `0.6.0`), ROBOT `1.9.11`, and Apache Jena `6.4.0`. Binaries, caches, and downloads remain outside Git on `D:`.
- **Sprint 2B revision `2b.2` deliverables (`PASS_SYNTHETIC_ONLY`):** Implements `54` classes, `31` object properties (one `containsPassage` ↔ `passageInVersion` inverse pair), and `47` datatype properties (`45` Sprint 2A properties + `masterStableId` & `translatorId`), plus one `LegalEvidenceExpectation` ⊥ `GuidanceEvidenceExpectation` disjointness axiom across `612` canonical triples (`0` `owl:imports`, `schema.ttl` ≡ `schema.owl`) and a disposable `39`-node / `266`-triple synthetic fixture (`fixtures/synthetic.ttl`).
- **Disposition of `2b.1` independent-review findings in `2b.2`:** Recorded in [ontology/STATUS.md](../ontology/STATUS.md). Tightened SHACL exact-`1` and `0..1` constraints (`+23` negative fixtures, expanding `16` → `39`, including ISO attachment/pointer fields), restricted `OpenIssue` SHACL states to `UNKNOWN`/`UNRESOLVED`, added OWL `LegalEvidenceExpectation` ⊥ `GuidanceEvidenceExpectation` disjointness (`hermit-disjoint-evidence.json`) while intentionally keeping `TenantBoundRecord` separation in the pre-reasoning export adapter/SHACL, split `PI-008` (reverse + transitive), `PI-009` (classification + record), and `PI-010` (`BuyerConditionRecord`/`ApplicabilityDecision`/`ConfidentialEvidenceRecord`), added reasoned `CQ-014` verification, added `CQ-001` quarantine `v2` proposal isolation checks, and retained inverse-path passage ownership with agreement validation and four negative passage fixtures.
- **Unchanged boundaries:** All `73` real regulatory draft items (`42` findings) stay external and quarantined (`assertionEligibilityFromThisRelease: false`); controlled draft-knowledge PostgreSQL integration (`PV-REG-008`), regulatory/source-rights/3-locale approval (`PV-S1D-001`..`006`, `PV-REG-001`..`007`), auth/tenant isolation (`D2`/`D3`), and Transformer annotation/training (`PV-ML-001`..`008`) remain incomplete/unstarted.
- The synthetic PostgreSQL/Express read APIs (`80` backend tests) and three-language React Explorer (`13` Playwright Chrome tests) were verified on 2027-01-01 during laptop environment restoration; this closure modifies documentation only and reruns no application or database tests. No full E0-E7/M0-M17 checkpoint or implementation percentage is declared complete.

## Current research status and remaining review gates

| Accepted Sprint 2B `2b.2` semantic result | Remaining boundary |
| --- | --- |
| Deterministic generation (`build.py --check`), `riot --validate`, canonical Turtle/RDF-XML equality (`612` triples), `0` `owl:imports`, ROBOT OWL 2 RL profile pass on schema & `synthetic-with-schema.ttl`. | Covers bounded TBox and synthetic fixtures (`PASS_SYNTHETIC_ONLY`); does not materialize or validate the external `73` Sprint 1D/2A records in OWL. |
| HermiT reasoning: `0` unsatisfiable named classes on valid ontology; `inferred.rq` flips `false` → `true` on `reasoned-synthetic.ttl`; rejects inconsistent, unsatisfiable-class, and evidence-disjointness canaries. | Reasoned output is a disposable CLI inspection artifact only; cannot promote draft records, infer legal conclusions, or bypass human rule publication. |
| SHACL Core + SPARQL + domain/range suite (`shapes-domains.ttl` + `shapes.ttl`): positive & materialized-inverse agreement conform (`true`); all `39` negative fixtures reject at intended focus nodes. | Synthetic adapter (`admit_synthetic()`) accepts `synthetic` partition only (`quarantine`, `approved`, `schema` disabled); real importer/compare-and-set manifest remains future work. |
| `16/16` SPARQL competency queries (`CQ-001`..`CQ-016`) + reasoned `CQ-014` + `CQ-001` proposal isolation + `10/10` prohibited-inference checks (`+7` hardening canaries) + `14` adapter denials + `8/8` Sprint 2A `2a.2` compatibility tests pass; Protégé `5.6.9` loaded `schema.owl` locally (`"loaded": true`). | Interactive Protégé GUI menu clicks were not automated (HermiT ran via ROBOT). Graph-isolation tests prove `g:approved` and default graph stay empty while `g:quarantine`/`g:private` decoys stay outside serving scope. |
| External `release-2a.2` inputs (`73` drafts, `91` citations, `16` ISO attachments, `19` audit topics, Electromed observation, `79` holds, `11` questions, `2` overlap pairs) verified hash-intact before/after runs. | Independent regulatory, source/ISO rights, and 3-locale translation approvals (`PV-REG-001`..`007`, `PV-S1D-001`..`006`) remain open before controlled KB ingestion (`PV-REG-008`). |

The eleven question IDs (`ACTIVE-ALERT-CROSSWALK`, `PRODUCT-CODE-AND-SKU`, `ORIGINAL-SOURCE-VERSIONS`, `MATERIAL-COVERAGE`, `LANGUAGE-REVIEW`, `ISO-RIGHTS`, `UDI-AND-LABEL-DETAIL`, `PAKISTAN-CURRENT-LAW`, `FEE-ELIGIBILITY`, `OWN-OPERATIONS`, `COVERAGE-AND-ATOMIZATION`) and both QSR/QMSR overlap pairs (`IA76-01-006__QMS-007`, `IA76-01-007__QMS-007`) remain open and unchanged in the [Pending Verification Register](PENDING_VERIFICATION_REGISTER.md).

## Current evidence and external artifact recovery

- **Sprint 2B `2b.2` validation bundle (`2027-01-01`):** External evidence in `D:\fyp\exportready-ontology-sprint-2b-2b.2-final` (`validation.json` SHA-256 `bea02bdb1bcd22e507864d50eb944aede8eeabe58b6efb42f00461cebe7d930f`; `package-manifest.json` SHA-256 `f64ae6d316471271564e4f203bfe439f317ebc52fa9b966e1a41e5f4264fa216`, noting its self-entry holds the pre-write empty-file SHA-256 placeholder while all 159 sibling artifact hashes match) verifies `0` mismatches against all tracked `ontology/*` and `catalog.json` `repositoryInputHashes`, plus `8/8` passing Sprint 2A compatibility tests (`test_mapping.py -v`, `0.007s`) in `preservation-and-compatibility.json` and Protégé `5.6.9` launch (`editor-check.json`).
- **Retained prior `2b.1` & independent replay bundles:** Historical `2b.1` gate `D:\fyp\exportready-ontology-sprint-2b-2b.1-gate` (`validation.json` SHA-256 `1ff7f5526634498f084807a3e8efb6db853850741ac96f26b887ec5f7f815d0e`) and independent `2b.1` review replay `D:\fyp\exportready-ontology-sprint-2b-2b.1-replay` remain untouched outside Git alongside unchanged Sprint 2A `release-2a.2`.
- **Reconstructed local application verification (2027-01-01):** On the restored laptop environment (`Node v24.24.0`, `PostgreSQL 18.7`), backend build + **80 backend tests**, frontend build + **13 Playwright Chrome tests**, and read-only database guard checks (`12` `kb` tables, `24` immutability triggers, `real_sources=0`, `unsafe_rules=0`) passed. No application tests were modified or rerun in this closure pass.

External artifact groups under `D:/fyp/` remain outside Git and require independent verified backup coverage ([PV-OPS-001 through PV-OPS-003](PENDING_VERIFICATION_REGISTER.md#infrastructure-and-preservation)):

| External directory | Preservation / verification anchor |
| --- | --- |
| `exportready-ontology-sprint-2b-2b.2-final` | `validation.json`: SHA-256 `bea02bdb1bcd22e507864d50eb944aede8eeabe58b6efb42f00461cebe7d930f`; `package-manifest.json`: SHA-256 `f64ae6d316471271564e4f203bfe439f317ebc52fa9b966e1a41e5f4264fa216`; contains full `2b.2` CLI/SHACL/CQ/canary/Protégé/2a.2 compatibility logs and hashes. |
| `exportready-ontology-sprint-2b-2b.1-gate` | `validation.json`: SHA-256 `1ff7f5526634498f084807a3e8efb6db853850741ac96f26b887ec5f7f815d0e`; historical `2b.1` gate evidence and preflight traces. |
| `exportready-ontology-sprint-2a` | `quality-gate-2a.2.json`: SHA-256 `cff4ae8b174f80017760b772b546aae89d2c8f6441a8d980f34096b66eaeed42`; `release-2a.2/validation.json`: SHA-256 `baa5cd90837706c9baac367be3077f6c0e450b45c72e175faf4c5ce20eb9276b`; includes `build_mapping.py`, `test_mapping.py` (8/8), `design-input.json`, `baseline-2a.1/`, `release/`, `release-2a.2/`. |
| `exportready-requirements-sprint-1d` | 54 files / 5,100,668 bytes; `preservation-manifest.json`: SHA-256 `b33b0486c7a2cf5c2b26cfaea2bbc062d75fcfc3cd8c3768c733c91cb99ecb9d`. |
| `exportready-sprint1d-preparation-20261213` | 108 files / 7,177,256 bytes; `FINAL_SPRINT_1D_VALIDATION.json`: SHA-256 `b210b6a9d162692a1dc281e597452f46e2029f77872cc34e0f95e7c9018cefbd`. |
| `exportready-sprint1d-supplement-electromed-20261213` | 4 files / 22,697 bytes; `integrity-manifest.json`: SHA-256 `c07bc8aee01d3b20cf483f1e43d56ab80df619e58e51fc113c2db74cfc11e401`. |
| `exportready-sprint1d-owner-review-addendum-20261214` | 3 files / 41,107 bytes; `integrity-manifest.json`: SHA-256 `d12bb2275b331107c5292fdd56d78b105379e4fdc2bc088836563027e6ac5817`. |

Preserve the older six Sprint 1C/environment verification directories as well. Independent external-drive backup verification (`PV-OPS-001`) and backing up the Sprint 1D, Sprint 2A, and Sprint 2B external directories (`PV-OPS-002`, `PV-OPS-003`) remain pending; no file copy or backup occurred here.

## Next bounded milestone

Subsequent work requires explicit separate owner authorization and falls into distinct unstarted tracks (no PostgreSQL migration, dataset ingestion, regulatory publication, Transformer training, or next-sprint build is started by this closure):
1. **Controlled draft/approved knowledge review and integration prerequisites:** D5 independent regulatory, source/ISO-rights, and 3-locale translation review (`PV-S1D-001`..`006`, `PV-REG-001`..`007`), D2/D3 auth and two-factory tenant isolation (`ADMIN-ACCESS`, `POLICY-ACCEPTANCE`), and separately reviewed PostgreSQL bridge/importer and compare-and-set manifest contracts (`PV-REG-008`, [HANDOFF.md](regulatory-ontology/HANDOFF.md) Step 5).
2. **Phase 1 formal annotation & Phase 2 Transformer track (`PV-ML-001`..`008`):** Formal entity/relation annotation protocol, rights-cleared corpus, leakage-resistant splits, and D-drive ML storage (`PV-OPS-005`) remain **NOT STARTED**.

## Historical snapshot: 2027-01-01 Sprint 2A 2a.2 closure

<details>
<summary>Preserved pre-Sprint-2B Sprint 2A 2a.2 design-only closure; superseded above</summary>

Current status reviewed **2027-01-01, Asia/Karachi**, for owner-authorized Sprint 2A conceptual ontology design (revision `2a.2`) controlled Git preservation. **Technical closure: PASS WITH LIMITATIONS (conceptual/structural design only; OWL, reasoner, SHACL and SPARQL runtime checks NOT RUN).** This supersedes current-state claims in the historical snapshots below; approved feature scope, architecture and unresolved D1-D8 gates remain unchanged. Read [AGENTS](../AGENTS.md), the [Implementation Plan](IMPLEMENTATION_PLAN.md), [Decision Log](DECISION_LOG.md), [Milestone Traceability](MILESTONE_TRACEABILITY.md) and the [Pending Verification Register](PENDING_VERIFICATION_REGISTER.md) before subsequent work.

## Current repository and technical closure

- Authorized branch: `feat/regulatory-ontology`, based on PR #9 merge `612c06eff4dc382272ee99f574b7b655f23cc81b` (`main`). This preservation adds the five reviewed Sprint 2A design files under [docs/regulatory-ontology](regulatory-ontology/README.md) (`README.md`, `METHODOLOGY.md`, `CONTRACT.md`, `HANDOFF.md`, `catalog.json`) alongside this documentation refresh. No merge, application-code change or deployment is part of this closure.
- Sprint 2A revision `2a.2` conceptual ontology design is complete with design-only limitations under E1, `REQ-SEMANTICS` and D5. External generator scripts, targeted regression tests, design inputs, baseline snapshots and generated `release-2a.2` artifacts remain outside Git in `D:/fyp/exportready-ontology-sprint-2a` (kept separate from Git to avoid publishing raw/external research payloads or bypassing independent source review).
- The `2a.2` catalog defines a bounded OWL 2 RL vocabulary under provisional namespace `urn:exportready:ontology:` with **54 classes**, **31 object properties**, **45 datatype properties**, **16 competency questions (`CQ-001`..`CQ-016`)**, **10 prohibited inferences (`PI-001`..`PI-010`)**, reified `SourceLink` citation paths (`91` passage references), `16` reference-only ISO attachments across `12` records (`ISOReferenceAttachment` → `ISOClausePointer`), `TranslatableVersion` / `TranslationLabel` / `ReviewEvent` language-review contracts, `TenantBoundRecord` (`BuyerConditionRecord`, `ApplicabilityDecision`, `ConfidentialEvidenceRecord`) + machine-readable `partitionExclusions`, 5-dimension temporality, and a non-importing `PROV-O` crosswalk.
- **Explicit Sprint 2B prerequisite before SHACL generation:** add `masterStableId` and `translatorId` to [catalog.json](regulatory-ontology/catalog.json)'s `datatypeProperties` to match `validate_language_review` in the external validator/tests (preserved unchanged in `2a.2` so the reviewed `catalog.json` SHA-256 `d0261d3ba30eef55198e4685aed77a352e8fbcdf029f6f7d32f24632e518238b` remains intact).
- Formal OWL encoding, reasoner execution (`HermiT` / RL checker), SHACL validation, SPARQL query execution (`reasonerShaclSparql: "NOT_RUN"`), D1 Sprint 2B tooling selection (`Java`, `Protégé Desktop`, `OWL API`, SHACL/SPARQL tools not installed), controlled PostgreSQL KB import (`PV-REG-008`), and Transformer annotation methodology/corpus/training (`PV-ML-001`..`008`) remain **NOT COMPLETE / NOT STARTED**.
- The synthetic PostgreSQL/Express read APIs (`80` backend tests) and three-language React Explorer (`13` Playwright Chrome tests) were reconstructed and verified on the current laptop on 2027-01-01. This preservation pass modifies documentation only and reruns no application or database operations. No full E0-E7/M0-M17 checkpoint or implementation percentage is declared complete.

## Current research status and remaining review gates

Sprint 1A-1D research artifacts (42 corrected DRAFT findings, 73 draft knowledge items, 79 held-field dispositions, 11 unresolved questions, 2 overlap pairs, 31 sources, 4 citation proposals, Electromed observation) are mapped in quarantine (`assertedInOwl: false`, `DRAFT`, `NOT_APPROVED`, `isExecutable: false`, `assertionEligibilityFromThisRelease: false`).

| Accepted Sprint 2A `2a.2` design result | Remaining boundary |
| --- | --- |
| 54 classes (acyclic rooted hierarchy under `Entity`), 31 object properties, 45 datatype properties, 13/13 `kb.concepts.kind` and 10/10 Sprint 1D `RECORD_TYPES` mapped. | Static Python schema/ancestry checks only (`PASS_DESIGN_ONLY`). Align `masterStableId`/`translatorId` in `catalog.json` before Sprint 2B SHACL generation; OWL/reasoner/SHACL/SPARQL checks remain `NOT_RUN`. |
| 73 records (`53` `QUARANTINED_DRAFT_MAPPING`, `20` `REFERENCE_ONLY`), `91` reified `SourceLink` paths, `16` reference-only ISO attachments (`12` records), `10` preserved register edges (`materializePredicate: false`). | Zero approved or executable regulatory rules (`approvedRules: 0`, `executableRules: 0`). Independent regulatory, source-rights and applicability review (`PV-REG-001`..`006`, `PV-S1D-001`..`006`) remain open. |
| 19 qualified Import Alert 76-01 audit topics (`GuidanceEvidenceExpectation`, `independentDocumentRequirement: "UNRESOLVED"`), 4 additive eCFR citation proposals, Electromed observation (`11` category rows) and 5 temporal dimensions. | Targeted 2027-01-01 FDA web-tool line locators carry `observedPageVersion: "UNKNOWN"` and `sourceRightsStatus: "PENDING_INDEPENDENT_REVIEW"`. Electromed observation is not a universal rule or product approval. |
| 79 held-field boundaries (`proposedDraftValue` omitted, `adoptionAllowed: false`), 11 open questions, 2 QSR/QMSR overlap pairs, and `translationSlots` (`NO_TRANSLATION_IN_THIS_RELEASE`). | Independent regulatory and 3-locale translation review (`PV-REG-007`, `PV-S1D-005`, `PV-S1D-006`) remain pending; held/unreviewed text stays outside approved displays. |
| `TenantBoundRecord` + `partitionExclusions` exclude private classes, tenant bindings and cross-boundary references from all four shared partitions (`schema`, `quarantine`, `synthetic`, `approved`). | Verified in design validator (`test_mapping.py`); runtime export adapter, OWL disjointness and SHACL partition enforcement remain Sprint 2B/application work (`PV-ONT-008`). |

The eleven question IDs (`ACTIVE-ALERT-CROSSWALK`, `PRODUCT-CODE-AND-SKU`, `ORIGINAL-SOURCE-VERSIONS`, `MATERIAL-COVERAGE`, `LANGUAGE-REVIEW`, `ISO-RIGHTS`, `UDI-AND-LABEL-DETAIL`, `PAKISTAN-CURRENT-LAW`, `FEE-ELIGIBILITY`, `OWN-OPERATIONS`, `COVERAGE-AND-ATOMIZATION`) and both QSR/QMSR overlap pairs (`IA76-01-006__QMS-007`, `IA76-01-007__QMS-007`) remain open and unchanged in the [Pending Verification Register](PENDING_VERIFICATION_REGISTER.md).

## Current evidence and external artifact recovery

- **Sprint 2A `2a.2` verification (2027-01-01):** Targeted independent closure review verified **PASS WITH LIMITATIONS** across all five prior review categories; `python -B exportready-ontology-sprint-2a/test_mapping.py -v` passed **8/8 targeted regression tests** (`0.003s`, SHA-256 `e07fb9db3e32dd185d38eda646e392bcc75e107d91d40051203db6d28d2c9ceb`); `release-2a.2/validation.json` (SHA-256 `baa5cd90837706c9baac367be3077f6c0e450b45c72e175faf4c5ce20eb9276b`) and `quality-gate-2a.2.json` (SHA-256 `cff4ae8b174f80017760b772b546aae89d2c8f6441a8d980f34096b66eaeed42`) match all 29 input hashes, 7 output hashes, and lossless `traceability.csv` ↔ `traceability.json` round-trip.
- **Reconstructed local application verification (2027-01-01):** On the restored laptop environment (`Node v24.24.0`, `PostgreSQL 18.7`), backend build + **80 backend tests**, frontend build + **13 Playwright Chrome tests**, and read-only database guard checks (`12` `kb` tables, `24` immutability triggers, `real_sources=0`, `unsafe_rules=0`) passed. No application tests were modified or rerun in this preservation pass.

External artifact groups under `D:/fyp/` remain outside Git and require independent verified backup coverage ([PV-OPS-001 through PV-OPS-003](PENDING_VERIFICATION_REGISTER.md#infrastructure-and-preservation)):

| External directory | Preservation / verification anchor |
| --- | --- |
| `exportready-ontology-sprint-2a` | `quality-gate-2a.2.json`: SHA-256 `cff4ae8b174f80017760b772b546aae89d2c8f6441a8d980f34096b66eaeed42`; `release-2a.2/validation.json`: SHA-256 `baa5cd90837706c9baac367be3077f6c0e450b45c72e175faf4c5ce20eb9276b`; includes `build_mapping.py`, `test_mapping.py` (8/8), `design-input.json`, `baseline-2a.1/`, `release/`, `release-2a.2/`. |
| `exportready-requirements-sprint-1d` | 54 files / 5,100,668 bytes; `preservation-manifest.json`: SHA-256 `b33b0486c7a2cf5c2b26cfaea2bbc062d75fcfc3cd8c3768c733c91cb99ecb9d`. |
| `exportready-sprint1d-preparation-20261213` | 108 files / 7,177,256 bytes; `FINAL_SPRINT_1D_VALIDATION.json`: SHA-256 `b210b6a9d162692a1dc281e597452f46e2029f77872cc34e0f95e7c9018cefbd`. |
| `exportready-sprint1d-supplement-electromed-20261213` | 4 files / 22,697 bytes; `integrity-manifest.json`: SHA-256 `c07bc8aee01d3b20cf483f1e43d56ab80df619e58e51fc113c2db74cfc11e401`. |
| `exportready-sprint1d-owner-review-addendum-20261214` | 3 files / 41,107 bytes; `integrity-manifest.json`: SHA-256 `d12bb2275b331107c5292fdd56d78b105379e4fdc2bc088836563027e6ac5817`. |

Preserve the older six Sprint 1C/environment verification directories as well. Independent external-drive backup verification (`PV-OPS-001`) and backing up the Sprint 1D and Sprint 2A external directories (`PV-OPS-002`, `PV-OPS-003`) remain pending; no file copy or backup occurred here.

## Next bounded milestone

**Sprint 2B: bounded OWL 2 RL encoding, SHACL validation and synthetic SPARQL evaluation** is the next research milestone under E1/`PV-ONT-007`/`PV-ONT-008`, subject to:
1. Owner authorization of Sprint 2B scope and scoped **D1 tooling selection** (`Java`, `Protégé Desktop`, `OWL API` RL profile checker, `HermiT` cross-check, SHACL engine, local SPARQL 1.1 runtime — none currently installed).
2. Aligning `masterStableId` and `translatorId` in `docs/regulatory-ontology/catalog.json`'s `datatypeProperties` prior to SHACL shape generation.
3. Testing bounded schema-only TBox and synthetic ABox fixtures (preserving quarantine of unapproved real research and tenant-exclusion denial fixtures).

PostgreSQL remains the canonical application datastore; any controlled real-data KB import (`PV-REG-008`) requires a separate forward migration and completed D5 regulatory/rights/3-locale review (`PV-REG-001`..`007`). Formal Transformer annotation methodology, corpus rights and training (`PV-ML-001`..`008`) remain **NOT STARTED**, and independent auth/tenant/policy work (`D2`/`D3`) retains its own prerequisites.

</details>

## Historical snapshot: 2026-12-14 Sprint 1D closure

<details>
<summary>Preserved pre-Sprint-2A Sprint 1D status and recovery evidence; not current execution status</summary>

Current status reviewed **2026-12-14, Asia/Karachi**, for owner-authorized Sprint 1D controlled Git preservation. **Technical closure: PASS WITH LIMITATIONS.** This supersedes current-state claims in the historical snapshots below; approved feature scope, architecture and unresolved D1-D8 gates remain unchanged. Read [AGENTS](../AGENTS.md), the [Implementation Plan](IMPLEMENTATION_PLAN.md), [Decision Log](DECISION_LOG.md), [Milestone Traceability](MILESTONE_TRACEABILITY.md) and the [Pending Verification Register](PENDING_VERIFICATION_REGISTER.md) before subsequent work.

## Current repository and technical closure

- Authorized branch: `feat/regulatory-requirements-register`, based on PR #7 merge `7f151008e9a2bc014b796951f407057abaab5346`. Implementation commit: `4d847fe8f553cb8080f910e5bee32d3ac170f15f`. Documentation preservation is a separate commit; Git history identifies the final revision and PR state. No merge or deployment is part of this closure.
- Sprint 1A consolidation, Sprint 1B quality hardening, Sprint 1C draft correction and Sprint 1D offline register generation/validation are technically complete within their bounded research scope. See [consolidator](../backend/RESEARCH_CONSOLIDATOR.md), [corrections](../backend/RESEARCH_CORRECTIONS.md) and [register methodology and operation](../backend/REGULATORY_REQUIREMENTS_REGISTER.md). All real research inputs, authoring recipes, source captures and generated outputs remain outside Git.
- Requirements extraction methodology is completed and preserved with the register. Formal Transformer annotation methodology, entity/relation annotations, training-dataset preparation and fine-tuning have **not started**; extraction methodology is not an annotation protocol.
- The synthetic PostgreSQL/Express read APIs and three-language React Explorer remain intact. Authentication, tenant/private-data workflows, approved regulatory ingestion, executable assessments, local RAG, external AI and formal OWL/SPARQL remain unimplemented. No full E0-E7/M0-M17 checkpoint or implementation percentage is declared complete.

## Current research status and remaining review gates

All four research collection/Gemini-assisted source-checking streams are complete: IA76-01 **10**, CLS **9**, QMS **8**, REG **15**. Original reports and JSON/CSV pairs remain external. The corrected release retains **42 unique DRAFT findings**; Sprint 1D maps them to **73 draft regulatory knowledge items**, not 73 approved legal requirements.

| Accepted technical result | Remaining boundary |
| --- | --- |
| 73 unique record IDs/semantic keys; 42 finding coverage entries; 31 source identities and 91 valid record-to-passage links. | The independent artifact review passed with limitations; structural consistency is not independent regulatory approval or proof of complete coverage. |
| 25 obligation candidates: 11 `BINDING_OBLIGATION` and 14 `CONDITIONAL_OBLIGATION`; eight separate `EVIDENCE_REQUIREMENT` candidates. | They remain drafts and cannot execute. They do not establish attainment of the approximately 25 verified-rule target. Other item types retain their authority and normative force. |
| All 79 held fields have individual review dispositions: 20 supported draft-restoration proposals, 32 qualified rewrites, 23 context-only, two redundant and two unresolved. | Dispositions are AI-assisted review proposals, not automatic resolution or restoration of held source text. Independent source/applicability/translation review and versioned adoption remain necessary. |
| Ten correction dispositions, eleven questions and both QSR/QMSR overlap pairs remain preserved. | Pairs: `IA76-01-006` / `QMS-007` and `IA76-01-007` / `QMS-007`. No audit equivalence or question closure is inferred. |
| Source register: 21 text-inspected, six text-inspected with currency limits, two inaccessible, one locator-only and one project reference. | Source origin, passage support, durable capture, amendment currency, actual factory/SKU applicability and legal approval remain separate. |
| Four supporting-passage improvements are documented for `RR_US_AGENT_CONTACT`, `RR_US_ANNUAL_LISTING`, `RR_US_LABEL_PREUSE` and `RR_US_IMPORT_PRECONDITION`. | The inspected provisions support the current statements; proposed references/qualified wording are in the owner-review addendum and are **not applied** to the immutable register. |
| Electromed supplemental observation is preserved, including category 79 and the displayed 2026-12-09 publication date. | Dated manufacturer status is not a universal rule, product approval, shipment clearance or permanent exemption. Page/list dates do not establish a substantive guidance amendment. |
| All 73 items remain DRAFT, non-executable, NOT_APPROVED and publication/approved-retrieval/assessment-disabled. | Independent qualified regulatory and translation approval remains pending. No real research dataset is populated into PostgreSQL or published as approved knowledge. |

The eleven question IDs remain `ACTIVE-ALERT-CROSSWALK`, `PRODUCT-CODE-AND-SKU`, `ORIGINAL-SOURCE-VERSIONS`, `MATERIAL-COVERAGE`, `LANGUAGE-REVIEW`, `ISO-RIGHTS`, `UDI-AND-LABEL-DETAIL`, `PAKISTAN-CURRENT-LAW`, `FEE-ELIGIBILITY`, `OWN-OPERATIONS` and `COVERAGE-AND-ATOMIZATION`. Their details and the two pairs remain in the immutable external question register. The [pending register](PENDING_VERIFICATION_REGISTER.md) tracks closure work without duplicating that detailed regulatory record.

## Current evidence and external artifact recovery

- Accepted Sprint 1D evidence dated **2026-12-13**: backend build and **80 backend tests passed** (17 register tests, 49 consolidation/correction regressions, 14 PostgreSQL/API tests). The six implementation files match the accepted validation hashes, and the prior execution logs match their pinned SHA-256 values.
- The **13 browser regression tests** and frontend build passed in the earlier **2026-12-10** verification. They were **not rerun in Sprint 1D** or this preservation task.
- Self-contained replay matched all **54 release files** by relative path, size and SHA-256. The owner reports an independent nine-artifact review PASS WITH LIMITATIONS; the focused owner-review addendum records source-support findings and preservation readiness. These checks do not replace regulatory or translation approval.
- Prior Sprint 1D tests used their isolated synthetic test database; retained database fingerprints/publication safeguards were unchanged. This closure task performs **no database operation**, test rerun, Docker operation or dataset regeneration.

New external groups below are under the owner's `D:/fyp/` workspace. Counts/sizes and integrity anchors are preservation references, not Git contents or independent backups.

| External directory | Files / bytes | Preserve and recovery anchor |
| --- | ---: | --- |
| `exportready-requirements-sprint-1d` | 54 / 5,100,668 | Immutable register, typed exports, methodology, authoring recipe, input snapshots and captures. `preservation-manifest.json`: SHA-256 `b33b0486c7a2cf5c2b26cfaea2bbc062d75fcfc3cd8c3768c733c91cb99ecb9d`. |
| `exportready-sprint1d-preparation-20261213` | 108 / 7,177,256 | Preparation/source observations, accepted test receipts/logs, baselines and replay. `FINAL_SPRINT_1D_VALIDATION.json`: SHA-256 `b210b6a9d162692a1dc281e597452f46e2029f77872cc34e0f95e7c9018cefbd`. |
| `exportready-sprint1d-supplement-electromed-20261213` | 4 / 22,697 | Dated FDA observation, excerpt/review and integrity metadata. `integrity-manifest.json`: SHA-256 `c07bc8aee01d3b20cf483f1e43d56ab80df619e58e51fc113c2db74cfc11e401`. |
| `exportready-sprint1d-owner-review-addendum-20261214` | 3 / 41,107 | Focused addendum, proposed supporting passages and preflight. `integrity-manifest.json`: SHA-256 `d12bb2275b331107c5292fdd56d78b105379e4fdc2bc088836563027e6ac5817`. |

For draft ontology preparation, consume the immutable 73-item register **together with** its source/capture manifest, original corrected/reconciliation provenance, the Electromed observation and the focused addendum. Preserve source/record IDs and review uncertainty. Layer the four passage proposals and dated observations as separate, versioned mapping/review evidence; do not patch or regenerate the original register, captures or manifests. Any adopted correction belongs in a new reviewed artifact/version with links to the original.

The owner reports a separate physical external-drive backup of the pre-Sprint-1D project/research. Its integrity was not independently verified here, and inclusion of these four newer groups is not established. [PV-OPS-001 through PV-OPS-003](PENDING_VERIFICATION_REGISTER.md#infrastructure-and-preservation) track backup verification, additional backup and secure recovery. Preserve the older six research/verification groups listed in the 2026-12-12 snapshot too. No artifact transfer, copy or backup occurs in this task.

## Next bounded milestone

**Sprint 2: bounded draft OWL ontology development** is the next research milestone under E1/ONTOLOGY-TRAINING, using the preserved register and addenda as candidate evidence. Start with a separately authorized scope, traceable source/record mapping, competency questions and explicit uncertainty/review states. The [pending register](PENDING_VERIFICATION_REGISTER.md) distinguishes affected-claim blockers from later publication, SPARQL, training and infrastructure prerequisites. Draft modeling cannot promote unresolved assertions to accepted legal axioms.

Formal OWL implementation, SPARQL execution, formal Transformer annotation methodology/data preparation and training remain **NOT STARTED**. PostgreSQL remains the application datastore; no new graph store, reasoner, Python environment, model or dependency is selected here. D5/publication and D1-D8 gates remain open as applicable; independent auth/tenant/policy work retains its own prerequisites. This closure does not begin Sprint 2 or authorize a database import.

</details>

## Historical snapshot: 2026-12-12 Sprint 1C closure

<details>
<summary>Preserved pre-Sprint-1D status and recovery evidence; not current execution status</summary>

Current status reviewed 2026-12-12, Asia/Karachi, for owner-authorized Sprint 1C controlled Git preservation. **Technical closure: PASS WITH LIMITATIONS.** This supersedes the current-state claims in the preserved 2026-11-22 snapshot below; product scope, architecture and unresolved D1-D8 decisions remain unchanged. Read [AGENTS](../AGENTS.md), the [Implementation Plan](IMPLEMENTATION_PLAN.md), [Decision Log](DECISION_LOG.md) and [Milestone Traceability](MILESTONE_TRACEABILITY.md) before selecting subsequent work.

## Current repository and technical closure

- Authorized branch: `feat/regulatory-ontology-foundation`, from PR #6 merge `611a5186e7db65742a8ae22d1571decfde08dc58`. Controlled preservation records are `ab59f34` (consolidation/quality gates) and `0b791c7` (correction overlays). The status refresh is a separate commit; Git history and the preservation report identify the final branch and PR state. No merge or deployment is part of this closure.
- Sprint 1A offline consolidation and Sprint 1B quality-gate hardening are technically complete within their bounded research-tool scope. The tools preserve original records, citations, metadata, review strings and hashes, classify warnings and rank possible overlaps without automatic legal resolution. See [consolidator operation and limits](../backend/RESEARCH_CONSOLIDATOR.md).
- Sprint 1C reconciliation/correction implementation is technically closed with documented regulatory limitations. The hash-bound [correction tool](../backend/RESEARCH_CORRECTIONS.md) separates current draft amendments, held assertions and historical originals. It does not approve rules, fetch sources, ingest the research into PostgreSQL or publish retrieval content.
- Existing PostgreSQL/Express synthetic read APIs and the three-language React Knowledge Explorer remain intact. Authentication, tenant/private-data workflows, deterministic assessments, approved regulatory ingestion, local RAG, external AI, formal OWL/SPARQL and training remain unimplemented. No full E0-E7/M0-M17 checkpoint or official implementation percentage is declared complete.

## Current research status and remaining review gates

All four research collection/Gemini-assisted source-checking streams are complete. Their original reports and JSON/CSV datasets remain external: IA76-01 **10**, CLS **9**, QMS **8**, REG **15**. The corrected external release retains **42 unique DRAFT research findings**, not 42 finalized or executable regulatory requirements.

| Technical result | Remaining boundary |
| --- | --- |
| Consolidated and corrected external JSON/CSV releases exist; original records and provenance are preserved. | No real research dataset has been imported into the application KB or committed as a fixture. |
| Ten correction dispositions: RC-01/03/04 `APPLIED_DRAFT`; RC-02/05/06/07/08/09/10 `PARTIAL_DRAFT_UNRESOLVED`. | These are draft-edit dispositions, not independent regulatory approval. |
| 108 affected-field dispositions: 29 replacements and 79 held dependent fields. | Held text cannot become an active conclusion; selective source, applicability and translation review remains necessary. |
| Eleven unresolved questions and two unresolved QSR/QMSR overlap pairs are retained. | Pairs: `IA76-01-006` / `QMS-007` and `IA76-01-007` / `QMS-007`. No authoritative crosswalk or automatic audit equivalence is established. |
| Historical sources, reference normalization and access/capture failures are recorded. | Canonical citation identity does not prove successful durable capture, source currency, original version or historical access. |
| Approved/executable regulatory rules: zero. | Independent regulatory and translation approval remains pending, including source/ISO rights and per-product/actor/jurisdiction applicability. |

The eleven open question IDs remain `ACTIVE-ALERT-CROSSWALK`, `PRODUCT-CODE-AND-SKU`, `ORIGINAL-SOURCE-VERSIONS`, `MATERIAL-COVERAGE`, `LANGUAGE-REVIEW`, `ISO-RIGHTS`, `UDI-AND-LABEL-DETAIL`, `PAKISTAN-CURRENT-LAW`, `FEE-ELIGIBILITY`, `OWN-OPERATIONS` and `COVERAGE-AND-ATOMIZATION`. Corrected wording does not close them. Approximately 25 verified rules remains a research target, not a quota or coverage/training-sufficiency measure.

## Current evidence and external artifact recovery

The owner accepted the 2026-12-10 environment verification: backend build and **63 backend tests passed** (32 consolidator, 17 correction, 14 PostgreSQL/API); frontend build and **13 browser tests passed**. Retained database preservation passed with 12 KB tables and 24 immutability triggers intact, and no real regulatory publication. These are prior executed results, not tests rerun during this closure. The preservation preflight/current checks matched all 62 repository hashes against that evidence; the prior environment report records 266 earlier protected-file hash matches.

The evidence package is `D:\fyp\exportready-environment-verification-20261210-534fa702`. Its original `evidence-manifest.json` has an invalid empty-file self-hash. The separately created `EVIDENCE_INTEGRITY_ADDENDUM_20261212.json` records the original manifest's actual SHA-256 and verifies all 13 other evidence payload hashes; it does not hash itself. Original logs and historical evidence remain unchanged.

Independent backup is **pending**, not established by these D: working copies. Preserve all six directories under `D:\fyp\` together with manifests, originals, input snapshots and reproduction recipes:

| Directory | Preserved purpose |
| --- | --- |
| `fda websites` | Original research reports and four JSON/CSV pairs. |
| `exportready-research-quality-gate-20261124-final` | Accepted consolidation, originals and quality diagnostics. |
| `exportready-reconciliation-sprint-1c-20261207` | Reconciliation, source review/capture records and provisional mapping. |
| `exportready-research-sprint-1c-corrected` | Corrected drafts, overlay, questions and preserved inputs. |
| `exportready-sprint1c-correction-validation-20261210` | Validation baseline, relocated recipe and reproducibility evidence. |
| `exportready-environment-verification-20261210-534fa702` | Accepted application/database checks, logs and integrity addendum. |

Git preserves the reusable implementation and documentation; external inputs/overlays are also needed to reproduce the real research release. The historical C: temporary baseline remains absent, as previously documented; retained D: artifacts and available hashes support the accepted verification. Independent backup and recovery validation require a separately approved destination/process; no research transfer or backup was performed by this closure task.

Docker engine-management API timeouts remain a deferred infrastructure limitation. Direct PostgreSQL connectivity and application workflows passed the accepted verification. No Docker restart, reset, relocation or new infrastructure investigation occurred here.

## Next bounded milestone

**Sprint 1D: Regulatory Requirements Register** is the next research milestone under E1/D5, after owner authorization of its bounded task. It has **not started**. Use the corrected draft release and preserved provenance to prepare reviewable atomic candidate requirements, applicability and explicit holds; do not import drafts as approved rules or silently settle the eleven questions, two pairs or 79 held fields. This sprint label does not replace E0-E7/M0-M17 or close D5.

Formal Protégé/OWL implementation, formal Transformer annotation and training-dataset preparation, evaluation/fine-tuning and regulatory KB ingestion have not started. Preserve the approved ontology-and-human-reviewed-labels-before-Transformer sequence. Independent auth/tenant/policy work retains its existing prerequisites and scope; this closure does not begin Sprint 1D, select tooling or authorize a new application build.


</details>

## Historical snapshot: 2026-11-22

The following original snapshot is retained as a historical record. Its branch, next-task, pending-consolidation and test-count statements describe that date, not the current status above.

<details>
<summary>Preserved 2026-11-22 repository and planning snapshot</summary>

Last repository inspection: 2026-11-22, Asia/Karachi. This documentation review checks source structure and Git history, not a running deployment or a fresh application test pass. Read [AGENTS](../AGENTS.md), the [Implementation Plan](IMPLEMENTATION_PLAN.md), [Decision Log](DECISION_LOG.md), [backend instructions](../backend/README.md) and [frontend/joint run instructions](../frontend/README.md) before selecting work.

## Repository and delivery state

- Inspection began on clean `main`; its local tracking record showed `origin/main` divergence `0/0` (no remote refresh claimed). Owner then approved current `main` as the base for `docs/supervisor-alignment`, the current documentation branch.
- Verified HEAD: `1ab0cf57b2e03b7b8a27020e5dd036d03a1a5f2f`, "Merge pull request #5 from lizzz-dev/feat/frontend-kb-explorer". History also contains PR #4 merge `fbc2757938aa88d8d61bef4bf56bba778e5db574`; backend and frontend increments are merged, not uncommitted feature work.
- Fifty files were tracked at inspection; no local or untracked changes existed. Only the documentation alignment is now uncommitted for owner review. No application code, migrations, dependencies, commit, push, merge, PR or deployment is authorized/performed by this task.
- Phase: supervisor-feedback architecture/documentation alignment after the KB foundation and Knowledge Explorer. No authentication, private factory data/workflows, production configuration or CI pipeline exists.

| Evidence class | Current conclusion |
| --- | --- |
| Completed documentation | Existing architecture/security/KB design and both implementation increments are merged. This uncommitted alignment updates the actual working V2.1 DOCX and engineering records for confirmed requirements; no policy page, ontology artifact, lab/document workflow or security control is implemented. |
| Confirmed requirements/decisions | Preserve prior core/advisory/locale/Guide V1/seven-week requirements and scoped D1 approvals dated 2026-11-15/17. Owner's 2026-11-22 instruction reports supervisor confirmation of separate external AI, scoped administration/privacy, Terms/Privacy/FAQ/acceptance and ontology/labels-before-Transformer research. Provider, permissions, legal wording and training choices remain pending. |
| Proposed architecture | Sessions, tenant model, sensitive-access grants, policy/acceptance records, provider gateway and formal ontology/training contracts await their reviews. PostgreSQL remains core; no graph store, SPARQL runtime, pgvector, model/provider or hosting is selected by this task. |
| Implemented code | Migration `backend/migrations/001_kb_foundation.sql` defines 12 `kb` tables for sources/versions/sections, concepts/versions, predicates, relationships/versions and draft-rule/version/source-link/review records; migration bookkeeping is separate. Express exposes six read-only KB routes plus health, with parameterized queries, loopback restrictions and a restricted reader. React provides library/source/detail/concept/connection views, page filters and three locales/RTL with browser-local preference. Fixtures are synthetic; no approved regulatory rule, real ingestion, accounts, tenant schema, assessments, RAG, external AI, OWL/SPARQL or training pipeline exists. |
| Test evidence | Source inspection confirms `backend/test/foundation.test.ts` and `frontend/tests/explorer.spec.ts` and their manifests/configuration. Package READMEs report 14 backend and 13 Chrome cases passing during the 2026-11-17 sprint, no-op migration reapply and zero frontend audit advisories then. Those are historical reports, not rerun results for this review; retained independent sign-off/full security gates are absent. |
| Deployed behavior | Historical local development execution only; no current runtime, remote/public deployment or production readiness was verified in this documentation task. |

The final owner task confirms laboratory/material evidence within F02-F05/F07/F10/F13-F16/F19-F20 and the Smart Export Documentation Workspace within F05/F13/F14; their original feature identities/titles/dispositions remain. Initial commercial targets are Proforma Invoice, Commercial Invoice and Packing List, then the remaining five document types. Separate external general assistant is **EXT-AI-01**, not F11. All are requirements, not implemented features. See [lab evidence](DECISION_LOG.md#lab-material-evidence), [commercial workspace](DECISION_LOG.md#export-document-workspace) and their unstarted traceability/security gates.

Update this snapshot after evidence changes; do not preserve an old "no code" statement once implementation is actually present. Keep the observed commit and check date so future readers can assess freshness.

## Purpose and approved boundaries

ExportReady supports regulatory-readiness and order-feasibility preparation for Sialkot surgical-instrument manufacturers targeting the U.S. Initial examples are reusable, non-sterile, manually operated general surgical scissors/forceps, with intended use/classification checked per example. It does not issue FDA approval, ISO certificates, official audit results or Green List exemptions, authenticate evidence, file submissions or guarantee shipment release. Full ERP and the Constitution's other exclusions remain intact; F18 automated change intelligence is deferred.

The approved Beginner-to-Exporter Guide V1 remains planned independently authored, source-reviewed content for this scope and local RAG. Its eight research areas include Pakistan-side preparation needing authoritative sources. Conditional steps do not implement a personalized progress interface. Separate external General AI Assistant scope is now confirmed by the owner-reported supervisor feedback; provider and activation remain pending. It has no private factory connector and cannot replace F11/E6, publish rules or confer official status.

## Research receipt and review status

The owner's final 2026-11-22 update supersedes the earlier fourth-report-pending status: all four streams have completed research collection and Gemini-assisted source-checking, with research reports and JSON/CSV findings available externally. These files have not been imported into the repository or inspected in this documentation review. The phase completion and counts below are owner-reported; they do not establish human-approved regulatory rules or implemented training annotations.

| Research stream | Structured draft findings | Collection/source-checking status |
| --- | ---: | --- |
| Import Alert 76-01 | 10 | COMPLETE; report and JSON/CSV findings available externally. |
| Device Classification | 9 | COMPLETE; report and JSON/CSV findings available externally. |
| QMSR / ISO 13485 | 8 | COMPLETE; report and JSON/CSV findings available externally. |
| FDA Registration / Pakistan Export | 15 | COMPLETE; report and JSON/CSV findings available externally. |
| **Total across four streams** | **42** | **Structured draft research findings; not a deduplicated rule count.** |

| Research/application stage | Current state and boundary |
| --- | --- |
| Research collection and Gemini-assisted source-checking | Completed across all four streams, as reported by the owner. No application provider selection follows from Gemini's research use. |
| Reports and structured research datasets | Available externally; not imported or independently reviewed in this task. |
| Unified dataset | PENDING consolidation, duplicate reconciliation, known corrections and cross-stream overlap review. The unique/corrected finding count is not yet established. |
| Formal Protégé/OWL ontology | NOT IMPLEMENTED; existing PostgreSQL concept/relationship records are not a formal OWL artifact. |
| Transformer training annotations and fine-tuning | NOT IMPLEMENTED; structured draft findings are not accepted training labels. |
| Regulatory KB ingestion of these research files | PENDING; the existing registry/Explorer still uses synthetic demonstration fixtures. |
| Approved rules for automated compliance decisions | ZERO; source/application-specific human review and rule publication remain separate gates. |

Consolidate and reconcile the externally available drafts, then formalize the ontology and prepare human-reviewed source-linked training labels before Transformer evaluation/fine-tuning. The 42 drafts do not replace the approximate 25-rule planning target or prove regulatory coverage, training sufficiency or implementation percentage. Auth/onboarding and approved-source/ontology planning can continue independently of consolidation. The 2026-11-13 pilot's failed source-access record remains historical, not a fresh access attempt or a claim that the four completed research streams lack source material.

## Document map and specification coverage

| Document | Role and current limit |
| --- | --- |
| [README](../README.md), [AGENTS](../AGENTS.md) | Onboarding and operational task/branch/validation rules. |
| [Working V2.1 proposal](ExportReady_V2_1_Multilingual_Updated.docx) | Actual DOCX aligned across Part A, register/specifications, journeys and engineering contract; F01-F20 retained plus EXT-AI-01. Three stale current-version references corrected; historical executive heading retained for clarification. Not independent legal validation. |
| [Engineering Constitution](ENGINEERING_CONSTITUTION.md) | Durable requirements, exclusions, verification and open decisions; complements the proposal's SRS-like role. |
| [System Design](SYSTEM_DESIGN.md) | Proposed contracts and boundaries, including distinct local/external AI, scoped administration and policy acceptance; separates the implemented slice from future conceptual schema. |
| [Implementation Plan](IMPLEMENTATION_PLAN.md) | E0-E7 scope, dependencies, DoD, seven-week schedule and preserved M0-M17 backlog. |
| [Decision Log](DECISION_LOG.md) | Recovered authority/status, D1-D8 and candidate boundaries; owner review pending. |
| [Threat Model](THREAT_MODEL.md) | Proposed assets, boundaries, abuse risks and stage-specific control/test priorities; risks are open. |
| [Secure Development Playbook](SECURE_DEVELOPMENT_PLAYBOOK.md) | Actionable security gates and evidence requirements; no control implementation is implied. |
| [Milestone Traceability](MILESTONE_TRACEABILITY.md) | Requirement/test/evidence register and proposed weighted measure, subject to D8 approval. |
| [Frontend instructions](../frontend/README.md) | Shared shell/Knowledge Explorer, implemented languages, joint local run steps, browser evidence and remaining limits. |

No duplicate PRD/FRD/SRS/TRD is needed. Remaining gaps include auth/tenant/admin/onboarding/acceptance contracts, reviewed policy wording, provider privacy/security assessment, source/rule/guide evidence, formal ontology/annotation/training review, human publication controls, operations/recovery and the university rubric. Close them through existing decisions and bounded increments.

## Current milestone and next priority

E0 resolves first-build contracts and decisions. E1 develops official FDA sources, approximately 25 individually verified requirements, ISO pointers, relationships/governance and Guide V1. E2-E4 build secure multilingual accounts/profiles, evidence/orders and deterministic saved findings/Explorer/Dashboard. E5-E6 implement approved-source ingestion, evaluated local retrieval and a local LLM Copilot. E7 integrates fixtures/tests, Chapters 1-6, poster and rehearsal evidence. These are targets; neither rule count nor document count establishes an achieved 30%.

**Recommended next sprint: authentication/authorization and tenant/onboarding design, followed only after approval by a bounded two-factory secure profile implementation.** Resolve remaining D1/profile and D2-D3 contracts, the platform/owner/staff/sensitive-access matrix and policy/acceptance behavior first. Terms/Privacy/FAQ and agreement capture join the onboarding plan; legal wording stays reviewable. External-AI security/provider planning follows these boundaries independently of local RAG. Plan consolidation/correction review of the 42 external drafts and formal ontology/labels in parallel; integrate only approved subsets through a separately authorized ingestion task. This task authorizes documentation only, not a build or dataset import.

Next commercial increments follow secure accounts/profile → product/order/buyer data → initial invoice/packing drafts/PDFs, with Evidence Vault and batch-linked laboratory records in parallel after their private-file gates. Extend source-backed regulatory assessment/readiness only after applicable rule/criteria approval. The first commercial drafts do not wait for Mock Audit/ISO/Green List completion. Review required fields, decimal/rounding/unit policies, template/output language, human sign-off, staleness/history and PDF/package security before coding; private lab issuer verification and current conditional SIMTEL/DRAP applicability remain unresolved.

## Blockers and dependencies

| Work affected | Open item and next accountable action |
| --- | --- |
| First profile/application build | Preserve scoped D1 approvals; close remaining profile, D2 session/provisioning, D3 tenant and reviewed administration/ownership/staff contracts and two-factory denial tests. |
| Onboarding/policies | Review Terms/Privacy/FAQ content and versioning, registration agreement/server timestamp, policy update/reacceptance and separate AI permission. Incident roles and applicable legal consequences require appropriate review; no guarantee or penalty is invented. |
| External assistant | Scope confirmed; provider/model, terms/retention/training/regions, server-only keys, restricted input/permission, quota/failure handling and leakage/injection/egress evidence pending. No provider call implemented. |
| Ontology/learning | Protégé/OWL design approach, optional SPARQL mapping/runtime, annotation/adjudication and dataset split/release protocol, rights/training permission, task/model/hardware/thresholds pending; no finalized unified dataset. |
| Research consolidation/ingestion | All four collection/source-checking streams are complete externally. Reconcile duplicates, known corrections and overlaps before a unified release; research-file import, regulatory KB ingestion, formal ontology and training annotations remain unimplemented. |
| Private files | D4 private storage/scanner/quarantine, keys, retention/deletion and restore design; do not enable uploads before the feature gate. |
| Published rules/current guide answers | D5 device/applicability/blocker/expiry, source freshness, publication roles, ISO rights, current FDA/Green List instructions and Pakistan-side sources. Assign curator/peer/domain reviewers and preserve uncertainty. |
| Ingestion/retrieval | D6 corpus/rights, chunking/locators, embedding/store/index and access lifecycle; benchmark before selection. |
| Local multilingual Copilot | D7 available hardware/runtime/model/license, citation-support/refusal/locale thresholds and local-only egress. Ollama remains proposed. |
| Academic completion | D8 template, weighting/denominator and supervisor acceptance. Chapters 1-6 remain parallel work; no official percentage is established. |
| Additional research and review | Additional academic papers and independent expert/language reviewers are not assumed available; this is separate from the four completed FDA research streams. Affected educational content/review stays pending without blocking independent work. |
| Scope/documentation | Working V2.1 is owner-authorized; document-control/section-3/core-title corrections are recorded in PROPOSAL-VERSION. Clarify the retained “Executive decisions carried into Version 2.0” heading. Lab/document/external-AI/training delivery detail and D8 weights need review without dropping the confirmed scope, restarting the seven-week clock or asserting an achieved percentage. |
| Laboratory/material evidence | D4 secure originals/revisions, F19 scope/relationship contracts, documented issuer-verification method and D5 product/grade/specification/criterion/unit/policy plus current conditional SIMTEL/DRAP/PCT-HS source/amendment review. No report, threshold or authenticity is approved here. |
| Commercial workspace | Saved-order/template/required-field/numerical/output-language contracts, approval/stale-draft/snapshot/package history and private renderer/storage choices/tests. All eight document types remain planned; official issuance/filing remains external. |
| Security/operations | Feature owners, risk acceptance authority, concrete scan/backup/restore/secret tooling, hosting and public-deployment review are not yet evidenced. |

Owner reviews this documentation diff, assigns reviewers and approves the next bounded sprint. Record Git changes only if separately authorized. This snapshot closes no regulatory, authentication, private-data, provider-activation or production gate and asserts no implementation percentage.

## End-of-task update template

Record: verification date/timezone; branch/HEAD and complete status; authorized task/files; decisions changed with authority; documentation completed versus code implemented, tests actually run and deployment evidence; requirement/test IDs and real evidence locations; failed/skipped checks with reasons; remaining blockers/owners; and the next authorized/recommended action. Preserve prior evidence references and explicitly mark unknown or unreviewed claims. Never store credentials or private factory content in this status summary.

</details>
