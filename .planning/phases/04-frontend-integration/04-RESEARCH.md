# Phase 4: Frontend Skeleton and API Integration — Research

**Researched:** 2026-11-24  
**Domain:** React + Deno frontend integration with Spring Boot REST API  
**Confidence:** MEDIUM

## Summary

Phase 4 should establish independently runnable public and owner-CMS frontend areas, consuming only the versioned OpenAPI contract. Public pages make anonymous reads and explicitly represent loading, empty, not-found, and recoverable error states. The CMS uses the v1 app-managed owner session cookie, fetches a CSRF token before login and every unsafe write as needed, and never stores credentials or session tokens in browser storage. Google OIDC, JWT, assistant/editor accounts, and provider-specific hosting remain outside this phase. [CITED: https://react.dev/learn/build-a-react-app-from-scratch] [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html]

Use router-level data loading/prefetch where selected, with a shared API boundary that parses safe Problem Details responses and maps the contract pagination envelope. OpenAPI is the source for operation/schema semantics; code generation tooling and router/data-cache packages are not selected here. [CITED: https://spec.openapis.org/oas/v3.1.1.html] [CITED: https://react.dev/learn/build-a-react-app-from-scratch]

**Primary recommendation:** build contract-driven frontend boundaries and local browser flows against the already-planned Spring/PostgreSQL Compose stack; settle renderer/SEO strategy, route ownership, generated-vs-maintained API types, and local origin values in named Phase 4 planning gates before implementation.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Public route layout, navigation, accessible controls | Browser / Client | — | React owns presentation and interaction. |
| Public published portfolio data | API / Backend | Browser / Client | Backend filters publication state; client renders API DTOs only. |
| Page loading, errors, empty states and pagination | Browser / Client | API / Backend | Client controls route transitions; API contract supplies page envelope and safe errors. |
| Owner login/session and CMS route gating | API / Backend | Browser / Client | Spring Security authenticates/authorizes; UI provides session-aware navigation, not security enforcement. |
| CSRF token acquisition and request header | Browser / Client | API / Backend | Browser obtains token and submits it; Spring Security validates it. |
| CORS and credential acceptance | API / Backend | Browser / Client | Spring controls exact allowed origin/credentials; browser opts into cookie credentials. |
| PostgreSQL content and startup readiness | Database / Storage | API / Backend | Compose coordinates service dependency; API owns persistence and readiness behavior. |
| Local integrated workflow | API / Backend | Browser / Client; Database / Storage | React/Deno dev server and `infra/compose.yaml` API/DB run as separate processes/services. |

## User Constraints

- Keep Spring Boot in `backend/` and React/Deno in `frontend/`.
- Use the shared `contracts/openapi.yaml`; document compatibility implications for any contract change.
- No v1 Google OIDC/JWT or multi-user role management; owner auth is app-managed email/password with server-side session cookie.
- PostgreSQL is the CMS database; local app/database workflow uses Docker Compose; production hosting is deferred until local validation succeeds.
- Public contact details are Markdown/YAML sourced; no contact submission endpoint in v1.
- Frontend must not expose drafts, secrets, or owner-only data to public routes.
- Public and admin request flows and security model must be agreed before endpoint implementation; this phase consumes the existing backend design.
- Do not choose paid services or deployment provider in this phase.

## Phase Requirements

| ID | Description | Research Support |
|---|---|---|
| PORT-06 | Pages work on mobile/desktop, keyboard navigation, semantic accessible markup | Route/layout and keyboard/accessibility acceptance checks; phase plan must define responsive/device and a11y verification scope. |
| PORT-07 | Public metadata and crawlable URLs | SSR/SSG versus client-only render is an unresolved SEO architecture gate; route slugs and metadata must remain stable. |
| PORT-08 | Independent frontend/backend with explicit API contract | Shared OpenAPI and typed API boundary; no dependence on JPA/entity models. |
| PORT-09 | Documented local development commands and Docker where appropriate | Deno dev server plus `docker compose -f infra/compose.yaml` API/DB workflow. |
| CMS-01 | Owner-only private CMS; no public registration | Cookie session client, protected UI routes, backend remains actual access control. |
| CMS-02 | Create/edit/publish/unpublish/archive content | Admin screens map to contract's content CRUD/publish routes and CSRF-protected writes. |
| CMS-04 | Public API only exposes published content | Public route components call only `/api/v1/public/**`; draft slug 404 and public visibility verified end-to-end. |

## Standard Stack

### Core

| Component | Version guidance | Purpose | Why standard |
|---|---|---|---|
| React | Recheck current stable version when creating frontend package configuration; no version is pinned by this research. | Component UI and interaction | User-selected frontend framework; official guidance expects teams to select routing/data solutions for a from-scratch app. [CITED: https://react.dev/learn/build-a-react-app-from-scratch] |
| Deno | Recheck current stable version at implementation; avoid asserting one based on research. | Frontend runtime, tasks, permissions and local dev tooling | User-selected runtime; use least required permissions for local tools. [CITED: https://docs.deno.com/runtime/reference/permissions/] |
| `contracts/openapi.yaml` | Existing document declares `openapi: 3.1.0`; see exact values below. | Shared API boundary | OpenAPI is language-agnostic and supports tooling, docs and client generation. [CITED: https://spec.openapis.org/oas/v3.1.1.html] |
| Native Fetch | Runtime-provided web API | HTTP requests | Sufficient to implement small shared contract client without coupling UI to HTTP details. Cookie behavior must be tested in browser. [ASSUMED] |

## Package Legitimacy Audit

> **HUMAN VERIFICATION RECORD (Phase 04 Plan 01 Task 1 Checkpoint):**
> On 2026-11-28, the operator explicitly approved the frontend SSR framework dependency set:
> - `react@^19.0.0` & `react-dom@^19.0.0` (Core UI runtime)
> - `react-router@^7.2.0`, `@react-router/dev@^7.2.0`, `@react-router/serve@^7.2.0` (Routing & SSR Engine)
> - `vite@^6.2.0` (Toolchain & Bundler)
> - `isbot@^5.1.23` (Crawler detection for SEO streaming)
> - Runtime: Deno 2 (`deno 2.9.7`) with `"nodeModulesDir": "auto"` and `"jsxImportSourceTypes": "@types/react"`.
>
> The tracer implementation confirmed that `deno task check`, `deno task test`, and `deno task build` execute cleanly and serve valid server-rendered HTML at `GET /`.
>
> **HUMAN VERIFICATION RECORD (Phase 04 Plan 02 Task 1 Checkpoint):**
> On 2026-11-28, the operator explicitly approved the OpenAPI type generation strategy:
> - Package: `openapi-typescript@^7.13.0` (pinned to 7.13.0)
> - Registry/Source: npm / `github.com/openapi-ts/openapi-typescript`
> - Execution: `deno run --allow-read --allow-write --allow-env --allow-sys npm:openapi-typescript@^7.13.0 contracts/openapi.yaml -o frontend/app/api/openapi.d.ts`
> - Verdict: APPROVED for type-only artifact generation (`openapi.d.ts`).
> - Scope boundary: Pure type generation only; no generated runtime fetch client is added. All HTTP operations remain native Web Fetch boundaries with strict public/owner credential separation and RFC 7807 Problem Details parsing.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---|---|---|---|---|---|---|
| `react-router` | npm | Unknown (npm view unavailable) | Unknown | `github.com/remix-run/react-router` (official npm metadata) | SUS (seam: unknown-age/downloads/repo) | Conditional accept for routing and optional SSR/pre-render; `checkpoint:human-verify` before install. Deno official docs support npm packages generally, but validate selected React Router mode under Deno before locking. |
| `react-markdown` | npm | Active (v10.1.0 released 2025/2026) | Millions weekly | `github.com/remarkjs/react-markdown` | APPROVED | Approved for authored Markdown rendering. Deno 2 compatible. Safe-by-default behavior confirmed: raw HTML disabled, javascript: links sanitized, renders to React elements without dangerouslySetInnerHTML. Verified 2026-11-29. |
| `rehype-sanitize` | npm | Unknown | Unknown | `github.com/rehypejs/rehype-sanitize` (official project) | SUS (seam: unknown-age/downloads/repo) | Conditional accept when untrusted/plugin-generated HTML is enabled; `checkpoint:human-verify` before install. Project recommends sanitizing unless authors/plugins are fully trusted. |
| `@redocly/cli` | npm | Unknown | Unknown | Official project docs; repository signal unavailable in seam | SUS (seam: unknown-age/downloads/repo) | Conditional accept as OpenAPI lint/validation tool; `checkpoint:human-verify` before install. Official docs also provide standalone binary and Docker distribution, which avoid adding it to frontend runtime dependencies. |
| `openapi-typescript` | npm | Unknown | Unknown | Official docs at `openapi-ts.dev`; repository signal unavailable in seam | SUS (seam: unknown-age/downloads/repo) | Conditional accept for generated TS types only after a contract fixture passes; `checkpoint:human-verify` before install. It generates types, not a complete request client. |
| `@playwright/test` | npm | Official package metadata last-published at checked date shows 1.65.1, published 9 days prior (npm official page); no age duration calculated | Downloads unavailable | Official Playwright docs (source repository not confirmed here) | SUS (seam unknown signals) | Defer for initial scaffold. Use existing browser/manual integration until a Node-based test runner is approved; then add `checkpoint:human-verify` and verify its independent Node requirements. Playwright official installation lists Node.js 22/24/26, so Deno is not a substitute for its documented runtime. |
| `@react-router/dev` | npm | Unknown (npm view unavailable) | Unknown | `github.com/remix-run/react-router` (official project/API docs) | SUS (seam: unknown-age/downloads/repo) | Conditional accept as React Router Framework Mode's dev/build/Vite integration; `checkpoint:human-verify` before install. Official docs identify it as dev tooling and say it should be a development dependency. |
| `vite` | npm | Unknown (npm view unavailable) | Unknown | `github.com/vitejs/vite` (official project) | SUS (seam: unknown-age/downloads/repo) | Conditional accept as React Router's build/dev tool; `checkpoint:human-verify` before install. Deno docs show Deno can run Vite tasks and manage npm dependencies, while SSR/runtime compatibility must still be demonstrated by the plan's direct HTML test. |
| `@vitejs/plugin-react` | npm | Unknown (npm view unavailable) | Unknown | `github.com/vitejs/vite-plugin-react` (official Vite plugin docs) | SUS (seam: unknown-age/downloads/repo) | Conditional accept for Vite React Fast Refresh integration if required by the chosen framework path; `checkpoint:human-verify` before install. React Router may configure much of the framework integration itself; avoid duplicating plugins if framework docs or scaffold show it is unnecessary. |
| `@deno/vite-plugin` | npm | Unknown (npm view unavailable) | Unknown | `github.com/denoland/deno-vite-plugin` | SUS (seam: unknown-age/downloads/repo) | Conditional accept only if Deno import resolution in Vite config requires it; `checkpoint:human-verify` before install. Deno's official React tutorial recommends it for Deno + React + Vite, but the plugin is an additional build dependency and has documented limits around resolution inside `vite.config.ts`; prove it is needed for React Router Framework Mode before adding. |

**Packages removed due to SLOP verdict:** none.  
**Packages flagged as suspicious [SUS]:** all candidates above; each install requires its own `checkpoint:human-verify` per GSD package gate. Phase 4 plan 04-01 currently names `react-router`, `@react-router/dev`, `vite`, and an as-yet-selected React Vite integration. The supported candidate set for that integration is `@vitejs/plugin-react`, with `@deno/vite-plugin` conditional on demonstrated need; if the checkpoint rejects a candidate or the framework config does not require it, record that result and take the plan's explicit Deno `serve` + `react-dom/server` route-table fallback.

### Minimum-dependency recommendations

| Need | Native/no-dependency option | Recommended decision | Package decision |
|---|---|---|---|
| Route and crawlable page rendering | Native React does not supply URL routing or SSR/pre-render framework behavior. React docs say a from-scratch build needs a routing/rendering strategy; React Router has official prerender modes. | Plan 04-01 selects SSR and dynamic slugs, so prefer React Router Framework Mode + Vite and its official Vite plugin stack only if human review approves packages and the documented Deno Web Streams SSR entry works in a direct-route test. If not, use plan's Deno `serve` + `react-dom/server` route-table fallback. | Conditional accept `react-router`, `@react-router/dev`, `vite`, and required React Vite integration, gated by 04-01 Task 1 human review. Deno Vite plugin is conditional only if needed for Deno resolution; do not add it by default without a failing-resolution reproduction. [CITED: https://react.dev/learn/build-a-react-app-from-scratch] [CITED: https://reactrouter.com/how-to/pre-rendering] [CITED: https://reactrouter.com/start/modes] [CITED: https://docs.deno.com/examples/react_tutorial/] |
| Safe Markdown rendering | Render plain escaped text only (no Markdown formatting) with native React; do not use `dangerouslySetInnerHTML`. | Since writing pages need Markdown, use `react-markdown` with no unsafe URL transform/custom raw-HTML plugin. Add `rehype-sanitize` after any plugin that can create HTML; do not enable raw HTML for v1. | Conditional accept both packages, gated by `P4-MARKDOWN-RENDERING` and package verification. [CITED: https://github.com/remarkjs/react-markdown] [CITED: https://github.com/rehypejs/rehype-sanitize] |
| OpenAPI contract validation/types | Manual review and hand-maintained types avoid extra packages but do not reliably detect invalid YAML/spec drift. | Use Redocly CLI lint in CI (standalone/Docker option can avoid runtime deps) and `openapi-typescript` output as a type-only artifact; add a compile/type test proving frontend requests use generated operation/schema types. | Conditional accept `@redocly/cli` and `openapi-typescript`; gate `P4-OPENAPI-CLIENT` and human verification. No full generated fetch client required for v1. [CITED: https://redocly.com/docs/cli/commands/lint] [CITED: https://openapi-ts.dev/introduction] |
| Browser cookie/CSRF/CORS integration | Browser manual check via devtools or the available computer-use/browser environment requires no repo package but is not repeatable CI evidence. | Make the browser flow a required local acceptance gate; decide CI automation separately. If CI automation is selected, Playwright is a candidate but adds a documented Node runtime and browser binaries independent of Deno. | Defer `@playwright/test` until `P4-BROWSER-E2E` specifies runtime, supported browser, setup, and teardown; then human-verify package before install. [CITED: https://playwright.dev/docs/intro] |

**Version verification:** Registry version checks could not complete (network request remained pending); pin no versions from this research. Before install, repeat `npm view <package> version`, inspect `scripts.postinstall`, and complete package-legitimacy human verification. Official React Router docs are versioned/current and Playwright docs specify current supported Node lines; those documentation claims do not replace registry verification.

### Supporting

| Component | Version guidance | Purpose | When to use |
|---|---|---|---|
| React router/data solution | **Gate `P4-ROUTING-SEO`** | URL routing, nested public/admin layout, loaders, stable slugs | Select and pin during Phase 4 plan after deciding SPA vs SEO rendering requirement. React currently lists React Router and TanStack Router as starting options. [CITED: https://react.dev/learn/build-a-react-app-from-scratch] |
| API type/client generation | **Gate `P4-OPENAPI-CLIENT`** | Keep frontend calls and DTOs aligned to contract | Decide generator/version after validating OpenAPI compatibility; until then isolate manual types in one API module and add contract validation. [CITED: https://spec.openapis.org/oas/v3.1.1.html] |
| Query/data cache library | **Gate `P4-DATA-LOADING`** | Cache, dedupe, revalidate, prefetch public/admin data | Select only if router/native fetch needs are insufficient; React docs list TanStack Query, SWR and RTK Query for REST API fetching. [CITED: https://react.dev/learn/build-a-react-app-from-scratch] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|---|---|---|
| Client-rendered SPA | SSR/SSG React route framework | Better crawlable HTML/metadata potential, but adds runtime/build/deployment coupling. **Gate `P4-ROUTING-SEO`** must decide from PORT-07 before implementation. |
| Generated API client | Hand-maintained interfaces behind one API module | Generated types reduce drift but require generator tooling/CI compatibility; manual types are simpler but can diverge. **Gate `P4-OPENAPI-CLIENT`.** |
| Distinct public/CMS bundles | Single app with separate public/admin route layouts | Single runtime and shared API primitives; split routes/bundles when needed. **Gate `P4-APP-BOUNDARIES`.** |

## Architecture Patterns

### System Architecture Diagram

```mermaid
flowchart LR
  Visitor[Visitor browser] -->|anonymous GET| PublicUI[React public routes]
  Owner[Owner browser] -->|session cookie + CSRF| AdminUI[React CMS routes]
  PublicUI -->|no credentials| Client[Shared API client]
  AdminUI -->|include credentials; CSRF on writes| Client
  Client -->|OpenAPI paths and DTOs| API[Spring Boot API]
  API --> Security[Spring Security filter chain]
  Security -->|public published reads / authorized owner calls| Services[Application services]
  Services --> DB[(PostgreSQL)]
  Services --> Contact[Markdown/YAML contact source]
  Compose[infra/compose.yaml] --> API
  Compose --> DB
  Deno[Deno frontend dev task] --> PublicUI
  Deno --> AdminUI
```

### Recommended Project Structure

```text
frontend/
├── deno.json                 # tasks and scoped import/configuration
├── src/
│   ├── app/                   # route registration, application shell
│   ├── features/public/       # public pages and route data presentation
│   ├── features/admin/        # login, session-aware CMS pages/forms
│   ├── api/                   # base URL, fetch wrapper, contract DTO/client boundary
│   ├── components/            # shared accessible presentation primitives
│   └── styles/
└── tests/                     # API client and route state tests
```

This is a planning shape, not an in-repo verified path. Keep generated artifacts separate from handwritten UI files if the client-generation gate selects generation.

### Pattern 1: Public route data states

**What:** Route loader obtains required public resources before rendering the route; presentation handles `loading`, `success with items`, `success empty`, `not found`, and retryable/terminal error separately. Pagination is driven by the returned `page` metadata, not guessed from item count. Avoid serial waterfalls from fetching each child component independently. [CITED: https://react.dev/learn/build-a-react-app-from-scratch]

**When to use:** Home/profile, project and journey indexes, article listing/detail, and general pages.

**Example (Fetch boundary skeleton; route and UI state wiring is framework-specific):**

```typescript
type PageMetadata = { page: number; size: number; totalElements: number; totalPages: number };
type Page<T> = { items: T[]; page: PageMetadata };

async function getPublic<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal, credentials: "omit" });
  if (!response.ok) throw await toSafeApiError(response);
  return await response.json() as T;
}
```

`API_BASE_URL`, route types, and the exact Problem Details parser are implementation choices. Cross-check page envelope against source contract before encoding these sample properties.

### Pattern 2: Owner session and CSRF flow

**What:** Admin login route fetches CSRF metadata, posts form-encoded credentials with cookies enabled, then checks session; on refresh it rechecks session before rendering protected routes. Unsafe admin operations include session credentials and the exact CSRF header name/token returned by API. A `401` returns the UI to sign-in; a `403` is presented as authorization/CSRF failure without retrying a write automatically. Do not persist passwords, CSRF token or session identifiers in localStorage/sessionStorage. [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html] [CITED: https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html]

```typescript
async function ownerRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { ...init.headers, ...(init.method && init.method !== "GET" ? await csrfHeaders() : {}) },
  });
  if (!response.ok) throw await toSafeApiError(response);
  return response.status === 204 ? undefined as T : await response.json() as T;
}
```

Code is illustrative, not a commitment to custom client code; planner must ensure CSRF header precedence, content type, token refresh/retry policy, and logout semantics are defined.

### Pattern 3: Compose-backed integration

**What:** Start PostgreSQL and Spring service from `infra/compose.yaml`; use Compose health-gated `depends_on` for the backend database dependency. Run Deno's frontend dev task independently or add it to a documented integrated command only if containerization improves local workflow. Use the same configured API base URL and exact frontend origin across browser tests and backend CORS configuration. [CITED: https://docs.docker.com/compose/how-tos/startup-order/]

**When to use:** Every local end-to-end integration check and contributor onboarding.

### Exact contract values read this session

From `contracts/openapi.yaml` lines 1–6: `openapi: 3.1.0`, `title: Personal Portfolio API`, `version: 1.0.0`, server `http://localhost:8080`. Lines 24–32 specify `GET /api/v1/public/articles` with `page`, `size`, and `category`; lines 132–154 specify the pagination parameters `page` minimum 0/default 0 and `size` minimum 1/maximum 100/default 20. Lines 54–71 specify `GET /api/v1/auth/csrf` returning `headerName` and `token`; lines 72–95 specify form URL-encoded login and HTTP 204 success. Lines 96–117 define `GET /api/v1/auth/session` with sessionCookie security. Lines 118–132 specify logout `POST` returning 204 and possible 401/403. Lines 133 onward define CMS content types including `articles`, `projects`, `experience`, `pages`, `profile`. Use those exact routes and response definitions as planning inputs; any changes need contract and compatibility review.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Authentication, authorization, session lifecycle | Frontend access-control as security; browser token/JWT scheme | Spring Security session/filter chain; frontend guards are UX only | A browser route can be bypassed; the API must enforce access. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html] |
| CSRF | Custom cookie protocol or disable CSRF for convenience | Spring Security CSRF support and contract-described token endpoint | Unsafe cookie-authenticated requests require a server-validated token. [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html] |
| API semantics/types scattered across UI | Copy DTOs in page components or infer entity shape | OpenAPI contract and one boundary/client module | OAS exists to describe a language-independent HTTP interface and support consumer tooling. [CITED: https://spec.openapis.org/oas/v3.1.1.html] |
| Credentialed CORS | Wildcard origin with credentials or client-only workaround | Exact allowed frontend origins in Spring CORS config, processed before security | Preflight has no session cookie and must be handled before authentication. [CITED: https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html] |

## Common Pitfalls

1. **OpenAPI security scheme incorrectly treated as CSRF coverage.** Cookie security scheme documents authentication only; define CSRF header/token semantics for each unsafe operation and ensure the UI and backend agree. Contract presently gives logout `POST` a CSRF response description, while CMS POST/PUT/DELETE describe CSRF in `403`; verify consistency in gate `P4-CONTRACT-SECURITY`.
2. **Login CSRF token/cookie lifecycle mismatch.** Spring Security may defer token loading and change token after authentication/logout; fetch/refresh tokens at deliberate points and verify the exact backend endpoint behavior against framework config. [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html]
3. **CORS errors hidden as generic network errors.** Credentialed CORS requires exact origin and credential allowance; preflight must reach CORS handling before security. Verify local `Origin`, `Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials`, allowed methods/headers, and OPTIONS behavior. [CITED: https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html]
4. **Draft leakage through frontend route or cache.** Public UI must use only public routes and must not persist admin response data in a shared public cache. Public backend query remains the true protection boundary.
5. **Bad empty/pagination assumptions.** Empty results are successful pages; use contract `page` data and maintain query parameters/bookmarkable filters. Handle out-of-range page and size errors per API behavior; current contract does not define all invalid-parameter responses.
6. **SSR/SEO decision postponed until too late.** Public portfolio needs crawlable URLs and metadata; decide rendering approach before selecting the router and deployment shape. React warns that client-only SPA tooling alone does not supply SSR/SSG/RSC. [CITED: https://react.dev/learn/build-a-react-app-from-scratch]
7. **Assuming Compose network names are browser-reachable.** Browser fetch runs on host, so local API URL must be host-accessible; container-to-container service DNS is not a browser URL. [ASSUMED]
8. **Broad Deno permissions.** Avoid `-A` in normal dev/run tasks; grant only the project paths, API/dev server network addresses, and environment variables actually used. [CITED: https://docs.deno.com/runtime/reference/permissions/]

## State of the Art

| Older approach | Current approach | Impact |
|---|---|---|
| Fetch in each view component and coordinate spinners manually | Route-level loaders/prefetch or a query/cache layer with explicit load/error/cache state | Reduces waterfalls and centralizes data lifecycle. [CITED: https://react.dev/learn/build-a-react-app-from-scratch] |
| Treat single-page React scaffolding as complete SEO solution | Deliberately choose SPA versus SSR/SSG/RSC per route needs | PORT-07 makes render strategy an early decision gate. [CITED: https://react.dev/learn/build-a-react-app-from-scratch] |
| Broad runtime permissions by default | Explicit/scoped Deno permissions | Keep local tooling's access limited. [CITED: https://docs.deno.com/runtime/reference/permissions/]

## Planning Gates (must be closed before dependent implementation)

| Gate | Decide / verify | Required outcome |
|---|---|---|
| `P4-ROUTING-SEO` | Select a supported React Router mode: prefer static prerender for stable routes; test dynamic article slug behavior with backend data and decide whether SSR is required. | Record routing/render mode, initial public route list, title/description generation, article slug source, Deno compatibility proof, and deployable output shape. Gate passes only when representative `/`, `/about`, article index, and one article slug render crawlable title/description and direct URL load works. |
| `P4-OPENAPI-CLIENT` | Use Redocly CLI lint + `openapi-typescript` type generation after package verification; avoid generating a runtime client initially. | Gate passes when `contracts/openapi.yaml` lints, generated type output is deterministic, a typed public/admin fetch wrapper compiles against it, and CI detects a deliberate spec/type drift fixture. Fix contract incompatibilities before client code. |
| `P4-CONTRACT-SECURITY` | Align CSRF header/token semantics for login, logout, and every unsafe CMS method; coordinate with Phase 3 backend security behavior. | Gate passes when contract documents request header/token for every unsafe operation and a browser test demonstrates missing/bad token is rejected, valid token works, login rotates/establishes the session, and logout invalidates it. |
| `P4-CORS-ORIGINS` | Confirm actual local origin (host/port) and cookie SameSite policy; no wildcard credentialed CORS. | Gate passes when allowed origin and credentials headers match exact local origin, preflight succeeds before auth, hostile origin fails, and cookie-authenticated session request succeeds in browser. No production host selected. |
| `P4-DATA-LOADING` | Use router loaders for page-critical reads; do not add query/cache dependency unless concrete cache/revalidation needs exceed loader/fetch boundary. | Gate passes when each public/admin route has explicit loading/error/empty/not-found behavior, abort/retry policy, public pagination follows response metadata, and no admin response is reused in public cache. |
| `P4-APP-BOUNDARIES` | One React app with separate public/admin route trees and lazy-loaded admin code. | Gate passes when public components import only public API functions, `/admin` enforces session UX, public route bundles do not contain CMS response fixtures or owner data, and public/admin build/dev command boundaries are documented. |
| `P4-LOCAL-ORCHESTRATION` | Run Deno frontend dev task on host and existing backend/Postgres Compose services separately by default. | Gate passes from a clean checkout with documented commands, configured API base URL, DB health-gated service startup, successful public fetch and owner browser login/write, and no secrets committed. |
| `P4-ADMIN-UX` | Limit CMS screens to agreed portfolio content: articles, projects/work, experience/journey, pages/profile; DELETE means archive per current contract unless contract/requirement is revised. | Gate passes with owner flow create draft → edit → publish → public visibility → unpublish → no public visibility → archive; validation errors map to fields and no public registration UI/API exists. |
| `P4-MARKDOWN-RENDERING` | Decide no raw HTML in v1; if adding plugins or rendering arbitrary markup, include sanitization after transformation. | Gate passes with XSS payload fixture for `javascript:` links, raw HTML, event handlers, and malicious plugin output rendered inert; document allowed syntax and owner preview behavior. |
| `P4-BROWSER-E2E` | Defer Playwright installation unless CI repeatability is required in this phase; if approved, use separate Node runtime per official Playwright requirements and maintain browser binaries. | Gate passes with automated successful login/session refresh/logout, CSRF rejection, exact CORS behavior and CMS publication visibility on at least one supported browser; install requires package legitimacy checkpoint. |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | Browser `fetch` with `credentials: "include"` is adequate for the client once exact CORS/cookie configuration is aligned. | Standard Stack / Pattern 2 | Session requests fail or cookies are not sent; resolve during browser integration checks. |
| A2 | React route loaders can be implemented without committing to a specific router until Phase 4 planning. | Pattern 1 | Plan may need to select router earlier to estimate and scaffold correctly. |
| A3 | The frontend dev server should remain a host process while API and DB use Compose. | Pattern 3 / pitfalls | Containerized frontend changes hostnames, port mapping, file watching and onboarding. |
| A4 | Existing contract schema shapes are adequate for a first frontend client. | Contract values | Current contract has mismatches/gaps below; client generation may require correction first. |
| A5 | Browser is same-site or can use a secure cookie SameSite policy compatible with the chosen deployment topology. | Security | Cross-site frontend/API topology could require cookie and browser policy changes; host is deferred. |

## Open Questions (RESOLVED)

No open question blocks plan creation. The following choices are resolved for planning; named execution gates preserve any backend contract verification or human package review that must happen before implementation.

1. **Contract semantics (RESOLVED FOR PLANNING):** `04-02` maps public `/journey` to `experience`, general `/pages/{slug}` to the page-specific response, and CMS removal to soft archive. Its contract precondition requires Phase 3 `03-03` to correct and validate any mismatching OpenAPI schema before type generation or client calls; API error/status mapping is tested before pages consume the boundary.
2. **Rendering/SEO (RESOLVED FOR PLANNING):** `04-01` targets runtime SSR so CMS-driven article slugs and page routes return metadata in initial HTML. Prefer React Router Framework Mode + Vite only after the package checkpoint approves the exact set and Deno SSR smoke passes; otherwise use the named Deno `serve` + `react-dom/server` route-table fallback. A SPA-only result does not satisfy PORT-07.
3. **CSRF/session behavior (RESOLVED FOR PLANNING):** Phase 3 `03-02` verifies `/api/v1/auth/csrf`, token retrieval, session ID rotation, logout invalidation, and CSRF rejection; Phase 4 `04-04` consumes that verified behavior and cannot weaken it to accommodate a frontend assumption.
4. **Local origin/cookies (RESOLVED FOR PLANNING):** Use the exact local frontend origin `http://localhost:5173` and API origin `http://localhost:8080` for the planned browser test, with credentials and explicit CSRF. Phase 3 records the values in configuration and rejects an unlisted origin. Production domain and cookie attributes remain Phase 6 decisions.
5. **Browser test tooling (RESOLVED FOR PLANNING):** Use real-browser manual acceptance in Phase 4. Defer Playwright and its separate Node runtime/browser installation unless a later owner decision explicitly makes automated browser CI worth the extra runtime and maintenance.
6. **Markdown trust policy (RESOLVED FOR PLANNING):** Disable raw HTML for v1, allow only the reviewed Markdown subset, and require hostile tag/link fixtures in `04-03`. Install a sanitizer or renderer plugin only after its audit/checkpoint passes; otherwise render the restricted safe subset without raw HTML.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Deno | Frontend commands/runtime | Not probed in this research | — | None for agreed stack; probe during Phase 4 planning/execution. |
| Docker Compose v2 / Docker daemon | Local API/database integration | Not probed in this research | — | Run backend and DB using already documented alternatives only if Compose unavailable; availability must be checked. |
| Browser with cookie/CORS support | End-to-end owner login/CMS checks | Not probed | — | API-level tests cannot replace browser credential/CORS check. |
| Backend local service | API client integration | Phase 3 is roadmap status NEXT, so not yet established | — | Contract-driven frontend mocks only for initial scaffold; complete live integration after Phase 3 passes locally. |

Missing dependencies are not a planning blocker; probe them before implementation and include concrete install/setup steps if missing.

## Validation Architecture

Validation should be defined in the Phase 4 plan; no frontend test configuration was found in the scoped files reviewed. Do not invent test command names before the frontend scaffold/tool choice.

| Requirement | Behavior | Test Type | Plan target |
|---|---|---|---|
| PORT-06 | Keyboard navigation, responsive layouts, semantic controls | Component + browser/manual accessibility sweep | Include mobile/desktop viewport and keyboard checks. |
| PORT-07 | Stable public URLs and title/description metadata | Route/browser or rendered HTML test | Tie to chosen SPA/SSR/SSG gate and crawlability result. |
| PORT-08 | API shapes remain aligned with OpenAPI | Contract validation/client type check | Fail CI on invalid spec or generated/maintained type drift. |
| PORT-09 | Fresh local checkout can run frontend, API and PostgreSQL | Local smoke/integration workflow | Use documented Compose + Deno commands. |
| CMS-01 | Session login, reload persistence, logout; no public admin | Browser integration | Validate exact-origin CORS, CSRF, cookie, unauthorized redirects. |
| CMS-02 | CRUD/publish/unpublish/archive UX | Browser/API integration | Exercise content-type mapping and validation errors. |
| CMS-04 | Drafts never appear publicly, including direct slug request | Backend+browser integration | Seed draft and published records; query public routes. |

**Wave 0 gaps:** frontend scaffold and test framework; API contract validation; browser test strategy; public route fixture and authenticated owner test setup. Select based on approved routing/tooling gates.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---|---|---|
| V2 Authentication | Yes | Backend Spring Security app-managed login; generic failures; no frontend credential persistence. |
| V3 Session Management | Yes | Server-side session cookie, logout invalidation, safe cookie attributes; browser credentialed requests. |
| V4 Access Control | Yes | Backend deny-by-default route rules and owner authorization; UI route guards are only navigation UX. |
| V5 Input Validation | Yes | Contract and backend validation are authoritative; UI mirrors validation for feedback, not trust. |
| V6 Cryptography | Yes | Frontend must not implement password hashing/session crypto; server uses framework password encoding and TLS at deployment. |
| V13 API and Web Service | Yes | Versioned OpenAPI, exact CORS, explicit CSRF and safe Problem Details, public/admin separation. |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---|---|---|
| Cross-site request forgery with ambient session cookie | Spoofing/Tampering | Spring CSRF token on login and every unsafe method; strict CORS origin; browser flow tests. |
| Cross-origin session leakage | Information disclosure | Exact allowed origin, credentialed CORS only where required, HttpOnly/Secure/SameSite cookie settings set by backend. |
| Client-side authorization bypass | Elevation of privilege | Enforce every CMS rule at API; protected UI does not replace server security. |
| Draft data leaked via cache/component reuse | Information disclosure | Separate public/admin API methods and cache keys; no shared caching of session/admin/draft responses. |
| Markdown content rendered as executable HTML | Tampering / XSS | Treat Markdown as untrusted; choose safe renderer/sanitization policy before rendering authored body. This policy is unresolved; gate `P4-MARKDOWN-RENDERING`. |
| Deno task overpermission | Elevation of privilege | Scoped permissions; avoid `--allow-all` in routine tasks. [CITED: https://docs.deno.com/runtime/reference/permissions/]

## Sources

### Primary (HIGH/MEDIUM confidence)

- React, “Build a React app from Scratch” — routing/data fetching, loaders, loading/error/caching, SPA versus SSR/SSG guidance: https://react.dev/learn/build-a-react-app-from-scratch (checked 2026-11-24).
- Deno, “Permissions” — runtime I/O permissions and scoped flags: https://docs.deno.com/runtime/reference/permissions/ (checked 2026-11-24).
- Spring Security, “CORS” — CORS ordering before Security and explicit origin config: https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html (checked 2026-11-24).
- Spring Security, “CSRF” — unsafe method protections and token support: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html (checked 2026-11-24).
- Spring Security, “Authentication Persistence and Session Management”: https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html (checked 2026-11-24).
- OpenAPI Initiative, OpenAPI Specification 3.1.1 — purpose, schemas, paths and security descriptions: https://spec.openapis.org/oas/v3.1.1.html (checked 2026-11-24). Contract currently declares 3.1.0; check exact generator support before upgrading.
- React Router, Pre-rendering — static route rendering and SPA fallback distinctions: https://reactrouter.com/how-to/pre-rendering (checked 2026-11-24).
- React Router, Picking a Mode — Framework Mode is built around the Vite plugin and includes SPA/SSR/static rendering strategies: https://reactrouter.com/start/modes (checked 2026-11-24).
- React Router, `@react-router/dev` CLI — dev/build commands are provided by the package and it belongs in development dependencies: https://reactrouter.com/api/other-api/dev (checked 2026-11-24).
- Vite, Official Plugins — `@vitejs/plugin-react` provides React Fast Refresh: https://vite.dev/plugins/ (checked 2026-11-24).
- Deno, Use Vite with Deno — Deno can run Vite tasks and manage npm dependencies without a separate Node install: https://docs.deno.com/examples/vite_tutorial/ (checked 2026-11-24).
- Deno, React app with Vite — official tutorial installs `@deno/vite-plugin`, `@vitejs/plugin-react`, and React type packages: https://docs.deno.com/examples/react_tutorial/ (checked 2026-11-24).
- Deno, `deno-vite-plugin` project — plugin purpose and config-resolution limitation: https://github.com/denoland/deno-vite-plugin (checked 2026-11-24).
- React Router, Changelog — current changelog notes Deno as a supported/detectable package manager for the creation tool: https://reactrouter.com/start/changelog (checked 2026-11-24).
- `react-markdown` official project — safe-by-default behavior and security caveats for custom URL transforms/plugins: https://github.com/remarkjs/react-markdown (checked 2026-11-24).
- `rehype-sanitize` official project — sanitize untrusted author/plugin content and allowlist schema: https://github.com/rehypejs/rehype-sanitize (checked 2026-11-24).
- Redocly CLI official docs — lint OpenAPI and standalone/Docker options: https://redocly.com/docs/cli/commands/lint and https://redocly.com/docs/cli/installation (checked 2026-11-24).
- `openapi-typescript` official docs — OpenAPI 3.0/3.1 type generation: https://openapi-ts.dev/introduction (checked 2026-11-24).
- Playwright official docs — browser E2E and documented Node.js system requirements: https://playwright.dev/docs/intro (checked 2026-11-24).
- Deno official docs, Node/npm compatibility — npm package resolution and interoperability caveats: https://docs.deno.com/runtime/fundamentals/node/ (checked 2026-11-24).
- npm official package page, `@playwright/test` — version and last publish snapshot: https://www.npmjs.com/package/%40playwright/test (checked 2026-11-24).
- npm official package page, `react-router` — repository and registry metadata: https://www.npmjs.com/react-router (checked 2026-11-24).
- Docker Docs, “Control startup and shutdown order in Compose”: https://docs.docker.com/compose/how-tos/startup-order/ (checked 2026-11-24).
- In-repo architecture/API decisions: `docs/architecture/backend.md`, `contracts/openapi.yaml`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/phases/03-backend-service/03-RESEARCH.md` (read 2026-11-24).

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM — React, Deno and OpenAPI are user/project-selected, but concrete router, generator and test versions remain gates.
- Architecture: MEDIUM — grounded in in-repo backend architecture and current framework docs; runtime/render topology remains undecided.
- Pitfalls: MEDIUM — CORS, CSRF, sessions and Deno permissions are grounded in official docs; Markdown policy and contract gaps need planning decisions.

**Research date:** 2026-11-24  
**Valid until:** 30 days; recheck docs and supported versions before implementation and whenever framework selection changes.

## Project Constraints (from AGENTS.md)

- Read `.planning/PROJECT.md`, `.planning/STATE.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, relevant `docs/`, `contracts/`, and target application before project decisions.
- Keep Spring Boot in `backend/` and React/Deno in `frontend/`.
- Keep API changes in `contracts/` and document compatibility implications.
- Before API endpoint implementation, review backend architecture, API conventions, OpenAPI contract, and security model; agree architecture/flow first.
- Keep first release portfolio-focused; allow later publishing sections without making v1 a generic CMS.
- Record durable decisions in `.planning/decisions/`.
- Inspect Git status, use task-appropriate branches, review diffs, and commit implementation in reviewable units; do not discard others' changes.
- Update `.planning/STATE.md` when completing a phase or changing next step.
- Keep secrets and machine-specific configuration out of Git.
- Antigravity and other agents should use shared `AGENTS.md` and `.agents/rules/` rather than fork decisions; project skills encode reusable workflows.
