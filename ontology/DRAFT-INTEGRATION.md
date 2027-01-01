# Sprint 3A offline draft integration (revision 3a.2)

This E1/D5 increment builds an offline, semantically enriched draft metadata projection on `feat/draft-knowledge-integration` from PR #11 merge `fc462c2`. It does not approve regulatory records, adopt held fields, promote proposals, migrate PostgreSQL, expose APIs, or train models.

The accepted revision `3a.2` bundle is `D:\fyp\exportready-ontology-sprint-3a-v2` (paired with byte-verified deterministic replay `D:\fyp\exportready-ontology-sprint-3a-v2-replay`). Prior external directories remain preserved untouched outside Git for audit continuity:
- `D:\fyp\exportready-ontology-sprint-3a-v1`: historical failed initial preflight workspace (`VersionedEntity` SHACL failure on `SourcePassage`).
- `D:\fyp\exportready-ontology-sprint-3a-v1-final` and `exportready-ontology-sprint-3a-v1-replay`: superseded `v1` metadata-only baseline.

Run from the repository using the installed D1 semantic wrappers (`D:/DevData/semantic-tooling`) and Python standard library:

```powershell
python -B ontology/test_draft_graph.py -v
python -B ontology/build.py --check
python -B ../exportready-ontology-sprint-2a/test_mapping.py -v
python -B ontology/draft_graph.py D:/fyp D:/fyp/exportready-ontology-sprint-3a-v2-replay
```

## Pinned input reconciliation and identity fixes

Before creating output, [draft_graph.py](draft_graph.py) pins and verifies `release-2a.2/validation.json` (`baa5cd90837706c9baac367be3077f6c0e450b45c72e175faf4c5ce20eb9276b`), `quality-gate-2a.2.json` (`cff4ae8b174f80017760b772b546aae89d2c8f6441a8d980f34096b66eaeed42`), `exportready-ontology-sprint-2b-2b.2-final/validation.json` (`bea02bdb1bcd22e507864d50eb944aede8eeabe58b6efb42f00461cebe7d930f`), and `package-manifest.json` (`f64ae6d316471271564e4f203bfe439f317ebc52fa9b966e1a41e5f4264fa216`), along with all 2A.2 inputs/outputs, `backend/migrations/001_kb_foundation.sql` (`41a08b8537988481d41067b6f4e44ac973c1a7deed98d23eb48de8405e9fb8d3`), and all `29` Sprint 2B LF-normalized repository files.

- **2A.2 vs. 2B.2 catalog hash reconciliation:** Sprint 2A `release-2a.2/validation.json` pinned commit `0431678`'s `docs/regulatory-ontology/catalog.json` (`d0261d3ba30eef55198e4685aed77a352e8fbcdf029f6f7d32f24632e518238b`, `45` datatype properties), which Sprint 2B commit `fc462c2` intentionally updated (`c3807ca2ff426cc301edf4ac550dd1a3f166f7237096d6d7af3703ee46a49814` LF) by adding `masterStableId` and `translatorId` (`47` datatype properties). Both LF-normalized and Windows CRLF working-tree hashes are recorded explicitly in `validation.json`.
- **Self-hash-free manifest:** Unlike Sprint 2B's `package-manifest.json` empty-file self-placeholder, `manifest.json` (`78` files) excludes `manifest.json` and `manifest.sha256` and is hashed externally in `manifest.sha256`.
- **Document-version capture IRI fix:** Removed the duplicated `:sprint-1d-draft-register-20261213-v1` suffix on `v1` `id:capture:...` IRIs, aligning `DocumentVersion` / `ImportAlertVersion` IRIs to `urn:exportready:ontology:version:source-version:<sourceId>:<release>` per [CONTRACT.md](../docs/regulatory-ontology/CONTRACT.md). Explicit `identityMigration` maps in `record-mapping.json` and `provenance.json` preserve full `v1` -> `v2` IRI traceability across all `31` sources.

## Output inventory and metadata scope

| Output | Scope |
| --- | --- |
| `quarantine.trig` | Single named graph (`urn:exportready:ontology:graph:quarantine`) with `4,360` asserted triples and `1,632` `d:*` annotations (`5,992` total). Approved and default graphs are empty. |
| `record-mapping.json` | All `73` records (`53` mapped / `20` reference-only), `91` passage links (`64` materialized / `27` sidecar), `10` directed edges, `identityMigration`, and exclusions. |
| `provenance.json` & `uncertainty.json` | `31` source versions, rights, URLs, publishers/authorities, `5`-dimension temporal metadata, `42` findings, `79` held boundaries (`adoptionAllowed: false`), `13` issues, and held-external proposal refs (`4` citations, `19` audit topics, Electromed). |
| `field-coverage.json` | Field-level accounting across materialized metadata, `REFERENCE_ONLY` exclusions (`20` records, `27` links, `13` sources, `10+1` findings, `10` holds), `79` held payloads, and contract omissions. |
| `local-semantic-check.ttl` & `reasoned-metadata.ttl` | Isolated schema + `4,360` asserted triples checked with OWL 2 RL, HermiT (`SubClass ClassAssertion PropertyAssertion`), and Jena SHACL. |
| `draft-shapes.ttl` & `negative-shacl/` | `shapes-domains.ttl` + extended `draft-shapes.ttl` plus `19` negative SHACL mutation fixtures and failure logs. |
| `sparql-results.json` & `canary-controls/` | `13` draft SPARQL checks, before/after reasoning checks (`54` `MATCHED` `passageInVersion` inverses vs. `54` `MISSING_INVERSE`), `prohibited.rq` pre/post checks (`[]`), and `4` non-vacuity canary controls (`true`). |
| `validation.json`, `QUALITY_GATE.md`, `manifest.json`, `manifest.sha256` | Verification receipt (`7/7` unit tests in `test_draft_graph.py`, `ontology/build.py --check`, `8/8` Sprint 2A compatibility tests in `test_mapping.py`), hash reconciliation, coverage summary, and byte-identical replay (`34` canonical data/report files identical across `78` verified manifest entries in `v2` / `v2-replay`). |

## Verification boundaries

- **Eligible materialized metadata (`53` mapped records, `18` sources):** `er:englishMasterLabel` (`53`), `SourcePassage.er:locator` (`54` passages / `64` links, zero `er:versionId`), `er:permittedUse` + `er:sourceUri` + `er:issuedBy` (`18` docs / `3` `RegulatoryAuthority` publishers/authorities without conflation), `90` `TemporalValue`s (`20` `KNOWN`, `52` `UNKNOWN`, `18` `NOT_APPLICABLE`, zero `REGULATORY_EFFECTIVENESS` dates), `31` `ResearchFinding` links, `13` `OpenIssue`s (`11` questions + `2` overlap pairs), `69` `HeldFieldBoundary` metadata wrappers (zero held prose), `16` `ISOReferenceAttachment`s -> `12` unique `ISOClausePointer`s (zero ISO standard text), `10` reified `RelationshipAssertion`s (`materializePredicate: false`, zero direct RDF relation predicates), and typed `ApplicabilityCriterion` (`53`), `Condition` (`59`), `Exception` (`53`), `LegalEvidenceExpectation` (`33`), `GuidanceEvidenceExpectation` (`12`), and `SuggestedEvidenceExpectation` (`53`) metadata wrappers.
- **Excluded / external content:** `20` `REFERENCE_ONLY` records (`ContextRecord`, `EngineeringRecommendation`) emit zero OWL record/provenance assertions; substantive draft prose (`statementText` `maxCount 0`, etc.), all `79` held payloads, `146` translation slots (`NO_TRANSLATION_IN_THIS_RELEASE`), `ReviewEvent` (`humanReviewer: null`), `contentDigest` (`PV-REG-008`), `4` proposed citations (`PV-S1D-001`..`004`), `19` audit topics (`PV-ONT-001`), Electromed observation (`PV-ONT-005`), and protected ISO text stay outside RDF assertions. Direct held-field overlaps (such as `held-field:QMS-001:legally_required_evidence` / `held-field:QMS-003:legally_required_evidence` on `RR_US_QMS_DOCUMENT`) remain visibly linked via `hasHeldBoundary` (`UNRESOLVED`) without releasing prose values.

Future PostgreSQL integration still requires source-rights, language and independent regulatory review, authorized importer and version/transaction rules, D2/D3 tenant and access review, and separate approval. See the [pending verification register](../docs/PENDING_VERIFICATION_REGISTER.md).
