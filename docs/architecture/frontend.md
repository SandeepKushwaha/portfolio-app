# Frontend architecture and request flows

**Status:** Phase 4 implementation and local orchestration verified. React 19 + React Router 7 + Vite 6 under Deno 2 with Web Streams SSR, OpenAPI 3.1 client, comprehensive Markdown and Mermaid rendering, owner CMS authentication, and automated GitHub Actions CI integration. Exact runnable commands are documented in `frontend/README.md` and `frontend/deno.json`.

## Responsibility boundary

```mermaid
flowchart TD
    subgraph DenoRuntime["Deno 2 Runtime Engine (frontend/)"]
        SERVER["Deno HTTP Server / SSR Engine"]
        CONFIG["deno.json & Import Maps"]
    end

    subgraph ReactApp["React 19 Application Architecture"]
        ROUTER["Router & Route Shell"]

        subgraph PublicArea["Public Visitor Presentation (/...)"]
            HOME["Home / Landing Page (/)"]
            ABOUT["About & Profile (/about)"]
            JOURNEY["Journey / Experience (/journey)"]
            PROJECTS["Projects Showcase (/projects)"]
            ARTICLES["Articles Index & Detail (/articles/*)"]
            CONTACT["Read-Only Contact (/contact)"]
        end

        subgraph AdminArea["Protected Owner CMS (/admin/...)"]
            LOGIN_UI["Owner Login & CSRF Hook"]
            DASHBOARD["CMS Content Dashboard"]
            EDITOR["Article/Project/Journey Editor"]
        end

        subgraph ApiBoundary["Frontend API Client Boundary"]
            CLIENT["Typed OpenAPI Fetch Client"]
            CSRF_HANDLER["CSRF Token & Cookie Manager"]
            ERR_PARSER["RFC 7807 Problem Detail Parser"]
        end
    end

    subgraph BackendRemote["Spring Boot Backend Service"]
        SPRING_API["REST API (/api/v1/**)"]
    end

    SERVER --> ROUTER
    ROUTER --> PublicArea
    ROUTER --> AdminArea
    PublicArea --> ApiBoundary
    AdminArea --> ApiBoundary
    ApiBoundary -->|HTTPS /api/v1/...| SPRING_API
```

`frontend/` is an independently buildable React application managed by Deno. It presents the public portfolio and private owner CMS, provides route-level loading/error/empty states, and maps API responses into UI view models. `backend/` is a separately buildable Spring Boot API that owns identity, authorization, CSRF validation, content validation/publication, persistence, and canonical API errors. The apps communicate through `contracts/openapi.yaml`; the frontend does not import backend persistence entities or assume undocumented fields.

## Route areas

| Route area | Access | Data source and behavior |
|---|---|---|
| `/` | Public | Approved profile and selected published highlights; neutral state when no approved content exists. |
| `/about` | Public | Published profile/page content; no invented biography. |
| `/journey` or `/experience` | Public | Canonical route selected at the Phase 5 decision checkpoint; published journey/experience only. |
| `/projects` | Public | Published project index; cards target this index or owner-approved safe external URLs. No project-detail route is assumed. |
| `/articles` and `/articles/:slug` | Public | Paginated published writing and stable slug details; draft/archived slugs share public not-found behavior. |
| `/contact` | Public | Read-only Markdown/YAML-backed contact details. No form or submission API in v1. |
| `/admin/**` | Owner UI | Session-aware CMS UI for profile, pages, experience, projects, and articles; backend authorization remains authoritative. |

Route labels, data use, and content rules are detailed in `.planning/phases/04-frontend-integration/` and `.planning/phases/05-portfolio-experience/`.

## Public request flow

```mermaid
sequenceDiagram
  participant V as Visitor browser
  participant F as React/Deno SSR frontend
  participant A as Spring Boot API
  participant D as PostgreSQL
  V->>F: GET public route
  F->>A: Anonymous GET /api/v1/public/**
  A->>D: Query published records only
  D-->>A: Published rows
  A-->>F: Contract DTOs and safe cache semantics
  F-->>V: SSR HTML, route metadata, hydrated page
```

Use only typed anonymous public operations for public SSR and route loaders. Do not include admin/editor fields, draft content, owner cookies, or CMS responses in public HTML or shared caches. Keep article/page Markdown rendering on the reviewed safe renderer with raw HTML disabled and safe URL handling. A direct URL request must return route content and title/description in initial HTML, not a JS-only shell.

## Owner authentication and writes

```mermaid
sequenceDiagram
    autonumber
    actor O as Owner Admin Browser
    participant F as React CMS UI (Client)
    participant A as Spring Boot API
    participant D as PostgreSQL Database

    Note over O,A: 1. CSRF Token & Login
    F->>A: GET /api/v1/auth/csrf
    A-->>F: Return CSRF token & set XSRF-TOKEN cookie
    O->>F: Enter credentials (email/password)
    F->>A: POST /api/v1/auth/login with X-CSRF-TOKEN & Credentials
    A->>D: Verify owner password hash (BCrypt)
    A-->>F: Rotate session ID & issue JSESSIONID (HttpOnly/Secure)

    Note over O,A: 2. Session Verification
    F->>A: GET /api/v1/auth/session
    A-->>F: {"authenticated":true,"username":"owner"}

    Note over O,A: 3. CMS Content Lifecycle Writes
    O->>F: Create draft article
    F->>A: POST /api/v1/admin/articles with X-CSRF-TOKEN & JSESSIONID
    A->>D: INSERT content_entry (status: DRAFT)
    A-->>F: 201 Created with Location header

    O->>F: Publish article
    F->>A: POST /api/v1/admin/articles/{id}/publish with X-CSRF-TOKEN
    A->>D: UPDATE content_entry SET status = 'PUBLISHED', published_at = now()
    A-->>F: 200 OK (Published)
```

The owner signs in with the app-managed email/password account. Spring issues a server-side session cookie; the frontend does not store passwords, session IDs, or CSRF tokens in web storage. Browser requests use credentials only for the exact configured API origin. The client obtains the documented CSRF token and sends it on login and every unsafe write; it refreshes token/session state after authentication/logout according to the backend contract. `401`/`403` route behavior is a UI concern only—the backend must reject unauthorized requests regardless of frontend route guards.

**SSR cookie boundary:** Phase 4 selects a neutral server-rendered admin shell with no owner-data fetch and no forwarding of the browser session cookie from the SSR server. After hydration, the browser checks `/api/v1/auth/session` and fetches owner data directly with the exact configured credentialed API origin and CSRF flow. Keep this boundary unless a separately reviewed architecture change is approved; never forward all incoming cookies to the API by default.

## API and UI state handling

- Generate or maintain client types from `contracts/openapi.yaml` only after the Phase 4 package review approves a tool. Otherwise use a small typed mapping layer and contract checks.
- Centralize base URL, Fetch credentials, Problem Details parsing, pagination mapping, and CSRF behavior in the frontend API boundary; route components must not each invent request conventions.
- Preserve separate loading, empty, not-found, validation, conflict, unauthorized, forbidden, and recoverable network-error states where the contract requires them.
- Never turn an API error into a claim that a write succeeded; do not automatically retry unsafe requests.
- Contact stays read-only. Do not add analytics, submissions, or third-party data collection without a separately approved scope change.

## Accessibility, SEO, and privacy

Use semantic header/nav/main/footer landmarks, skip navigation, ordered headings, visible focus, keyboard-operable controls, responsive reflow, and meaningful or intentionally decorative image alternatives. Phase 5 proposes WCAG 2.2 AA as a review baseline pending owner confirmation; record evidence without unsupported conformance claims. Each public route provides accurate title, description, and share metadata from approved visible content. Do not commit production canonical origins before the Phase 6 decision. Do not invent personal claims, contact values, dates, roles, project outcomes, or imagery.

## Local development and delivery boundary

- Root `infra/compose.yaml` orchestrates the local Spring Boot API and PostgreSQL with health-gated startup and a named database volume.
- The React/Deno dev server runs as a separate process in `frontend/`, using a configured local API URL and the exact credentialed CORS origin documented by Phase 3/4. This keeps fast UI iteration independent from API/database lifecycle.
- Phase 4 adds a dedicated frontend CI job to the root GitHub Actions workflow for the checked-in Deno format/lint/check/test/build tasks and API contract compatibility. Contract/workflow/infra changes trigger all dependent checks.
- Phase 6 builds a separate `frontend/Dockerfile` image for the Deno SSR process alongside `backend/Dockerfile`; images share a source commit but have independent build contexts, health checks, runtime configuration, and immutable digests. Production host selection must support a long-running Deno SSR process, dynamic article routes, health checks, environment configuration, and the selected origin/cookie topology.
- Do not combine the frontend, backend, and database into one application image. Local Compose may keep frontend development outside containers; production deploys the frontend and backend artifacts independently unless the selected host has a reviewed equivalent runtime model.

## Cross-agent source of truth

Read `frontend/README.md`, `.planning/STATE.md`, the active Phase 4/5 plan, the API contract, and `.agents/skills/portfolio-react-deno/SKILL.md`. The official upstream Deno skill covers Deno runtime/package practices; the project skill covers portfolio-specific React/API/security conventions. Keep these tracked in the root Git repository so Codex, Claude Code, Antigravity, and other compatible agents use the same decisions.

## Figma design exploration

The project has a starter design file with public portfolio screens, an owner CMS view, and multiple visual explorations. It is a useful design baseline, but the default theme, exact routes, sample copy, and animation behavior have not been approved as implementation requirements.

- **Figma file:** [Personal Portfolio & CMS - App Design](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE/Personal-Portfolio-%26-CMS---App-Design)
- **File key:** `ntZ4eDilmqaodeS6ZOaMHE`
- The file includes a standard public landing/project/journey/articles/contact set, a trendy dark-labeled landing/projects/CMS exploration, and retro night/day landing explorations. Node links and the offline design notes are in `docs/design/design-system-and-agent-access.md`.

### Preliminary review — 2026-11-25

- The browser canvas preview shows a clear landing sequence: global navigation, hero and calls to action, featured work, recent writing, and footer. Public project, journey, article, contact, and owner CMS frame structures are also present in the file metadata.
- The frame named `09_TRENDY_DARK_LANDING` currently reads as a light main canvas with dark cards in the available canvas preview. That conflicts with the “dark default” description in the earlier design notes. Treat this as an unresolved visual choice, not a confirmed theme.
- The desktop frames include illustrative portfolio/project claims, dates, status labels, performance metrics, and a personal address in the CMS mockup. Treat all of these as placeholders until the owner verifies the exact text and approves what may appear publicly. Never implement sample claims as facts.
- The CMS frame includes a “Database & Backup” navigation item, which is outside the currently planned content-management routes. Confirm scope before implementing it.
- The visible frames are desktop-sized. Mobile layouts, keyboard/focus states, contrast, reduced-motion behavior, and a separate owner login view remain to be reviewed against PORT-06 and the authentication flow.

Figma MCP screenshot exports were blocked during this review by the account's Starter-plan tool-call limit. The canvas preview and frame metadata support a preliminary structure/content review, but not a full-size visual or motion audit. Complete that audit before Phase 4 implementation and update this section with the approved theme, responsive variants, and verified owner content. Figma's current remote MCP setup is documented at [Figma Help](https://help.figma.com/hc/en-us/articles/39216419318551-Get-started-with-the-Figma-MCP-server).
