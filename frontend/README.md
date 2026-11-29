# Frontend application

The frontend is a React application managed and run with Deno. It is an independently buildable and deployable application in the root monorepo; the Spring Boot API remains a separate application in `backend/`.

## Current status

Phase 04 is fully implemented, integrated, and verified:
- **Framework & Runtime:** **React 19 + React Router 7 (Framework Mode) + Vite 6** running under the **Deno 2** runtime with Web Streams SSR.
- **API Boundary:** Strict, typed client consuming OpenAPI 3.1 (`contracts/openapi.yaml`) with 100% deterministic Postman sync and RFC 7807 Problem Details handling.
- **Security:** App-managed owner session cookie (`SameSite=Lax`), in-memory CSRF tokens, strict origin allowlisting (`http://localhost:5173`), and SSR neutrality (zero credentials/session forwarded during SSR).
- **Markdown & Content Engine:** Comprehensive GitHub Flavored Markdown (tables, checklists, footnotes, autolinks, strikethrough), KaTeX math formulas, GitHub alert callouts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`), Prism syntax-highlighted code blocks with copy-to-clipboard, client-rendered Mermaid.js diagrams, and strict XSS sanitization via `rehype-sanitize`.
- **Admin CMS:** Rich Markdown editor with live split preview, toolbar formatting shortcuts, and full content lifecycle (Draft, Update, Publish, Unpublish, Archive).
- **Automated Quality:** 84 passing unit/component tests, formatting (`deno task fmt:check`), linting (`deno task lint`), type checking (`deno task check`), and end-to-end SSR smoke verification (`deno task smoke:local`).

## Runnable Deno tasks

All frontend commands run through the Deno toolchain:

```powershell
cd frontend

# Start local development server with hot-module reload (HMR) on http://localhost:5173:
deno task dev

# Run automated local integration smoke test against running Spring Boot/Postgres stack:
deno task smoke:local

# Type-check TypeScript files across app/, tests/, and scripts/:
deno task check

# Run automated unit and component tests:
deno task test

# Lint source files:
deno task lint

# Format code:
deno task fmt

# Verify format compliance:
deno task fmt:check

# Build client and SSR server bundles:
deno task build

# Start production SSR server on port 3000:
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

## Docker containerization

The frontend includes a multi-stage production Dockerfile (`frontend/Dockerfile`) built on `denoland/deno:alpine`:

```mermaid
flowchart LR
    subgraph Stage1["Build Stage (builder)"]
        D1["denoland/deno:alpine"] --> D2["deno install & cache"]
        D2 --> D3["deno task build"]
        D3 --> D4["build/client + build/server"]
    end

    subgraph Stage2["Runtime Stage (runner)"]
        R1["denoland/deno:alpine"] --> R2["Non-root user (deno: 1000)"]
        R2 --> R3["COPY --from=builder build/ & /deno-dir"]
        R3 --> R4["EXPOSE 3000\nHEALTHCHECK: http://localhost:3000/"]
        R4 --> R5["ENTRYPOINT: deno task start"]
    end

    D4 --> Stage2
```

### Build & Run Commands

```powershell
# Build the production frontend Docker image:
docker build -t portfolio-frontend:latest ./frontend

# Run the container locally:
docker run -d --name portfolio-frontend -p 3000:3000 portfolio-frontend:latest

# Or launch as part of the full stack via Docker Compose:
docker compose -f infra/compose.yaml up -d --build frontend
```

## Local development

The local API and PostgreSQL run through root `infra/compose.yaml`. You can run the React/Deno dev server natively on the host with hot-reloading (`deno task dev`) or run the complete 3-tier stack via Docker Compose (`docker compose -f infra/compose.yaml up -d`).

## CI and containers

Frontend checks run as a distinct job in the root repository's GitHub Actions workflow (`.github/workflows/ci.yml`). `frontend/Dockerfile` builds an independent Deno SSR image alongside the Spring Boot image, enabling unified local delivery through `infra/compose.yaml` and isolated container production deployments.

Do not create a nested `.git` directory or a second frontend repository. Use the root Git workflow for changes to this application.
