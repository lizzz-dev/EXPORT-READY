# ExportReady frontend

Shared React/TypeScript application shell and a read-only Knowledge Explorer, implemented 2026-11-17. Screens cover Knowledge Library, Regulatory Sources, Source Details/sections/citations, Terms & concepts, and Connections. The layout, route registry, design tokens, UI components and locale provider are reusable by later authorized modules. No unrelated module, sign-in, factory workflow, RAG or regulatory assessment is implemented.

The project owner approved this scoped D1 setup during Sprint 02: Vite, React Router, plain CSS tokens, typed in-repository translation dictionaries and Playwright browser tests. See [D1](../docs/DECISION_LOG.md#d1). Runtime/package versions are pinned in the manifests/lockfile. The palette is muted dusk blue with warm off-white surfaces; no external fonts, image services, charts or promotional sample content are used.

## Run backend and frontend together

Requires the existing [backend setup](../backend/README.md), including ignored configuration files and the restricted database reader, Node 24/npm 11 and a running Docker Desktop. Preserve existing credentials and database volumes. For a fresh checkout, complete the backend's first-time setup first; do not overwrite local `.env` files. No database credentials belong in the frontend.

For an already configured checkout, start from the repository root in terminal 1:

```powershell
docker compose up -d --wait postgres
Set-Location backend
npm.cmd ci --ignore-scripts --no-fund --no-audit
npm.cmd run build
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd start
```

From the repository root in terminal 2:

```powershell
Set-Location frontend
npm.cmd ci --ignore-scripts --no-fund --no-audit
npm.cmd run dev
```

Open `http://127.0.0.1:5173/library`. Backend: `127.0.0.1:3001`; PostgreSQL: `127.0.0.1:55432`. Stop development servers with Ctrl+C. Ports are fixed and fail if occupied; do not change the host to a public interface. This is local development only, with no production serving/deployment recipe.

## API integration and safety

Browser requests use relative, same-origin GET paths. The fixed Vite development proxy forwards only the existing read endpoints to the unchanged Express API. It changes Host to the backend address; it does not remove Origin/Sec-Fetch-Site checks, enable CORS, trust factory selectors or add authentication. The frontend listener is fixed to `127.0.0.1`; the documented launcher rejects host flags and production mode. A local Host/Origin/cross-site guard and frontend-only filesystem allowlist protect development access. These controls are not authentication.

| Existing API | Use |
| --- | --- |
| `GET /api/v1/sources` | Library preview and paginated source list. |
| `GET /api/v1/sources/:id` | Source identity/latest captured version and metadata. |
| `GET /api/v1/sources/:id/sections` | Original section text, locations, version references and fingerprints. |
| `GET /api/v1/sources/:id/ontology` | Source-to-concept connections with original citations. |
| `GET /api/v1/concepts` | Versioned definitions and source-section references. |
| `GET /api/v1/relationships` | Typed connections with supporting references and review state. |
| `GET /health` | Development readiness/integration checks. |

Lists use the existing `limit`/`offset` contract. Search and review/type filters apply only to the returned page and are labelled accordingly; they are never sent as unsupported API parameters. Requests time out, cancel on navigation and omit credentials. Response guards reject unexpected shapes/modes, nonsynthetic records and unsafe citation schemes; errors show localized messages rather than backend bodies/stacks. React renders source text as text, without HTML injection. Demo `example.invalid` references are displayed without an external link.

Every record view has a demo/test label and the shared warning that these are not verified FDA guidance or approved requirements. Source text, identifiers, dates, version numbers and citation fingerprints remain original. There are no regulatory scores or fabricated records in runtime code. No Antigravity requirements were imported, and no write/upload/private-data endpoint or approval operation was added. Backend code, migrations and permissions are unchanged.

## Languages and extension points

- `src/app`: shared shell, navigation and routes; add later authorized routes here without rebuilding pages.
- `src/styles.css`: shared palette, type, spacing and component styles with logical properties for RTL.
- `src/i18n`: complete typed dictionaries for English (`en`), Pakistani Roman Urdu (`ur-Latn-PK`, LTR) and Urdu (`ur-PK`, RTL). A language switcher sets document language/direction; only the locale preference is stored in localStorage, with safe fallback when storage is unavailable or invalid.
- `src/shared`: reusable loading/error/empty states, buttons, page headers, pagination, original-text isolation and cancellable resource loading.
- `src/api` and `src/modules/knowledge`: typed read contracts and module-specific screens; no hardcoded fallback regulatory dataset.

Source content is not machine-translated. Urdu layout mirrors navigation and content while original English passages, IDs and citations use LTR isolation. UI translations were authored and visually checked during development; independent Pakistani language/domain-review sign-off remains pending. Multilingual RAG and translated official explanations remain future work.

## Checks performed

```powershell
npm.cmd run build
npm.cmd test
npm.cmd audit
```

`npm.cmd test` uses installed Google Chrome through Playwright. Chrome must be available; no browser binary was installed in this sprint. Tests can start the already-built backend and frontend when their local ports are free, or reuse running local servers. PostgreSQL, migrations, reader configuration and the default synthetic fixtures must be ready first. Test-only request interception is limited to loading/empty/error/unsafe-response cases; normal navigation and citation tests use the real Express/PostgreSQL path. Tests do not modify database records.

Final development verification on 2026-11-17: clean frontend `npm ci`, strict TypeScript/production asset build, 13 passing browser tests (zero failed/skipped), 14 unchanged backend tests passing, no-op migration reapply, and zero known frontend npm audit vulnerabilities. Browser cases cover all screens, three languages/preference persistence, original citations/text, filters, loading/empty/error/retry, unsafe content, keyboard navigation, deep links, desktop/tablet RTL, local-only requests and proxy/backend denials. Desktop English/Roman Urdu/Urdu and tablet Urdu screenshots were inspected. Test screenshots/traces and build artifacts are ignored by Git.

Vite emits two React Router `use client` module-directive warnings when bundling this client-only SPA; the build succeeds and browser checks pass. No SSR behavior is implemented or claimed. Playwright also reports a terminal color-environment warning; it does not affect test results.

Not completed: authentication/factory isolation (D2-D3), real-source regulatory/rights/publication review (D5), full search/indexing, independent accessibility/translation/security review, other browser engines/physical-device testing, hosting/deployment or AI features. The advisory boundaries, F18 deferral and historical-version principles remain unchanged. The owner reported supervisor approval of a separate external assistant (now EXT-AI-01) on 2026-11-22; its provider/design are pending and no AI integration or Terms/Privacy/FAQ/acceptance screens exist here. Planned laboratory evidence and F13/F14 commercial document workflows also have no implemented screens, uploads, sign-off or PDF generation. See [current status](../docs/PROJECT_STATUS.md). This UI does not complete E2, E4 or any full regulatory/security gate and establishes no official implementation percentage.

Technical references: [Vite server options](https://vite.dev/config/server-options), [React Router declarative routing](https://reactrouter.com/7.18.5/start/declarative/routing), [Playwright assertions](https://playwright.dev/docs/test-assertions). These describe tools, not ExportReady regulatory validity.
