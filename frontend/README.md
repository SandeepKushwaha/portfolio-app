# Frontend application

The frontend is a React application managed and run with Deno. It is an independently buildable and deployable application in the root monorepo; the Spring Boot API remains a separate application in `backend/`.

## Current status

Phase 05 is implemented and verified across Plans `05-01` through `05-11`:
- **Framework & Runtime:** **React 19 + React Router 7 (Framework Mode) + Vite 6** running under the **Deno 2** runtime with Web Streams SSR.
- **Design System & Theme Engine:** **Tailwind CSS v4** (`@tailwindcss/vite`, `@tailwindcss/typography`), **12 centralized shadcn/ui primitives** (`app/components/ui/`), **Dark/Light mode + 4 accent presets** (`indigo`, `emerald`, `amber`, `violet`), **Standard (`1024px`) / Wide (`1440px`) / Full (`100%`) layout widths**, and Zero-FOUC `<head>` initialization (`THEME_INIT_SCRIPT`).
- **Motion & Interactive 3D:** `motion/react` accessibility-aware wrappers (`MotionPrimitives.tsx`) and SSR-safe dynamic Three.js `ThreeBackground` canvas with WebGL disposal and reduced-motion / ambient kill switches.
- **State & API Boundary:** SSR-hydrated **TanStack Query** (`queryClient.ts`), fine-grained **TanStack Store** (`uiStore.ts`), typed OpenAPI 3.1 client (`contracts/openapi.yaml`) with deterministic Postman sync, sanitized `window.__ENV__`, and RFC 7807 Problem Details handling.
- **Public Portfolio & Contact:** CMS-driven hero (`StatusBeacon`, profile media), interactive `/journey` timeline (`ScrollProgressLine`), filterable `/projects` & `/articles` (reading time, sticky TOC, `ShareButtons`, `sessionStorage`-deduped `viewBeacon`), `/contact` "Work with Me" inquiry form (honeypot + rate-limited), and dynamic `/sitemap.xml` & `/robots.txt` (`seo.ts`).
- **4-Tab Owner CMS:** Footer-linked `/login` and 4-tab `/admin` workspace (`Overview` `AnalyticsOverview`, `Content` CRUD + dual-theme `MarkdownEditor` + `ImageUploadField`, `Inquiries` `InquiryInbox` triage/detail `Dialog`, and `Site Settings` `ContactSettingsForm`).
- **Security:** App-managed owner session cookie (`SameSite=Lax`), in-memory CSRF tokens, strict origin allowlisting, SSR neutrality (zero credentials/session forwarded during SSR), and PNG/JPEG media upload validation.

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
        PUB["Public Presentation\n- / (Hero, StatusBeacon & Highlights)\n- /about (Profile & Bio)\n- /journey (Timeline)\n- /projects (Filterable Work)\n- /articles/* (TOC, Views, Share)\n- /contact (Settings & Inquiry Form)\n- /sitemap.xml & /robots.txt"]
        ADMIN["Private Owner CMS (Footer Link)\n- /login (Owner Sign In)\n- /admin (Overview, Content,\n  Inquiries, Site Settings,\n  ImageUploadField)"]
    end

    subgraph APIClient["API Boundary"]
        CLIENT["Typed OpenAPI Fetch Client\n(contracts/openapi.yaml)"]
        QUERY["TanStack Query + uiStore"]
        AUTH_CTX["Auth Context & CSRF Token Manager"]
    end

    subgraph BackendAPI["Backend Spring Boot API"]
        API["REST Endpoints (/api/v1/**)"]
    end

    SSR --> RouteAreas
    RouteAreas --> APIClient
    APIClient -->|HTTP with Credentials & CSRF| BackendAPI
```

- Public routes render crawlable server HTML and consume only anonymous public operations from `contracts/openapi.yaml` (`credentials: "omit"`), including stateless `POST /api/v1/public/inquiries` and `sessionStorage`-deduped view beacons.
- Owner CMS routes call the Spring API with the server-side session cookie and documented CSRF flow (including multipart image uploads to `/api/v1/admin/media/upload`). UI route guards supplement, but never replace, backend authorization.
- The frontend owns presentation, theme/layout customization, accessible interaction, and API client mapping. Spring owns authorization, content validation/publication, inquiry rate limiting, media re-encoding, persistence, and API error semantics.
- Public Markdown is rendered through the reviewed safe renderer (`rehype-sanitize`); raw HTML stays disabled.
- See [frontend architecture](../docs/architecture/frontend.md), [API contract](../contracts/openapi.yaml), [backend security model](../.planning/phases/02-backend-platform/SECURITY.md), and the Phase 4/5 plans.

## Docker containerization

The frontend includes a multi-stage production Dockerfile (`frontend/Dockerfile`) built on `denoland/deno:alpine`:

```mermaid
flowchart LR
    subgraph Stage1["Build Stage (builder)"]
        D1["denoland/deno:alpine"] --> D2["deno install & cache"]
        D2 --> D3["COPY public/ + deno task build"]
        D3 --> D4["build/client + build/server + public/"]
    end

    subgraph Stage2["Runtime Stage (runner)"]
        R1["denoland/deno:alpine"] --> R2["Non-root user (deno: 1000)"]
        R2 --> R3["COPY --from=builder build/, public/ & /deno-dir"]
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
