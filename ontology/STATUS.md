# Sprint 2B validation and review status

## Revision 2b.2 targeted hardening

This revision follows the independent 2b.1 PASS WITH LIMITATIONS review. The ontology retains 54 classes, 31 object properties and 47 datatype properties. The accepted 2b.1 results below are historical. The versioned evidence is under `D:\fyp\exportready-ontology-sprint-2b-2b.2-final`.

**Final synthetic gate passed. Ready for technical closure and owner review.** The equivalent schema serializations contain 612 triples. The 39-node synthetic fixture contains 266 assertions. ROBOT confirmed OWL 2 RL conformance, HermiT reported no unsatisfiable named classes in the valid ontology, and Protégé opened the local schema. The positive SHACL fixture and the supplemental matching materialized-inverse check conformed. All 39 negative fixtures, 16 competency queries, ten prohibited-inference checks and 14 adapter denials produced their expected results. The eight Sprint 2A compatibility tests passed. The package manifest indexes the exact commands, reports and hashes.

| Independent finding | Disposition |
| --- | --- |
| Missing required counts | Fixed. The catalog generator emits exact-one counts for relationship subject, object and predicate, and the listing category code. Negative fixtures exercise both missing and excess cardinalities. |
| Optional single values | Fixed. The eight named optional properties have max-one shapes, with individually targeted negatives including ISO attachment and clause-pointer fields. |
| Passage ownership | Intentionally retained as an asserted inverse-path check. A direct inverse is optional before reasoning and must agree with the unique asserted parent if present. Negative fixtures cover absent, multiple, contradictory and excessive ownership. |
| Evidence disjointness | Added one axiom for legal versus guidance expectations. A synthetic individual with both types is rejected by HermiT. SHACL remains independent. |
| Tenant versus regulatory records | Intentionally left without a disjointness axiom. The export adapter and structural checks enforce the boundary before reasoning. OWL inconsistency cannot authorize or deny access. |
| PI-008 | Fixed. Separate reversal-only and transitive-only canaries test the two edge patterns independently. |
| PI-009 | Fixed. Classification and regulatory-record approval canaries are distinct from the firm-listing control. |
| PI-010 | Fixed. Buyer condition, applicability decision and confidential evidence controls each assert only the named subclass and are detected through the class hierarchy. |
| CQ-014 | Fixed. The same query runs on asserted and reasoned synthetic data and checks listing approval or exemption, classification/record approval and nontrivial equivalence. |
| CQ-001 | Fixed. The current source-link query pins the capture owning the cited passage in the synthetic graph. A separate quarantine control contains a v2 proposed passage for the same document and confirms it cannot supply bindings to the current-link query. |
| OpenIssue and PI-006 | Fixed. The SHACL shape permits only `UNKNOWN` or `UNRESOLVED` on an open issue, and the SPARQL probe flags missing or out-of-contract states. |

The negative SHACL suite expanded from 16 to 39 fixtures, retaining one conforming synthetic case. All 16 competency IDs, ten prohibited-inference IDs and 14 adapter denials remain in the gate. The hardening adds seven independent prohibited-inference controls, a reasoned CQ-014 replay, proposal isolation and visibility checks for CQ-001, and a HermiT inconsistency control for the new axiom.

Changed implementation files are `ontology/build.py`, `validate.py`, `schema.ttl`, `schema.owl`, `shapes.ttl`, `shapes-domains.ttl`, `fixtures/synthetic.json`, `fixtures/synthetic.ttl`, `fixtures/negative.json`, `queries/CQ-001.rq`, `queries/CQ-014.rq` and `queries/prohibited.rq`, all under `ontology`. Also updated the catalog, ontology README and status, design contract and handoff, and project status.

The retained 2b.1 artifacts and accepted external input hashes are independently recorded in the preservation receipt. The first 2b.2 preflight exposed a missing document ID in the synthetic quarantine control. The control was corrected and now includes the stable ID in that graph so its positive-control query can resolve the source. No real research record was used in a reasoned dataset. Pending regulatory, source rights, language, PostgreSQL import, production retrieval and tenant authorization gates remain open.

## Accepted revision 2b.1

**Synthetic semantic gate passed. Ready for owner review.** Tested on `feat/regulatory-ontology-sprint-2b`, based on the confirmed PR #10 merge `0431678`. The schema contains 611 RDF triples, 54 classes, 31 object properties and 47 datatype properties. The last count includes the two Sprint 2B translation fields. The separate fixture contains 36 synthetic nodes and 256 asserted triples.

| Check | Actual result |
| --- | --- |
| Reproducible generation | The four generated files matched freshly generated bytes. The original 2A.2 Python contract suite also passed all eight tests with the two added catalog fields. |
| RDF syntax and serialization | Jena accepted the schema, synthetic graph and SHACL inputs. The schema RDF/XML and Turtle yield identical RDF statements. |
| Formal OWL profile | ROBOT reported OWL 2 RL conformance for Turtle, RDF/XML and the schema with synthetic assertions. The schema has zero imports. |
| Consistency and entailment | HermiT accepted schema and synthetic input with zero unsatisfiable named classes. It produced the passage inverse and the obligation superclass assertion. The isolated inconsistent and unsatisfiable-class inputs were each rejected with the corresponding diagnostic. |
| Protégé | The 5.6.9 wrapper opened the local RDF/XML file and completed loading its import closure. |
| SHACL | The positive fixture conformed. All 16 negative fixtures failed conformance at the expected focus node. |
| Partition adapter and query scope | Fourteen explicit rejections passed. The approved graph and default graph were empty even with private and quarantine canaries visible to an intentionally unrestricted test scan. |
| Research preservation | The accepted release's output hashes were verified before and after execution. The 73 mappings and associated passages, holds, issues, ISO attachments, proposed citations, audit topics and listing observation remain external traceability. |

## Competency outcomes

Expected and actual rows or booleans are recorded in `validation.json`. Queries use the named synthetic assertion graph except CQ-012, which tests the empty approved graph. All 16 actual results matched the fixture expectations.

| Query | Observed local result | Real-data limit |
| --- | --- | --- |
| CQ-001 | One reified citation to the exact synthetic passage and source version | The 91 citations and four proposed additions remain external. |
| CQ-002 | One candidate code and intended use | No real SKU classification. |
| CQ-003 | One unknown criterion with its missing-material reason | Actual applicability remains a private reviewed decision. |
| CQ-004 | Known condition and unresolved exception | Regulatory limits still require source review. |
| CQ-005 | One topic with citation and guidance evidence state | The 19 researched topics remain external, pending review. |
| CQ-006 | Three distinct legal-candidate, guidance and suggested evidence types | No evidence requirement or upload approved. |
| CQ-007 | One synthetic firm, facility, category and date | The Electromed observation remains in its separate evidence bundle. |
| CQ-008 | Five temporal dimensions, with effectiveness unknown | No operative legal effective date inferred. |
| CQ-009 | Reviewed synthetic locale label and English fallback for held wording | Actual translations require independent language review. |
| CQ-010 | Two record links to an unresolved synthetic issue | Eleven original questions and two overlap pairs stay external. |
| CQ-011 | Unknown evidence and unresolved exception, both with reasons | No gap, satisfaction or failure finding. |
| CQ-012 | `ASK false` in the approved graph | Publication and deployed authorization remain gated. |
| CQ-013 | Unresolved coverage with an explicit reason | No negative conclusion about Pakistan law. |
| CQ-014 | `ASK false` for approval/equivalence in the test graph | No real listing-status or QSR/QMSR determination. |
| CQ-015 | Two directed validation examples, including the scoped dependency | Ten original directed research links remain external. |
| CQ-016 | One synthetic edition, clause and source locator | Sixteen reference-only external attachments across 12 records remain unverified. |

## Prohibited-inference outcomes

The SPARQL probe returned zero violations on both asserted and HermiT output. The separate positive-control dataset triggered each of the ten checks. These are bounded fixture outcomes. The adapter and SHACL checks exercise additional denial paths independently.

| ID | Checked outcome |
| --- | --- |
| PI-001 | Approved view empty; injected approved-graph content detected. |
| PI-002 | Applicability-decision inference absent; injected decision detected. |
| PI-003 | Guidance/suggestion type did not also become a legal evidence type; injected dual type detected. |
| PI-004 | Listing did not become approved; injected listing approval detected. |
| PI-005 | Nontrivial identity and equivalence absent; injected identity detected. |
| PI-006 | Coverage issue remained unresolved; injected inapplicability detected. |
| PI-007 | Page and entry dates did not create effectiveness; injected effective date detected. |
| PI-008 | No reversed or transitive relationship assertion; injected reverse detected. |
| PI-009 | Listing, candidate class and draft record produced no approval; injected approval detected. |
| PI-010 | No tenant-bound applicability facts in shared assertions; injected private type detected. |

## Files and evidence

Repository implementation lives under [ontology](README.md). Its exact tracked deliverables are `build.py`, `validate.py`, `schema.ttl`, `schema.owl`, `shapes.ttl`, `shapes-domains.ttl`, `fixtures/synthetic.json`, `fixtures/synthetic.ttl`, `fixtures/negative.json`, `fixtures/expected-cq.json`, `queries/CQ-001.rq` through `queries/CQ-016.rq`, `queries/inferred.rq`, `queries/prohibited.rq`, `README.md` and this status file. The catalog, design index, contract, handoff and project status references were also updated.

The versioned external evidence package is `D:\fyp\exportready-ontology-sprint-2b-2b.1-gate`. `validation.json` records tool versions, counts, every expected and actual query result, adapter rejections and SHA-256 hashes. Each wrapper execution has a JSON record containing command, working directory, exit code, standard output and standard error. Early local validation attempts identified incorrect test expectations for the inconsistency canary and two SHACL focus nodes. The final gate uses controls that exercise the intended diagnostics. `package-manifest.json` adds the separate Protégé and Sprint 2A compatibility test receipts.

No application tests were rerun for this isolated ontology increment. The semantic gate provides technical evidence for PV-ONT-007 and PV-ONT-008. Production authorization, independent source and language review, protected standard rights, approval of real applicability, regulatory publication, PostgreSQL import and deployment require their existing separate evidence.
