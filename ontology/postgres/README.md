# Sprint 3B isolated PostgreSQL draft integration

The offline adapter binds the Sprint 3A 3a.2 release and its replay to the accepted Sprint 1D, 2A and 2B manifests. It projects allowlisted metadata and preserves the draft and reference-only dispositions. The integration database is a separate local PostgreSQL instance, using the retained development container's already installed image ID. Its container has networking disabled, no published ports and a separate volume. The existing application migrations, roles, API and synthetic-only reader are outside this migration path.

## Relational mapping

| Relation | Purpose |
| --- | --- |
| `draft_quarantine.release` | Immutable release identity, canonical UTF-8 payload digest, input manifest digest and predecessor. |
| `draft_quarantine.entity` | Release-scoped stable and version IDs. Explicit kinds distinguish records, sources, captures, passages, findings, held boundaries, issues, ISO references and relationship envelopes. Allowlisted JSONB attributes retain draft classifications, dispositions, epistemic states, temporal values and reference metadata. Content digests hash PostgreSQL's canonical JSONB text representation on this engine. |
| `draft_quarantine.link` | Foreign-keyed, role-typed references for source versions and passage containment, original citation link IDs, finding and held provenance, issues, reference-only ISO attachments and directed relationship endpoint roles. Direct regulatory predicates are excluded. |
| `draft_quarantine.migration` and `admission` | Forward migration checksums and exact administrator-admitted payload digests. |

All 73 IDs retain their original record version and the 53 mapped versus 20 reference-only distinction. The citation inventory stores 91 link identities across 72 distinct cited passages. The 31 source versions preserve temporal and rights metadata. ISO attachments retain edition, clause and source version. The original pinpoint locators remain in the pinned external mapping. Source excerpts, condition and evidence values, held values, proposed citations, firm observations and protected standards content stay external. Presence in this database confers no legal or publication status.

## Reproduction

Run from the repository with the existing Docker service, retained development container and Python standard library.

```powershell
python -B ontology/postgres/test_import_draft.py -v
python -B ontology/postgres/import_draft.py D:/fyp/exportready-ontology-sprint-3a-v2 validate
python -B ontology/postgres/import_draft.py D:/fyp/exportready-ontology-sprint-3a-v2 dry-run
python -B ontology/postgres/import_draft.py D:/fyp/exportready-ontology-sprint-3a-v2 isolated-gate
python -B ontology/postgres/import_draft.py D:/fyp/exportready-ontology-sprint-3a-v2 import
python -B ontology/postgres/test_database_v2.py
```

`validate` and `dry-run` verify pinned evidence and produce counts and digests without Docker access. `isolated-gate` provisions or verifies `exportready-pg-draft-3b-v2`, applies checksum-locked migrations, admits the exact metadata digest, imports, and checks replay and retained-database integrity. `import` uses the restricted role and requires prior admission. `test_database_v2.py` creates a separate no-network controls container for synthetic competition and failure tests. The CLI accepts neither an application database URL nor alternate write targets.

The no-network isolated validation container uses Unix socket peer authentication after local bootstrap. OS users `nobody` and `daemon` map to the importer and auditor respectively. The importer executes the admission-gated function, and the auditor reads release evidence. The roles lack sibling-database privileges. The retained application reader is absent from this container. Docker operators and PostgreSQL superusers remain privileged. Production identity, authorization, trusted release signing, independent regulatory/source-rights/language review, and a separately authorized integration decision remain prerequisites.

## Independent-review dispositions

| Finding | v2 disposition |
| --- | --- |
| Dual root under REPEATABLE READ | Added a unique partial root index alongside unique predecessors, a locked compare-and-set and explicit READ COMMITTED enforcement before writes. Separate sessions test root and successor competition, identical import replay and stale heads. REPEATABLE READ and SERIALIZABLE are rejected. |
| Direct SQL accepted malformed or prohibited payloads | The exposed function recomputes the admitted digest from exact UTF-8 bytes, rejects duplicate JSON keys and validates positive shape and value allowlists before insertion. Same-release FKs and semantic link completeness checks run in the same transaction. The former implementation function is inaccessible to the importer. |
| Windows checksums and atomic ledger | SQL is scoped to LF by `.gitattributes`. New ledger entries hash canonical LF bytes. Existing matching LF or CRLF checksums are accepted and retained. DDL and ledger insertion share a transaction. The three v1 migrations remain byte-verified. |
| Role boundary and append-only history | v2 adds mutation and truncation triggers to release, entity, link, admission and migration history, alongside privilege restrictions. Disposable controls exercise denials and deliberate transaction rollback. |
| English master labels | Deferred to rights-checked retrieval. Draft IDs and versions resolve to the exact pinned external 3A record. The database does not cache label text. |
| Source locators | Passage IDs, capture identities and citation link IDs are stored. Human-readable section/locator text remains in the pinned external source mapping. |
| Issuing-authority relationships | The authority category on each record is stored. A separate issuing-authority edge remains in the semantic artifact and is deferred to a reviewed runtime source projection. |
| Source URI metadata | The stable source and capture IDs, verification and use policy are stored. URI resolution remains in the pinned provenance sidecar pending controlled retrieval. |
| Historical and final evidence | v1 artifacts remain in their original directory. v2 stores actual draft data separately from synthetic negative tests, under `D:\fyp\exportready-sprint-3b-v2` evidence. |
