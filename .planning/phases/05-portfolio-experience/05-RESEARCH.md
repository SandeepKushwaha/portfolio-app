# Phase 5: Portfolio Experience & Visual Polish — Deep Research & Technical Audit

**Researched & Audited:** 2026-12-03  
**Domain:** Tailwind CSS v4, shadcn/ui primitives (`radix-ui` + `cva` + `cn`), `motion/react`, Three.js 3D WebGL backdrop, Multi-Theme/Accent customization, Dual-Theme Markdown, Spring Boot `site_settings` (`V3`), Visitor Inquiries & View Counters (`V4`), Admin Analytics KPIs, and Enterprise SEO  
**Confidence:** HIGH (Verified directly against live codebase files on `codex/phase-05-portfolio-experience`, live Figma MCP inspection of `ntZ4eDilmqaodeS6ZOaMHE`, and Deno 2 / Vite 6 / React 19 compatibility)

---

## 1. Executive Summary & Audit Findings

Phase 5 elevates the functional Phase 4 React 19 + Spring Boot 3.4 baseline into a flagship engineering portfolio and owner-friendly CMS. A full audit against the live repository surfaced several critical mismatches in the earlier 4-plan draft that this research resolves before execution begins:

1. **Flyway Migration Versioning Fixed (`V3` & `V4`, not `V4`/`V5`):** `backend/src/main/resources/db/migration/` currently contains only `V1__create_content_schema.sql` and `V2__convert_entity_ids_to_uuid.sql`, while `application.yml` enforces `validate-on-migrate: true` and `ddl-auto: validate`. New migrations MUST be `V3__site_settings_and_contact.sql` and `V4__visitor_inquiries_and_views.sql`.
2. **UI Design Contract Established (`05-UI-SPEC.md`):** Figma file `ntZ4eDilmqaodeS6ZOaMHE` (`09_TRENDY_DARK_LANDING` node `10:2`) was reconciled with full Light mode parity (`#F8FAFC`), 4 WCAG AA accent presets (`indigo`, `emerald`, `amber`, `violet`), user motion/3D controls, mobile drawer navigation, and removal of all illustrative fake telemetry numbers.
3. **Tailwind v4 Cascade & `deno check` Blind Spots:** `frontend/app/styles.css` currently defines unlayered `*, *::before, *::after` resets (lines 14–20) which would override Tailwind v4 `@layer utilities`, and hardcodes dark-only hexes in `.markdown-body`, `.code-block-*`, `.mermaid-diagram-wrapper`, tables, and `MarkdownEditor` (plus `MermaidDiagram.tsx` hardcoding `theme: "dark"`). Furthermore, `frontend/deno.json` `check` omits `tests/**/*.tsx`. All are scheduled cleanly in Plans `05-01` and `05-02`.
4. **DTO, Security & Container Integration Traps:**
   - `PublicContentController.java` (not `PublicController`) & `ContentService.java` currently lack `viewCount`, `category`, `tags`, and `readingTimeMinutes` on summary/detail DTOs, and `listPublicArticles` filters `category` in Java memory after DB pagination (corrupting `totalElements`/`totalPages`).
   - `SecurityConfig.java` enables global CSRF and permits only `GET /api/v1/public/**`, so new public `POST` endpoints (`/api/v1/public/inquiries`, `/api/v1/public/articles/{slug}/view`, `/api/v1/public/projects/{slug}/view`) MUST be explicitly added to BOTH `.permitAll()` and `.csrf().ignoringRequestMatchers(...)`.
   - `frontend/app/api/client.ts` reads `window.__ENV__?.API_BASE_URL`, which `root.tsx` does not inject yet—`root.tsx` loader must inject sanitized `PUBLIC_API_BASE_URL || VITE_API_BASE_URL` (never container-internal `http://backend:8080`).
5. **6-Plan Modular Execution Split:** Splitting the phase into 6 wave-ordered plans (`05-01` through `05-06`, 3 atomic tasks per plan) prevents bloated plans, eliminates code duplication via centralized primitives, and achieves full coverage of all 15 Phase 5 requirements (`PORT-01..08`, `PORT-10..12`, `CMS-04..07`).

---

## 2. Requirements Matrix

| ID | Description | Architectural Implementation | Target Plan(s) |
|---|---|---|---|
| **PORT-01** | Landing page focus & identity | Hero driven by `SiteSettings`, live pulsing `<StatusBeacon />`, highlights via `<ContentCard />`, CTA cluster. | `05-03`, `05-04` |
| **PORT-02** | About narrative & journey | About split layout + interactive vertical timeline tree with `<ScrollProgressLine />` and mobile reflow. | `05-03` |
| **PORT-03** | Selected projects showcase | Interactive technology/category `<FilterPills />`, search, constrained cover imagery, `viewCount` badge, verified external links. | `05-03`, `05-04`, `05-05` |
| **PORT-04** | Published writing & articles | Search + category filter (`?category=`) backed by PostgreSQL JSONB query, `readingTimeMinutes`, `viewCount`, sticky TOC, `<ShareButtons />`. | `05-03`, `05-04`, `05-05` |
| **PORT-05** | Contact & "Get in Touch" | Live PostgreSQL-backed contact details, social links, copy email, and "Work with Me" inquiry form. | `05-04`, `05-05` |
| **PORT-06** | Responsive & keyboard a11y | Semantic HTML5 landmarks, skip link, `:focus-visible`, focus-trapped `<Dialog>` drawer, 320px–4K reflow, WCAG 2.2 AA contrast across 8 theme pairs. | `05-01`, `05-02`, `05-03`, `05-06` |
| **PORT-07** | Crawlable URLs & direct SSR | Direct-load HTML with title, description, canonical URL, and SSR content before hydration. | `05-03`, `05-06` |
| **PORT-08** | Explicit OpenAPI contract | Updated `contracts/openapi.yaml`, deterministic Postman collection (`deno task postman:sync`), generated `openapi.d.ts`. | `05-04`, `05-05`, `05-06` |
| **PORT-10** | Multi-Theme & Customization | Dark (`#08090C`), Light (`#F8FAFC`), 4 accent presets (`indigo`, `emerald`, `amber`, `violet`), motion & ambient 3D toggles, Zero-FOUC `<head>` script. | `05-01`, `05-02`, `05-04` |
| **PORT-11** | Modern animations & 3D | `motion/react` wrappers (`MotionConfig reducedMotion="user"`), spotlight hover, `<ThreeBackground />` WebGL canvas, CSS kill switches. | `05-02`, `05-03` |
| **PORT-12** | Enterprise SEO & JSON-LD | `seo.ts` (OG, Twitter Cards, XSS-safe Schema.org `Person`, `WebSite`, `TechArticle`, `CreativeWork`), `/sitemap.xml`, `/robots.txt`. | `05-06` |
| **CMS-04** | Published-only public reads | Draft/archived slugs return 404 publicly; PostgreSQL JSONB category pagination fix with exact counts. | `05-03`, `05-04` |
| **CMS-05** | Live Site Settings & Contact | `site_settings` (`V3`), `GET /api/v1/public/settings` + `/contact`, `GET/PUT /api/v1/admin/settings` + CMS editor (`ContactSettingsForm`). | `05-04` |
| **CMS-06** | Visitor Inquiries & Inbox | `visitor_inquiry` (`V4`), honeypot + daily salted SHA-256 IP rate limiter (3/10 min), CMS `InquiryInbox` (`NEW`/`READ`/`REPLIED`/`ARCHIVED`). | `05-05` |
| **CMS-07** | Privacy-safe Analytics | Atomic `view_count` increments on articles & projects, `sessionStorage` dedup, zero PII/cookies, Admin KPI dashboard (`AnalyticsOverview`). | `05-04`, `05-05` |

---

## 3. Architectural Responsibility & Wave Map

```mermaid
flowchart TD
    subgraph Client["Browser / Visitor UI (React 19)"]
        Theme["Zero-FOUC Theme & 4 Accents<br/>(data-theme, data-accent, data-motion, data-ambient)"]
        ThreeJS["ThreeBackground (Client-only Dynamic Import)<br/>Constellation + Wireframe Grid"]
        MotionUI["MotionPrimitives + 12 shadcn/ui Primitives<br/>Zero Markup Duplication"]
        Beacons["View Beacon (sessionStorage dedup)<br/>+ Work-with-Me Inquiry Form"]
    end

    subgraph SSR["Frontend SSR Server (Deno 2 + Vite 6 + RR7)"]
        EnvInit["Sanitized window.__ENV__ + SSR Defaults"]
        SEO["seo.ts (OG, Twitter, Schema.org JSON-LD)"]
        CrawlRoutes["/sitemap.xml & /robots.txt"]
    end

    subgraph Backend["Spring Boot 3.4.3 API (Port 8080)"]
        PublicAPI["Public API (/api/v1/public/**)<br/>- GET /settings, /contact, /profile, /journey, /projects, /articles<br/>- POST /inquiries (Honeypot + IP-Hash Rate Limit)<br/>- POST /articles/{slug}/view & /projects/{slug}/view"]
        AdminAPI["Admin API (/api/v1/admin/**)<br/>- GET/PUT /settings (/contact alias)<br/>- GET/PUT/DELETE /inquiries<br/>- GET /analytics/summary & Content CRUD"]
        Sec["SecurityConfig: OWNER + CSRF on /admin/**<br/>Stateless POST Ignore on Public Inquiries & Views"]
    end

    subgraph DB["PostgreSQL 18"]
        ContentEntry["content_entry (+ view_count, JSONB category index)"]
        SiteSettings["site_settings (V3: branding, meta, contact, theme defaults)"]
        VisitorInquiry["visitor_inquiry (V4: NEW/READ/REPLIED/ARCHIVED)"]
    end

    Client --> SSR
    SSR --> PublicAPI
    Client -->|credentials: omit| PublicAPI
    Client -->|OWNER cookie + X-CSRF-TOKEN| AdminAPI
    PublicAPI --> Sec --> DB
    AdminAPI --> Sec --> DB
```

---

## 4. Technical Stack & Zero-Duplication Architecture

### 4.1 Verified Deno 2 + Vite 6 Imports (`frontend/deno.json`)
- `"tailwindcss": "npm:tailwindcss@^4.3.5"` & `"@tailwindcss/vite": "npm:@tailwindcss/vite@^4.3.5"` — registered in `vite.config.ts` (`plugins: [tailwindcss(), reactRouter()]`).
- `"@tailwindcss/typography": "npm:@tailwindcss/typography@^0.5.20"` — enabled via `@plugin "@tailwindcss/typography";`, isolated from `<CodeBlock>`, `<Callout>`, `<MermaidDiagram>`, and `.markdown-table-wrapper` using `not-prose`.
- `"clsx": "npm:clsx@^2.1.1"`, `"tailwind-merge": "npm:tailwind-merge@^3.7.3"`, `"class-variance-authority": "npm:class-variance-authority@^0.7.1"`.
- `"radix-ui": "npm:radix-ui@^1.8.1"` — unified React 19 compatible primitives (`Slot.Root`, `Dialog`, `Tabs`, `Popover`).
- `"lucide-react": "npm:lucide-react@^1.86.0"`, `"motion": "npm:motion@^14.14.0"` (`motion/react`), `"three": "npm:three@^0.187.0"`, `"@types/three": "npm:@types/three@^0.187.0"`.
- Update `deno.json` `check` task to include `tests/**/*.tsx` so TSX component & route tests are always type-checked in CI.

### 4.2 Eliminating Code Duplication
1. **Unified UI Primitives (`frontend/app/components/ui/`):** 12 centralized primitives (`button`, `card`, `badge`, `input`, `textarea`, `select`, `label`, `dialog`, `tabs`, `alert`, `skeleton`, `popover`) styled strictly through semantic CSS variables mapped via Tailwind `@theme inline`.
2. **Motion & 3D Abstraction (`MotionPrimitives.tsx` & `ThreeBackground.tsx`):** Single shared motion layer (`AnimatedSection`, `StaggerGrid`, `SpotlightCard`, `ScrollProgressLine`, `PageTransition`) respecting `<MotionConfig reducedMotion="user">`, plus dynamically imported `ThreeBackground` (`await import("three")` inside `useEffect` with `isDisposed` unmount guard, `visibilitychange` pause, `webglcontextlost` recovery, `prefers-reduced-motion`/`data-ambient="off"` kill switch, and full WebGL resource disposal).
3. **Shared Composites (`app/components/`):** `SiteHeader`, `SiteFooter`, `PageHeader`, `StatusBeacon`, `ContentCard`, `FilterPills`, `ShareButtons`, `PaginationBar`, `EmptyState`, `ErrorBanner`.
4. **Cleanup of Legacy Duplication:** Remove the stale re-export barrel files under `frontend/src/`, point `tests/public_routes_test.tsx` to `../app/...`, update `deno.json` `fmt.include`, and remove `COPY src/ src/` from `frontend/Dockerfile`. Replace inline SVGs in `CodeBlock.tsx` / `Callout.tsx` and Unicode icons in `MarkdownEditor.tsx` with `lucide-react`.

### 4.3 Dual-Theme Markdown Harmonization
- Remove unlayered `* { margin: 0; padding: 0; }` in `styles.css` (wrap resets in `@layer base`).
- Replace hardcoded dark hexes (`#e2e8f0`, `#0b1120`, `#0d1527`) across `.markdown-body`, Prism `.token.*`, `.code-block-*`, `.callout-*`, `.markdown-table*`, `.mermaid-diagram-wrapper`, and `MarkdownEditor` with semantic CSS variables (`--bg-code`, `--syntax-*`, `--status-*`).
- Upgrade `MermaidDiagram.tsx` with a `MutationObserver` on `data-theme` switching between Mermaid `"dark"` and `"default"` themes dynamically.

---

## 5. Database & Backend Architecture (`V3` & `V4`)

### 5.1 Flyway `V3__site_settings_and_contact.sql` (Plan `05-04`)
```sql
CREATE TABLE site_settings (
    id VARCHAR(64) PRIMARY KEY,
    owner_name VARCHAR(120) NOT NULL,
    role_headline VARCHAR(255) NOT NULL,
    hero_subtitle VARCHAR(255),
    short_bio TEXT,
    seo_tagline VARCHAR(300),
    email VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    availability_status VARCHAR(160) NOT NULL DEFAULT 'Available for select engineering opportunities',
    get_in_touch_heading VARCHAR(160) NOT NULL DEFAULT 'Get in Touch',
    get_in_touch_copy TEXT,
    resume_url VARCHAR(500),
    default_og_image_url VARCHAR(500),
    footer_note VARCHAR(255),
    social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
    default_theme VARCHAR(16) NOT NULL DEFAULT 'dark',
    default_accent VARCHAR(32) NOT NULL DEFAULT 'indigo',
    custom_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(255) NOT NULL DEFAULT 'system',
    CONSTRAINT chk_site_settings_theme CHECK (default_theme IN ('dark', 'light', 'system')),
    CONSTRAINT chk_site_settings_accent CHECK (default_accent IN ('indigo', 'emerald', 'amber', 'violet'))
);

CREATE INDEX idx_content_entry_payload_category
    ON content_entry ((LOWER(payload->>'category')))
    WHERE content_type = 'ARTICLE' AND status = 'PUBLISHED';
```
- **Extended Content DTOs & Pagination Fix:** Add `viewCount`, `category`, `tags`, and `readingTimeMinutes` to `PublicContentDto` (`ContentSummaryDto`, `ProjectDto`, `ArticleDto`) and `AdminContentDto`. Fix `ContentService.listPublicArticles` category filter via a PostgreSQL native query (`LOWER(payload->>'category') = LOWER(:category)`) with explicit SQL `ORDER BY` + matching `countQuery` and unsorted `PageRequest` so pagination counts are accurate.
- **Endpoints:** `GET /api/v1/public/settings`, updated `GET /api/v1/public/contact`, and owner-only `GET/PUT /api/v1/admin/settings` (with `/api/v1/admin/contact` alias).

### 5.2 Flyway `V4__visitor_inquiries_and_views.sql` (Plan `05-05`)
```sql
CREATE TABLE visitor_inquiry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(200),
    inquiry_category VARCHAR(50) NOT NULL DEFAULT 'CONSULTING',
    project_budget VARCHAR(50),
    timeline VARCHAR(50),
    message TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'NEW',
    ip_hash VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_visitor_inquiry_status CHECK (status IN ('NEW', 'READ', 'REPLIED', 'ARCHIVED'))
);
CREATE INDEX idx_visitor_inquiry_status_created ON visitor_inquiry (status, created_at DESC);

ALTER TABLE content_entry ADD COLUMN view_count BIGINT NOT NULL DEFAULT 0;
CREATE INDEX idx_content_entry_view_count ON content_entry (view_count DESC);
```
- **SecurityConfig Stateless POST Rules:** Both `.authorizeHttpRequests` (`permitAll()`) and `.csrf().ignoringRequestMatchers(...)` MUST include `POST /api/v1/public/inquiries`, `/api/v1/public/articles/*/view`, and `/api/v1/public/projects/*/view`.
- **Rate Limiter & Privacy:** Daily rotating SHA-256 IP hash with bounded in-memory sliding-window eviction (3 inquiries / 10 min -> 429 `ProblemDetail`; 30 view beacons / 10 min). Zero cookies or plaintext IPs persisted.
- **Admin Endpoints:** `GET/PUT/DELETE /api/v1/admin/inquiries` + `GET /api/v1/admin/analytics/summary` powering `AnalyticsOverview` & `InquiryInbox`.

---

## 6. Execution Roadmap (`05-01` through `05-06`)

```mermaid
flowchart LR
    P1["05-01 (Wave 1)<br/>Tailwind v4 + Theme Engine + 12 UI Primitives"] --> P2["05-02 (Wave 2)<br/>Motion + Three.js 3D + Composites + Dual-Theme Markdown"]
    P2 --> P3["05-03 (Wave 3)<br/>Public Showcases: /, /about, /journey, /projects, /articles"]
    P3 --> P4["05-04 (Wave 4)<br/>Flyway V3 Settings + DTOs + JSONB Pagination + CMS Settings UI"]
    P4 --> P5["05-05 (Wave 5)<br/>Flyway V4 Inquiries/Views + SecurityConfig + /contact Form + CMS Inbox"]
    P5 --> P6["05-06 (Wave 6)<br/>Enterprise SEO + Sitemap/Robots + Docs Sync + Validation"]
```

---

## 7. Threat Model & Key Risk Mitigations

| Threat / Risk | Component | Mitigation |
|---|---|---|
| **T-05-01 (DOM Injection)** | Zero-FOUC `<head>` script | Strict dictionary allowlists (`{dark:1,light:1}`, `{indigo:1,emerald:1,amber:1,violet:1}`) before writing DOM attributes. |
| **T-05-02 (Inquiry Flood / Bots)** | `POST /api/v1/public/inquiries` | Hidden `websiteUrl` honeypot (silent drop) + bounded daily salted SHA-256 IP rate limiter (3/10 min). |
| **T-05-03 (Docker Host Leak)** | `window.__ENV__.API_BASE_URL` | `root.tsx` reads `PUBLIC_API_BASE_URL || VITE_API_BASE_URL` only (never internal `http://backend:8080`), validated URL scheme, escaped against `</script>`. |
| **T-05-04 (XSS in JSON-LD)** | `seo.ts` | Custom JSON serializer escaping `<` as `\u003c` inside `<script type="application/ld+json">`. |
| **T-05-05 (Privilege Escalation)** | `/api/v1/admin/**` | Session cookie + `ROLE_OWNER` + CSRF validation enforced on all settings, inquiry, and analytics admin endpoints. |
| **T-05-06 (Native Sort SQL Crash)** | `ContentEntryRepository` | Explicit `ORDER BY` in native JSONB SQL + `countQuery` paired with unsorted `PageRequest.of(page, size)`. |

---

## TanStack State Management & UI Customization Research

### 1. Current Baseline Audit
- **Runtime & Deps (`frontend/deno.json`):** Deno 2 (`"nodeModulesDir": "auto"`), React `^19.0.0`, React Router `^7.2.0`, Vite `^6.2.0`.
- **Root & Theme (`frontend/app/root.tsx`, `frontend/app/lib/theme.ts`):** `root.tsx` injects `THEME_INIT_SCRIPT` in `<head>` for Zero-FOUC `data-theme`, `data-accent`, `data-motion`, and `data-ambient` attributes, and wraps `<body>` in `<AppMotionProvider>`. No global `QueryClientProvider` or reactive UI store exists yet.
- **API Layer (`frontend/app/api/`):** `client.ts`, `public.ts`, `owner.ts`, and `openapi.d.ts` provide native `fetch`-based typed operations (`listPublicProjects`, `listPublicArticles`, `getPublicProfile`, etc.) with `credentials: "omit"` for public reads.

### 2. Recommended Packages (Deno 2 + React 19 Compatible)
Add to `frontend/deno.json` `imports`:
- **`@tanstack/react-query` (`npm:@tanstack/react-query@^5.62.0`):** Server/API state, request deduplication, stale-while-revalidate caching, and optimistic mutations for CMS admin flows. v5.62+ is React 19 compatible.
- **`@tanstack/react-store` (`npm:@tanstack/react-store@^0.7.0`):** Lightweight, framework-agnostic reactive store for client UI customization state (`theme`, `accent`, `layoutWidth`: `"standard" | "wide" | "full"`, `motion`, `ambient`). Using `useStore(uiStore, (s) => s.layoutWidth)` subscribes components to fine-grained slices without whole-tree Context re-renders.
- **`@tanstack/react-query-devtools` (`npm:@tanstack/react-query-devtools@^5.62.0`, optional):** Lazy-loaded only in `import.meta.env.DEV`.

### 3. SSR Hydration Pattern (React Router v7 + OpenAPI Client)
1. **Per-Request Server `QueryClient` vs. Client Singleton:**
   - **Server (SSR):** Instantiate `new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } })` **per request** inside React Router v7 `loader`s (never a module-level singleton on the server, which would leak cached data across requests). Prefetch with `await queryClient.prefetchQuery(...)` and return `{ dehydratedState: dehydrate(queryClient) }`.
   - **Client:** Maintain a **browser singleton** `QueryClient` (via `getQueryClient()` / `useState(() => makeQueryClient())` in `root.tsx` `Layout`) so client-side navigations share a persistent cache.
   - **Hydration:** Wrap `<Outlet />` in `<QueryClientProvider client={queryClient}>` and `<HydrationBoundary state={dehydratedState}>` (reading `dehydratedState` from route/root loader data).
2. **OpenAPI Typed Client Integration (`frontend/app/api/`):**
   - Define centralized `queryOptions(...)` factories (e.g., `publicQueries.projects(params)` calling `listPublicProjects(params)` from `app/api/public.ts`).
   - Share the exact same `queryOptions` between `loader` (`queryClient.ensureQueryData(publicQueries.projects(params))`) and components (`useQuery(publicQueries.projects(params))`), preserving `openapi.d.ts` types and `credentials: "omit"`.
3. **UI Store SSR Safety (`@tanstack/react-store`):**
   - Initialize `uiStore` with deterministic SSR-safe defaults (`dark`, `indigo`, `standard`, `auto`, `on`).
   - On client mount, hydrate `uiStore` from `document.documentElement` attributes (`readDomPreferences()` in `app/lib/theme.ts`) so `THEME_INIT_SCRIPT` remains the Zero-FOUC source of truth, and persist subsequent changes to both `localStorage` and `<html>` `data-*` attributes.
