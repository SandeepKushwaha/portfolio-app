# Phase 4 Validation Map

**Status:** Planned; exact frontend commands are gated on the Phase 4 package review and scaffold.  
**Scope:** PORT-06, PORT-07, PORT-08, PORT-09, CMS-01, CMS-02, CMS-04.  
**Execution plans:** `04-01` through `04-06`.

Source requirements: [`.planning/REQUIREMENTS.md`](../../REQUIREMENTS.md).

## Command discovery gate

Do not invent command names before the package/runtime checkpoint in `04-01` is complete. After `frontend/deno.json` and the lockfile exist:

1. Record the approved dependency versions, Deno version, and selected SSR path.
2. Read the actual `tasks` entries from `frontend/deno.json`; record exact format, lint, check, test, build, OpenAPI-generation/drift, and local-server commands below.
3. Confirm each command succeeds from a clean checkout and uses only reviewed dependencies.
4. Copy those exact commands into `.github/workflows/ci.yml` and this file. Do not use `--allow-all` as a shortcut.
5. If the OpenAPI generator is rejected, record the maintained-types fallback and identify its explicit contract-mapping tests as the reduced automated drift check.

| Validation command | Exact command | Evidence / owner | Status |
|---|---|---|---|
| Format check | Pending command discovery after `04-01` | CI frontend job | Pending |
| Lint and type check | Pending command discovery after `04-01` | CI frontend job | Pending |
| Unit tests | Pending command discovery after `04-01` | CI frontend job | Pending |
| Production build / SSR check | Pending command discovery after `04-01` | CI frontend job and direct-route check | Pending |
| OpenAPI types generation/drift | Pending package decision in `04-02` | CI frontend job | Pending |
| Local frontend server | Pending command discovery after `04-01` | Developer workflow | Pending |
| Compose backend/database | `docker compose --env-file infra/.env -f infra/compose.yaml up --build --wait` | Local acceptance | Pending Phase 3 completion |

## Requirement coverage

| Requirement | Observable acceptance | Automated evidence | Browser/manual evidence | Plan |
|---|---|---|---|---|
| PORT-06 | Public and CMS layouts work at narrow and wide viewports; links/forms use semantic elements and keyboard-visible focus. | Component/render checks discovered in frontend tasks. | Tab through header/navigation/forms at mobile and desktop widths; confirm landmarks, heading order, labels, visible focus and no keyboard trap. | 04-03, 04-05, 04-06 |
| PORT-07 | Public home, about, journey, projects, article, page, and contact URLs are stable and return route-specific title/description in initial HTML. | SSR build/direct-route HTML checks discovered after scaffold. | Load each URL directly in a fresh tab; inspect initial HTML metadata before hydration. | 04-01, 04-03, 04-06 |
| PORT-08 | Frontend calls match `contracts/openapi.yaml`; backend and frontend remain separate processes and DTOs. | Generated type drift check if approved; otherwise contract mapping tests; record selected path. | Verify API calls target configured backend origin and do not depend on backend persistence classes. | 04-02, 04-06 |
| PORT-09 | A clean local setup can run the Compose API/database and Deno frontend using documented commands. | CI runs the discovered format/lint/check/test/build tasks. | Follow `docs/development-setup.md` from fresh checkout with ignored local `infra/.env`. | 04-01, 04-06 |
| CMS-01 | Only owner login opens CMS; session survives refresh; logout invalidates it; no public registration exists. | Auth-client request-order and error tests. | Sign in with locally bootstrapped owner, refresh, sign out; confirm anonymous `/admin` returns to sign-in and no credential/token enters web storage. | 04-04, 04-06 |
| CMS-02 | Owner can create/edit/publish/unpublish/archive articles, projects, experience, pages, and profile with accurate state and field errors. | CMS mapping and lifecycle tests against reviewed OpenAPI operations. | Exercise each type; verify validation/conflict states and archive confirmation. “Remove” means soft archive per the contract. | 04-05, 04-06 |
| CMS-04 | Only published content appears publicly; drafts/archived slugs are not discoverable. | Phase 3 API integration tests plus Phase 4 public-loader tests. | Open public list and direct draft/archived slugs; confirm absence/not-found and no draft data in HTML. | 04-03, 04-06 |

## Security and browser integration evidence

Playwright is deferred because the audited candidate requires a separate Node runtime and browser binaries. Phase 4 uses a real browser locally for the following acceptance; API-only tests do not replace it.

| Scenario | Expected result | Evidence to record |
|---|---|---|
| Allowed local origin `http://localhost:5173` preflight and credentialed request | Exact `Access-Control-Allow-Origin` is returned with credentials enabled; no wildcard. | Browser, request method, origin, response status and relevant headers. |
| Disallowed origin | No credentialed CORS access is granted. | Origin used and browser result. |
| Anonymous CMS request | API denies owner operation; UI does not imply route guard is security. | Request/response status and visible route state. |
| CSRF before login and mutation | Login/write includes server-returned CSRF header; missing/invalid token is rejected; failed writes are not retried automatically. | Login and mutation statuses, header name observed (never token value). |
| Session lifecycle | Server cookie is HttpOnly and has the local/production attributes documented by Phase 3; reload rechecks server session; logout invalidates it. | Cookie attribute names only, login/session/logout statuses. Never capture cookie values. |
| Draft/archive visibility | Public list and direct slug omit private content; archived records stay absent. | Fixture type/status, path, expected/actual status. Do not include private body content. |
| Markdown safety | Raw HTML is disabled; hostile tags/attributes and unsafe links are inert or omitted. | Fixture identifier and rendered DOM outcome, no secrets. |

## Evidence log

Populate after plans execute; retain no passwords, session IDs, CSRF token values, or private draft content.

| Date | Runtime/browser versions | Commands and results | Manual scenarios | Gaps / follow-up |
|---|---|---|---|---|
| — | — | — | — | Pending execution |

## Scope boundary

This validation does not choose production hosting, production origins, deployment credentials, or Playwright automation. Those decisions remain in the later quality/launch phase after Phase 3 local acceptance succeeds.
