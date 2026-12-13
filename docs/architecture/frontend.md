# Frontend architecture and request flows

**Status:** Phase 5 implemented and verified. React 19 + React Router 7 + Vite 6 under Deno 2 with Web Streams SSR, Tailwind CSS v4, 12 centralized shadcn/ui primitives, Dark/Light + 4-accent Zero-FOUC theme engine, `Standard`/`Wide`/`Full` layout presets, `motion/react` wrappers, SSR-safe dynamic Three.js `ThreeBackground`, TanStack Query SSR hydration + `@tanstack/react-store` UI state, OpenAPI 3.1 client, dual-theme Markdown/KaTeX/Mermaid rendering, PostgreSQL-backed settings, "Work with Me" `/contact` inquiry form, privacy-safe view counters, 4-tab Owner CMS with image upload (`ImageUploadField`), and enterprise SEO infrastructure (`seo.ts`, `/sitemap.xml`, `/robots.txt`). Exact runnable commands are documented in `frontend/README.md` and `frontend/deno.json`.

## Responsibility boundary

```mermaid
flowchart TD
    subgraph DenoRuntime["Deno 2 Runtime Engine (frontend/)"]
        SERVER["Deno HTTP Server / SSR Engine"]
        CONFIG["deno.json & Tailwind v4 / Vite 6"]
    end

    subgraph ReactApp["React 19 Application Architecture"]
        ROUTER["Router Shell (root.tsx)\n- Zero-FOUC THEME_INIT_SCRIPT\n- Sanitized window.__ENV__\n- TanStack Query + uiStore\n- MotionConfig + ThreeBackground"]

        subgraph PublicArea["Public Visitor Presentation (/...)"]
            HOME["Home / Hero (/)"]
            ABOUT["About & Profile (/about)"]
            JOURNEY["Journey Timeline (/journey)"]
            PROJECTS["Projects Showcase (/projects)"]
            ARTICLES["Articles Index & Detail (/articles/*)"]
            CONTACT["Contact & Work-with-Me (/contact)"]
            SEO_ROUTES["SEO Routes (/sitemap.xml, /robots.txt)"]
        end

        subgraph AdminArea["Protected Owner CMS (/login, /admin)"]
            LOGIN_UI["Owner Sign In (/login, linked from Footer)"]
            DASHBOARD["4-Tab CMS Workspace\n(Overview, Content, Inquiries, Settings)"]
            EDITOR["ContentForm + MarkdownEditor + ImageUploadField"]
        end

        subgraph ApiBoundary["Frontend API Client Boundary"]
            CLIENT["Typed OpenAPI Fetch Client (openapi.d.ts)"]
            CSRF_HANDLER["CSRF Token & Cookie Manager"]
            ERR_PARSER["RFC 7807 Problem Detail Parser"]
            VIEW_BEACON["sessionStorage View Beacon (omit creds)"]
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

`frontend/` is an independently buildable React application managed by Deno. It presents the public portfolio and private owner CMS, provides route-level loading/error/empty states, and maps API responses into UI view models. `backend/` is a separately buildable Spring Boot API that owns identity, authorization, CSRF validation, content validation/publication, inquiry rate limiting, media sanitization, persistence, and canonical API errors. The apps communicate through `contracts/openapi.yaml`; the frontend does not import backend persistence entities or assume undocumented fields.

## Route areas

| Route area | Access | Data source and behavior |
|---|---|---|
| `/` | Public | CMS-driven `site_settings` & `profile` hero with `<StatusBeacon />`, optional `avatarUrl`/`coverImageUrl`, and published project/article highlights via `<ContentCard />` (zero invented metrics). |
| `/about` | Public | Published profile/page content with `<PageHeader />`, `<MarkdownBody />`, and profile media card; no invented biography. |
| `/journey` | Public | Canonical interactive chronological timeline with `<ScrollProgressLine variant="spine" />`, organization/duration badges, and mobile reflow; published experience only. |
| `/projects` | Public | Published project showcase with `<FilterPills />`, search, constrained `16:9` covers, `viewCount` badges, safe external links (`isSafeExternalUrl`), and click-triggered view beacons. |
| `/articles` and `/articles/:slug` | Public | Server-side JSONB category filtering, `readingTimeMinutes`, `viewCount`, sticky desktop TOC (`extractHeadings`), `<ShareButtons />`, `<ScrollProgressLine variant="top" />`, and dual-theme Markdown/Mermaid; draft/archived slugs return 404. |
| `/pages/:slug` | Public | Published general Markdown pages with 404 for unpublished slugs. |
| `/contact` | Public | Live PostgreSQL `site_settings` contact details, copy email, `<StatusBeacon />`, privacy notice, and "Work with Me" inquiry form (`POST /api/v1/public/inquiries` with `websiteUrl` honeypot). |
| `/sitemap.xml`, `/robots.txt` | Public | Dynamic XML sitemap and `robots.txt` using runtime `APP_CANONICAL_ORIGIN` / request origin (`seo.ts`). |
| `/login`, `/admin` | Owner UI | Linked subtly from `SiteFooter`; neutral SSR shell, client session check, and 4-tab CMS (`Overview` KPIs, `Content` CRUD + `ImageUploadField`, `Inquiries` detail `Dialog` + triage, `Site Settings` `ContactSettingsForm`). |

Route labels, data use, and content rules are detailed in `.planning/phases/04-frontend-integration/` and `.planning/phases/05-portfolio-experience/`.

## Public request flow

```mermaid
sequenceDiagram
  participant V as Visitor browser
  participant F as React/Deno SSR frontend
  participant A as Spring Boot API
  participant D as PostgreSQL
  V->>F: GET public route
  F->>A: Anonymous GET /api/v1/public/** (settings, profile, content)
  A->>D: Query published records & site_settings
  D-->>A: Published rows + settings
  A-->>F: Contract DTOs and safe cache semantics
  F-->>V: Zero-FOUC SSR HTML, sanitized __ENV__, hydrated page
  V->>A: Optional stateless POST /api/v1/public/inquiries (credentials: omit)
  V->>A: Optional sessionStorage-deduped POST /api/v1/public/{articles|projects}/{slug}/view
```

Use only typed anonymous public operations for public SSR and route loaders (`credentials: "omit"`). Do not include admin/editor fields, draft content, owner cookies, or CMS responses in public HTML or shared caches. Keep article/page Markdown rendering on the reviewed safe renderer with raw HTML disabled (`rehype-sanitize`) and safe URL handling. A direct URL request must return route content and title/description in initial HTML, not a JS-only shell. `root.tsx` injects only public browser-safe `window.__ENV__.API_BASE_URL` (never internal `http://backend:8080`), escaped against `<` injection.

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

- Generate and maintain client types from `contracts/openapi.yaml` via `deno task openapi:generate` (`frontend/app/api/openapi.d.ts`) and keep `contracts/postman/portfolio-backend.postman_collection.json` synchronized via `deno run -A scripts/sync-postman.ts`.
- Centralize base URL, Fetch credentials, Problem Details parsing, pagination mapping, and CSRF behavior in `frontend/app/api/` and `frontend/app/auth/`; route components must not invent request conventions.
- Use per-request `createQueryClient()` on SSR and singleton `getQueryClient()` on the client (`frontend/app/lib/queryClient.ts`), and manage fine-grained UI customization (`theme`, `accent`, `layoutWidth`, `motion`, `ambient`) via `uiStore` (`@tanstack/react-store`) synchronized with `THEME_INIT_SCRIPT`.
- Preserve separate loading, empty, not-found, validation (`400`), rate-limit (`429`), payload-limit (`413`), conflict (`409`), unauthorized (`401`), forbidden (`403`), and recoverable network-error states.
- Never turn an API error into a claim that a write succeeded; do not automatically retry unsafe requests.
- Visitor contact inquiries use `POST /api/v1/public/inquiries` (`credentials: "omit"`, honeypot `websiteUrl`, server rate limiting) and view counters use `sessionStorage`-deduped `POST /api/v1/public/{articles|projects}/{slug}/view` with zero tracking cookies or visitor PII.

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
