# Local Knowledge Base Foundation

Implemented slice as of 2026-11-15: a TypeScript/Express read API backed by PostgreSQL, versioned source/section/citation and ontology records, draft rules and append-only review events. Every stored fixture is SYNTHETIC; no FDA passage, Antigravity research group, ISO mapping or regulatory rule has been approved or imported. No authentication, tenant data, uploads, UI, assessment engine or RAG is implemented here.

As of 2026-11-17, a separate [React Knowledge Explorer](../frontend/README.md) uses this API through a loopback development proxy. Backend endpoints, permissions and security checks are unchanged; joint run instructions are in that frontend README. The existing 14 backend tests were rerun successfully for Sprint 02.

The owner approved the scoped D1 baseline in this coding task: TypeScript, installed Node 24/npm 11, Express, pg without an ORM, SQL migrations and Node's built-in test runner. See [Decision Log D1](../docs/DECISION_LOG.md#d1). The task explicitly permits a synthetic-only, loopback-only development service until authentication/authorization exists. D2/D3 and broader product decisions remain open; localhost is not authentication.

## Prerequisites and first setup

Tested on Windows PowerShell with Node 24.18.0, npm 11.16.0, Docker Desktop/Engine 29.6.2 and PostgreSQL 18.7. Backend package versions and the PostgreSQL image digest are pinned. Docker Desktop must be running; `docker desktop start` was used in this sprint. This is local development, not a production installation or deployment recipe.

From the repository root, run these commands once on a fresh checkout:

```powershell
node backend/scripts/configure-dev.mjs
docker compose up -d --wait postgres
Set-Location backend
npm.cmd ci --ignore-scripts --no-fund --no-audit
npm.cmd run build
npm.cmd run db:migrate
npm.cmd run db:reader
npm.cmd run db:seed
npm.cmd test
npm.cmd start
```

Configuration generation refuses to overwrite either existing file. On this already configured checkout, skip that first command. Root `.env` contains maintenance credentials; `backend/.env` contains only the reader connection and port. Both are ignored by Git. The API command loads only the latter file. Generated random secrets are never printed. Restrict local filesystem access; Unix file-mode hints are not a Windows ACL guarantee. Never paste either file into an issue or commit it. `.env.example` documents placeholders, not usable credentials.

The database port is fixed to `127.0.0.1:55432`; the API defaults to `127.0.0.1:3001`. Preserve an existing database volume and its matching credentials. An authentication failure is not permission to delete volumes or reset data. If these ports are occupied, resolve that configuration explicitly; do not expose `0.0.0.0` as a workaround.

## Running and reading records

For later sessions, start Docker/PostgreSQL if needed, then run `npm.cmd start` inside `backend` after building changes. Stop the API with Ctrl+C. `docker compose stop postgres` from the repository root stops this task's database without deleting its volume. Do not stop unrelated Docker workloads.

From a second PowerShell terminal:

```powershell
Invoke-RestMethod http://127.0.0.1:3001/health
Invoke-RestMethod 'http://127.0.0.1:3001/api/v1/sources?limit=20&offset=0'
Invoke-RestMethod http://127.0.0.1:3001/api/v1/concepts
Invoke-RestMethod http://127.0.0.1:3001/api/v1/relationships
Invoke-RestMethod http://127.0.0.1:3001/api/v1/sources/10000000-0000-4000-8000-000000000001/sections
Invoke-RestMethod http://127.0.0.1:3001/api/v1/sources/10000000-0000-4000-8000-000000000001/ontology
```

| GET operation | Contract |
| --- | --- |
| `/health` | Database readiness and explicit SYNTHETIC_ONLY/authentication-not-implemented status; no version/credential dump. |
| `/api/v1/sources` | Stable source identities with their latest captured version. |
| `/api/v1/sources/:id` | One source identity/latest version; UUID required. |
| `/api/v1/sources/:id/sections` | Exact captured-version sections, original locators/text hashes and citations; may include several source versions. |
| `/api/v1/sources/:id/ontology` | Source version → section → typed relationship → fixed subject/object concept versions; returns original citation and review state. No applicability inference. |
| `/api/v1/concepts` | Concept identities and immutable definition versions with section provenance. |
| `/api/v1/relationships` | Versioned typed assertions, predicate/endpoint versions and exact original source references. |

List/traversal operations accept only `limit` (1-50, default 20) and `offset` (0-10000, default 0). Unknown/repeated parameters, malformed UUIDs and factory selectors return 400. Missing records/routes return 404; non-GET methods return 405. Over-capacity requests return 429; database failures return a generic 503 with a request ID, without SQL/stack/configuration details. All successful responses identify `SYNTHETIC_ONLY`; originals and machine identifiers are not translated. A multilingual UI remains future work.

## Data, migrations and safety boundaries

- Twelve `kb` tables store sources/versions/sections, concepts/versions, predicate versions, relationships/versions, draft rules/versions, rule-source links and review events. Exact version references use restrictive foreign keys. Composite foreign keys enforce predicate domain/range and predecessor identity/sequence. Snapshot/section hashes are checked by PostgreSQL.
- `001_kb_foundation.sql` is applied transactionally with a database advisory lock and checksum ledger in `kb_meta`. Reapplying is a no-op; changing an applied migration or removing its record from the migration set fails. New changes require a successor migration rather than editing an applied file.
- All KB rows reject UPDATE/DELETE/TRUNCATE. Corrections insert successor versions; review events append. No published versions exist: constraints forbid source verification, rule approval/publication and execution. Future authorized publication requires a new migration and the full D5 human-review/rights/hash/atomic-dependency gates. This is not a completed review workflow or assessment-history implementation.
- Temporary synthetic-only constraints reject real source identities/URLs and nonsynthetic records. Their deliberate future replacement requires separately reviewed ingestion/rights/publication controls; real research must not be disguised as a fixture. Source freshness/rights remain unverified in the fixtures.
- `db:reader` configures a dedicated login that has SELECT only, no schema CREATE, no privileged attributes or role memberships. API startup checks those privileges; owner credentials fail startup checks. Read-only session settings add a second layer. Maintenance credentials remain outside the API environment file. Database owners/host administrators can still bypass database protections; this is not an operational security certification.
- The HTTP listener is fixed to loopback. Host/Origin/cross-site checks mitigate browser rebinding, proxies confer no authority, and there are no CORS allowances, mutation endpoints, private factory records or upload paths. Parameterized queries, bounded pagination, connection/query timeouts, 16 active requests and 64 server connections bound local work. There is no remote acquisition, parser, external AI call or tenant authorization claim.

On migration failure the transaction rolls back. Diagnose safely, preserve versions/credentials and repair with a reviewed forward migration; no destructive down/reset command is supplied. Integration tests exercise transactional DDL failure and preserved references, not full backup restoration. D4 backup/key recovery, operational incident handling, independent review and all private/public release gates remain outstanding.

## Verification and limits

Executed successfully on 2026-11-15:

- Clean `npm.cmd ci --ignore-scripts --no-fund --no-audit` and strict TypeScript build.
- PostgreSQL migration (1 applied), repeat migration (0 applied), restricted reader setup and repeat synthetic seed.
- `npm.cmd test`: 14 tests passed, zero failed/skipped. Tests create and drop only a freshly generated `exportready_kb_test_<random>` database; they never reset the development database. Maintenance configuration is required, and `db:reader` must have run first.
- Normal reads/traversal/citations, invalid inputs/injection strings, unknown factory selectors, domain/range/FK/hash/duplicate constraints, immutable history, source successors, blocked real/verified/approved/published/executable records, reader write denial, migration checksum/rollback, request caps, local HTTP boundary and redacted outage behavior.
- `npm.cmd audit` and `npm.cmd audit --omit=dev`: zero known vulnerabilities reported at inspection time. Audit is not proof of absence of vulnerabilities or an independent security review.

The first Host-header test used fetch and did not send the intended forged header. It was corrected to raw HTTP; the final suite verifies the actual attack header. Tests use the real PostgreSQL database and real HTTP requests; the outage and concurrency cases deliberately isolate the relevant failure/control.

Test identifiers reference subsets of the existing VFY/SEC/ABUSE acceptance scenarios. They do not complete their full parent requirements or any security feature gate. No cross-tenant authentication, human regulatory/rights review, multilingual UI, backup/restore drill, secret-scanner run, container vulnerability scan, independent security review or production test has been performed. No official implementation percentage is claimed.

Next: resolve D2/D3 and the remaining first-profile/tooling contracts, then implement/test authenticated knowledge access before any nonlocal/private/admin-write capability. Continue D5 source/rights/applicability review independently. D6/D7 retrieval/local models, real regulatory publication, the read UI, assessment engine and RAG remain separate future increments.

Implementation references: [pg parameterized queries](https://node-postgres.com/features/queries), [pg transactions](https://node-postgres.com/features/transactions), [PostgreSQL constraints](https://www.postgresql.org/docs/18/ddl-constraints.html), [Express security guidance](https://expressjs.com/en/advanced/best-practice-security/). These technical references do not establish regulatory validity or security certification.
