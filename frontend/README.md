# Frontend application

The frontend is a React application managed and run with Deno. It is an independently buildable and deployable application in the root monorepo; the Spring Boot API remains a separate application in `backend/`.

## Current status

Phase 04 Plan 01 is implemented and verified. The frontend uses **React 19 + React Router 7 (Framework Mode) + Vite 6** running under the **Deno 2** runtime with Web Streams SSR.

## Runnable Deno tasks

All frontend commands run through the Deno toolchain:

```powershell
cd frontend

# Start local development server with hot-module reload (HMR):
deno task dev

# Type-check TypeScript files across app/:
deno task check

# Run automated tests:
deno task test

# Lint source files:
deno task lint

# Format code:
deno task fmt

# Build client and SSR server bundles:
deno task build

# Start production SSR server:
deno task start
```

## Architecture and boundaries

```mermaid
flowchart TD
    subgraph DenoRuntime["Deno 2 Runtime Engine (frontend/)"]
        SSR["React 19 SSR Server"]
    end

    subgraph RouteAreas["Frontend Route Areas"]
        PUB["Public Presentation\n- / (Landing & Profile)\n- /about (About Me)\n- /journey (Experience)\n- /projects (Work)\n- /articles (Writing)\n- /contact (Read-Only)"]
        ADMIN["Private Owner CMS\n- /admin/login\n- /admin/dashboard\n- /admin/articles, etc."]
    end

    subgraph APIClient["API Boundary"]
        CLIENT["Typed OpenAPI Fetch Client\n(contracts/openapi.yaml)"]
        AUTH_CTX["Auth Context & CSRF Token Manager"]
    end

    subgraph BackendAPI["Backend Spring Boot API"]
        API["REST Endpoints (/api/v1/**)"]
    end

    SSR --> RouteAreas
    RouteAreas --> APIClient
    APIClient -->|HTTP with Credentials & CSRF| BackendAPI
```

- Public routes render crawlable server HTML and consume only anonymous, published-content operations from `contracts/openapi.yaml`.
- Owner CMS routes call the Spring API with the server-side session cookie and documented CSRF flow. UI route guards supplement, but never replace, backend authorization.
- The frontend owns presentation, navigation, accessible interaction, and API client mapping. Spring owns authorization, content validation/publication, persistence, and API error semantics.
- Public Markdown is rendered through the reviewed safe renderer; raw HTML stays disabled. Contact is read-only in v1.
- See [frontend architecture](../docs/architecture/frontend.md), [API contract](../contracts/openapi.yaml), [backend security model](../.planning/phases/02-backend-platform/SECURITY.md), and the Phase 4/5 plans.

## Local development

The local API and PostgreSQL run through root `infra/compose.yaml`. Run the React/Deno dev server separately using the task recorded by Phase 4; its configured API origin must match the backend credentialed CORS allowlist. Exact runtime versions, environment variable names, setup steps, and dev/check/test/build commands will be recorded here when the scaffold is created.

## CI and containers

Frontend checks run as a distinct job in the root repository's GitHub Actions workflow and share the root Git history with backend and contract changes. Phase 4 records the exact CI tasks. Phase 6 adds `frontend/Dockerfile` and builds an independent Deno SSR image alongside the Spring Boot image; `infra/compose.yaml` remains the local backend/database orchestration entry point, with the frontend dev server run separately during development.

Do not create a nested `.git` directory or a second frontend repository. Use the root Git workflow for changes to this application.
