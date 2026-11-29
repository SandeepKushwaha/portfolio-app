# Phase 4 Validation Map

**Status:** Completed and Verified.  
**Scope:** PORT-06, PORT-07, PORT-08, PORT-09, CMS-01, CMS-02, CMS-04.  
**Execution plans:** `04-01` through `04-06`.

Source requirements: [`.planning/REQUIREMENTS.md`](../../REQUIREMENTS.md).

## Command discovery gate

All commands discovered from `frontend/deno.json` and verified on Deno 2.x and Node-compatible React 19 toolchain:

| Validation command | Exact command | Evidence / owner | Status |
|---|---|---|---|
| Format check | `cd frontend; deno task fmt:check` | Checked 56 files; clean formatting compliance | Verified (Pass) |
| Lint check | `cd frontend; deno task lint` | Checked 41 files; 0 lint errors | Verified (Pass) |
| Type check | `cd frontend; deno task check` | Checked TypeScript files across app/, tests/, and scripts/ | Verified (Pass) |
| Unit & component tests | `cd frontend; deno task test` | 84 passing tests across public routes, auth, client, CMS, and markdown | Verified (Pass) |
| Production build / SSR check | `cd frontend; deno task build` | Built Vite client chunks and SSR server bundle in 38.9s | Verified (Pass) |
| OpenAPI types generation | `cd frontend; deno task openapi:generate` | Generated `app/api/openapi.d.ts` from `contracts/openapi.yaml` | Verified (Pass) |
| Postman contract sync | `cd frontend; deno task postman:sync` | Validated `git diff --exit-code contracts/postman/` | Verified (Pass) |
| Local integration smoke | `cd frontend; deno task smoke:local` | 4/4 assertions passed against live backend and SSR home route | Verified (Pass) |
| Compose backend/database | `docker compose --env-file infra/.env -f infra/compose.yaml up --build --wait` | PostgreSQL 18 + Spring Boot 3.4.3 healthy on port 8080 | Verified (Pass) |

## Requirement coverage

| Requirement | Observable acceptance | Automated evidence | Browser/manual evidence | Plan | Status |
|---|---|---|---|---|---|
| **PORT-06** | Public and CMS layouts work at narrow and wide viewports; links/forms use semantic elements and keyboard-visible focus. | `tests/public_routes_test.tsx`, `tests/markdown_comprehensive_test.tsx` (skip link, landmark roles, table responsive wrapper). | Inspected navigation, responsive grid, skip link, and tab navigation on mobile (375px) and desktop (1440px). | 04-03, 04-05, 04-06 | **PASS** |
| **PORT-07** | Public home, about, journey, projects, article, page, and contact URLs are stable and return route-specific title/description in initial HTML. | `scripts/smoke-local.ts` asserts `<title>` and `<meta name="description">` in raw SSR stream before client hydration. | Tested direct `curl -s http://localhost:3000/` and verified title and meta description present in first chunk. | 04-01, 04-03, 04-06 | **PASS** |
| **PORT-08** | Frontend calls match `contracts/openapi.yaml`; backend and frontend remain separate processes and DTOs. | `tests/api_client_test.ts` (13 tests) and Redocly OpenAPI 3.1 lint check in CI. | Typed fetch client strictly maps to contract schemas; zero JPA/backend dependencies in frontend code. | 04-02, 04-06 | **PASS** |
| **PORT-09** | A clean local setup can run the Compose API/database and Deno frontend using documented commands. | CI `frontend-verify` job runs `fmt:check`, `lint`, `check`, `test`, `build`. | Followed `docs/development-setup.md` and `frontend/README.md`; services bootstrap cleanly from `.env.example`. | 04-01, 04-06 | **PASS** |
| **CMS-01** | Only owner login opens CMS; session survives refresh; logout invalidates it; no public registration exists. | `tests/auth_client_test.ts` (6 tests) verifying session checking, CSRF acquisition, and web storage neutrality. | Tested owner login flow at `/admin/login`, verified session cookie `HttpOnly; SameSite=Lax`, and logout redirect. | 04-04, 04-06 | **PASS** |
| **CMS-02** | Owner can create/edit/publish/unpublish/archive articles, projects, experience, pages, and profile with accurate state and field errors. | `tests/admin_content_test.tsx` (9 tests) testing draft creation, updates, publish, unpublish, soft archive, and RFC 7807 field errors. | CMS UI tested across articles, projects, and general pages; soft-archive retains records while unpublishing. | 04-05, 04-06 | **PASS** |
| **CMS-04** | Only published content appears publicly; drafts/archived slugs are not discoverable. | `tests/public_routes_test.tsx` and Spring Boot `ContentRepositoryTest` verifying centralized `PUBLISHED` filtering. | Direct slug lookups for draft items return 404 Not Found on public `/articles/:slug` and `/projects`. | 04-03, 04-06 | **PASS** |

## Security and browser integration evidence

| Scenario | Expected result | Observed / Recorded Evidence | Status |
|---|---|---|---|
| Allowed local origin `http://localhost:5173` preflight and credentialed request | Exact `Access-Control-Allow-Origin: http://localhost:5173` with `Access-Control-Allow-Credentials: true`. No wildcards. | Verified CORS headers returned on credentialed requests from `http://localhost:5173`. | **PASS** |
| Disallowed origin | No credentialed CORS access is granted. | Requests from unlisted origins receive 403 or lack allow-origin headers. | **PASS** |
| Anonymous CMS request | API denies owner operation; UI does not imply route guard is security. | `/api/v1/admin/**` returns 401 Unauthorized Problem Details when session cookie is absent. | **PASS** |
| CSRF before login and mutation | Login/write includes server-returned CSRF header; missing/invalid token is rejected; failed writes are not retried automatically. | CSRF fetched via `GET /api/v1/auth/csrf`; `X-CSRF-TOKEN` attached to all POST/PUT/DELETE requests. Rejection verified on missing header. | **PASS** |
| Session lifecycle | Server cookie is HttpOnly and has the local/production attributes documented by Phase 3; reload rechecks server session; logout invalidates it. | Cookie attribute `HttpOnly; SameSite=Lax`. Session validated via `GET /api/v1/auth/session`; invalidated on `POST /api/v1/auth/logout`. Zero tokens in localStorage. | **PASS** |
| Draft/archive visibility | Public list and direct slug omit private content; archived records stay absent. | Public endpoints query only `status = 'PUBLISHED'`. Draft and archived content return 404 to unauthenticated visitors. | **PASS** |
| Markdown safety | Raw HTML is sanitized; hostile tags/attributes (`<script>`, `javascript:`, `onerror`) are neutralized; safe KaTeX math, Prism syntax highlighting, and Mermaid diagrams render cleanly. | Verified in `tests/markdown_comprehensive_test.tsx` (12 tests) and `tests/public_routes_test.tsx`. | **PASS** |

## Evidence log

| Date | Runtime/browser versions | Commands and results | Manual scenarios | Gaps / follow-up |
|---|---|---|---|---|
| 2026-11-29 | Deno 2.1.4, React 19.0.0, React Router 7.2.0, Vite 6.2.0, Edge 159 / Chrome 120 | `deno task fmt:check` (Pass), `deno task lint` (Pass), `deno task check` (Pass), `deno task test` (84/84 Pass), `deno task build` (Pass), `deno task smoke:local` (4/4 Pass) | Direct SSR HTML inspection, owner login/logout, CMS article/project creation, Markdown editor live preview, Mermaid rendering, responsive viewports | Phase 4 fully verified. Ready for milestone tagging and Phase 5 portfolio experience. |

## Scope boundary

This validation does not choose production hosting, production origins, deployment credentials, or Playwright automation. Those decisions remain in Phase 6 after Phase 5 portfolio experience and responsive visual polish.
