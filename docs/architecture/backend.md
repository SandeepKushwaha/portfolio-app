# Backend architecture and request flows

**Status:** Phase 5 implemented and verified (`V1`–`V6` Flyway migrations). The Spring Boot 3.4.3 service implements public portfolio reads, PostgreSQL-backed `site_settings`, rate-limited/honeypot visitor inquiries, privacy-safe view counters, owner-only PNG/JPEG media upload and public delivery, and CMS lifecycle endpoints synchronized with `contracts/openapi.yaml`.

## Architecture decisions

- The Spring Boot service owns the public portfolio API and private owner CMS API.
- PostgreSQL stores CMS-managed profile/about, pages, journey/experience, projects/work, articles (`content_entry` including `view_count`), site settings/contact/branding (`site_settings`), visitor inquiries (`visitor_inquiry`), and uploaded media metadata (`media_assets`). Bundled `contact/contact.yaml` serves only as an initial fallback when `site_settings` has not been seeded or read from DB.
- Public API requests are anonymous (`credentials: "omit"`) and can see `PUBLISHED` records only. Stateless public `POST` endpoints exist strictly for visitor inquiry submission (`POST /api/v1/public/inquiries` with honeypot + daily-salted SHA-256 IP rate limiting) and session-deduped view counters (`POST /api/v1/public/{articles|projects}/{slug}/view`). CMS operations require the single `ROLE_OWNER` account.
- Authentication uses application-managed email/password (`BCryptPasswordEncoder(12)`) and a server-side `HttpOnly` session cookie with `CookieCsrfTokenRepository` + `SpaCsrfTokenFilter`. Spring Security's filter chain handles authentication, authorization, CSRF, session fixation protection, and CORS.
- Google sign-in, JWT, assistant/editor accounts, and multi-user role management remain future options after local success and a real collaborator need.
- Local development runs Spring Boot, React/Deno SSR, and PostgreSQL with Docker Compose (`infra/compose.yaml`), including a named `portfolio_media` volume for uploaded assets. Production hosting is selected only after Phase 6/7 quality/recovery checks pass.

## System context

```mermaid
flowchart LR
  Visitor[Public visitor browser] -->|anonymous HTTPS GET / stateless POST| React[React 19 + Deno SSR]
  Owner[Owner browser] -->|session + CSRF| ReactAdmin[React CMS]
  React -->|/api/v1/public/*| API[Spring Boot API]
  ReactAdmin -->|/api/v1/auth/* and /api/v1/admin/*| API
  API --> SEC[Spring Security filter chain]
  SEC --> APP[Controllers, validation, services]
  APP --> PG[("PostgreSQL 18\ncontent, settings, inquiries, media")]
  APP --> VOL[("Named Media Volume\nopaque UUID PNG/JPEG")]
  APP -. fallback only .-> YAML[contact/contact.yaml]
  GH[GitHub Actions] -->|PR checks, separate image builds| IMG[Backend API + Deno SSR OCI images]
  IMG -. deploy only after quality/host gate .-> HOST[Chosen container host]
  HOST --> API
  HOST --> React
  HOST --> PG
```

The frontend owns presentation and visitor/editor interactions. The backend owns content persistence, publication rules, input validation, inquiry anti-spam/rate limiting, media sanitization, authorization, and API errors. OpenAPI (`contracts/openapi.yaml`) is the shared boundary; frontend work consumes generated contract types instead of depending on JPA/entity shapes.

## API surface

The shared contract is [contracts/openapi.yaml](../../contracts/openapi.yaml) (synced deterministically to [portfolio-backend.postman_collection.json](../../contracts/postman/portfolio-backend.postman_collection.json)). It is organized into four route groups:

| Route | Access | Purpose |
|---|---|---|
| `GET /api/v1/health`, `/api/v1/health/ready` | Public | Liveness and PostgreSQL/Flyway readiness probes |
| `GET /api/v1/public/profile`, `/contact`, `/settings` | Public | Published profile and PostgreSQL `site_settings` (branding, presence, contact, theme defaults) |
| `GET /api/v1/public/journey`, `/projects`, `/articles` | Public | Published collections with server JSONB category filtering and exact pagination |
| `GET /api/v1/public/articles/{slug}`, `/pages/{slug}` | Public | Published article/page detail (draft/archived return 404) |
| `POST /api/v1/public/inquiries` | Public (stateless, rate-limited) | Submit visitor "Work with Me" inquiry with honeypot & daily-salted SHA-256 IP rate limit (3 / 10 min) |
| `POST /api/v1/public/{articles\|projects}/{slug}/view` | Public (stateless) | Atomic `view_count` increment strictly on `PUBLISHED` entries |
| `GET /api/v1/public/media/{id}` | Public | Serve stored PNG/JPEG bytes with `nosniff` and 365-day immutable cache |
| `GET /api/v1/auth/csrf`, `POST /login`, `GET /session`, `POST /logout` | Public / Owner session | CSRF token issuance and owner session lifecycle |
| `/api/v1/admin/{contentType}` & `/{id}`, `/publish`, `/unpublish` | Owner session + CSRF | List/create/update/publish/unpublish/archive CMS content (`articles`, `projects`, `experience`, `pages`, `profile`) |
| `GET/PUT /api/v1/admin/settings` (`/admin/contact` alias) | Owner session + CSRF | Read and update PostgreSQL `site_settings` (contact, presence, SEO, theme, branding) |
| `GET/PUT/DELETE /api/v1/admin/inquiries*`, `GET /admin/analytics/summary` | Owner session + CSRF | Triage visitor inquiries (`NEW`/`READ`/`REPLIED`/`ARCHIVED`) and read portfolio analytics KPIs |
| `POST /api/v1/admin/media/upload` | Owner session + CSRF | Upload PNG/JPEG (max 5 MB), decode/re-encode to opaque UUID file, store metadata |

All public content reads filter to `PUBLISHED` in the service/repository query. A draft slug returns 404 publicly so draft existence is not disclosed. Admin responses may include drafts and editorial metadata, and use `Cache-Control: no-store`.

### CMS content lifecycle

```mermaid
stateDiagram-v2
  [*] --> DRAFT: owner creates
  DRAFT --> PUBLISHED: owner publishes valid content
  PUBLISHED --> DRAFT: owner unpublishes
  DRAFT --> ARCHIVED: owner archives
  PUBLISHED --> ARCHIVED: owner archives
  ARCHIVED --> DRAFT: owner restores
```

### Database Entity-Relationship Diagram (ERD)

All entities use PostgreSQL 18 UUID primary keys (`gen_random_uuid()`, except the singleton `site_settings` configuration key `'default'`) and strict check constraints across Flyway migrations `V1`–`V6`:

```mermaid
erDiagram
    OWNER_ACCOUNT {
        uuid id PK "Primary Key"
        string email UK "Unique Email"
        string password_hash "BCrypt Hash (12 rounds)"
        string display_name "Owner Name"
        timestamp created_at "Creation Timestamp"
        timestamp updated_at "Update Timestamp"
    }

    CONTENT_ENTRY {
        uuid id PK "Primary Key"
        string content_type "ARTICLE, PROJECT, JOURNEY, PROFILE, PAGE"
        string slug "Unique per content_type"
        string status "DRAFT, PUBLISHED, ARCHIVED"
        string title "Entry Title"
        jsonb payload "Structured Content Attributes"
        bigint view_count "Atomic View Counter (V4)"
        int sort_order "Display Ordering Index"
        timestamp published_at "Publication Timestamp"
        timestamp created_at "Audit Creation"
        timestamp updated_at "Audit Last Update"
        string created_by "Audit Actor"
        string updated_by "Audit Actor"
    }

    SITE_SETTINGS {
        string id PK "Singleton Key ('default')"
        string owner_name "Owner Display Name"
        string role_headline "Primary Headline"
        string email "Public Contact Email"
        boolean is_available "Live Availability Flag"
        string default_theme "dark | light"
        string default_accent "indigo | emerald | amber | violet"
        string avatar_url "Profile Avatar URL (V5)"
        string cover_image_url "Hero Cover URL (V5)"
        string logo_url "Header Logo URL (V5)"
        string site_title "Custom Brand Title (V5)"
        jsonb social_links "Validated External Links"
        jsonb custom_meta "Extensible Metadata"
        timestamp updated_at "Audit Last Update"
    }

    VISITOR_INQUIRY {
        uuid id PK "Primary Key (V4)"
        string name "Requester Name"
        string email "Requester Email"
        string subject "Inquiry Subject"
        string inquiry_category "Inquiry Type"
        text message "Inquiry Message"
        string status "NEW, READ, REPLIED, ARCHIVED"
        string ip_hash "Daily UTC-Salted SHA-256"
        timestamp created_at "Submission Timestamp"
    }

    MEDIA_ASSETS {
        uuid id PK "Primary Key (V6)"
        string storage_key UK "Opaque UUID Filename"
        string content_type "image/png | image/jpeg"
        bigint size_bytes "1 .. 5242880 Bytes"
        timestamp created_at "Upload Timestamp"
        string created_by "Owner Actor"
    }
```

### Package & Layered Application Architecture

All backend classes are strictly categorized under the base package `dev.kushwaha.sandeep.portfolio.app`:

```mermaid
flowchart TD
    subgraph WebLayer["Controller Layer (dev.kushwaha.sandeep.portfolio.app.controller)"]
        PUB_C["PublicContentController\n(/api/v1/public/**)"]
        PUB_I["PublicInquiryController\n(POST /api/v1/public/inquiries)"]
        ADM_C["AdminContentController\n(/api/v1/admin/{contentType})"]
        ADM_S["AdminSettingsController\n(/api/v1/admin/settings)"]
        ADM_I["AdminInquiryController\n(/api/v1/admin/inquiries)"]
        ADM_A["AdminAnalyticsController\n(/api/v1/admin/analytics/summary)"]
        MED_C["MediaController\n(/admin/media/upload, /public/media/{id})"]
        AUTH_C["AuthController & CsrfController\n(/api/v1/auth/**)"]
        HLTH_C["HealthController\n(/api/v1/health/**)"]
    end

    subgraph SecurityLayer["Security & Filters (security / filter)"]
        SEC_CFG["SecurityConfig\n(BCrypt, Session Fixation, Stateless Public POSTs, Role Checks)"]
        CSRF_F["SpaCsrfTokenFilter\n(CookieCsrfTokenRepository)"]
    end

    subgraph ServiceLayer["Service Layer (service / service.impl)"]
        AUTH_S["AuthService / AuthServiceImpl"]
        CONT_S["ContentService\n(CMS Lifecycle, JSONB Pagination, Published Projections)"]
        SET_S["SiteSettingsService / SiteSettingsServiceImpl"]
        INQ_S["VisitorInquiryService / VisitorInquiryServiceImpl\n(Honeypot, Salted IP Rate Limit, Analytics)"]
        BOOT_CMD["OwnerBootstrapCommand\n(One-Time CLI Provisioning)"]
    end

    subgraph RepoLayer["Repository Layer (repository)"]
        OWN_R["OwnerAccountRepository"]
        CONT_R["ContentEntryRepository"]
        SET_R["SiteSettingsRepository"]
        INQ_R["VisitorInquiryRepository"]
        MED_R["MediaAssetRepository"]
    end

    subgraph EntityLayer["Entity Layer & Storage (entity / PostgreSQL 18 / Media Volume)"]
        ENTITIES["OwnerAccount, ContentEntry, SiteSettingsEntity,\nVisitorInquiryEntity, MediaAssetEntity"]
        PG_DB[("PostgreSQL 18 Database\n'portfolio-sandeep'")]
        MEDIA_FS[("Media Storage Directory\n(app.media.storage-path)")]
    end

    subgraph DtoValidation["DTO, Validation & Exceptions (dto / validation / exception)"]
        DTOS["DTO Records\n(PublicContentDto, AdminContentDto, SiteSettingsDto,\nVisitorInquiryDto, AdminAnalyticsSummaryDto)"]
        VAL["Validation\n(@ValidSlug, Safe URL & Dimension Bounds)"]
        EXC["GlobalExceptionHandler\n(RFC 7807 ProblemDetail incl. 413 / 429)"]
    end

    WebLayer --> SecurityLayer
    WebLayer --> DtoValidation
    WebLayer --> ServiceLayer
    ServiceLayer --> RepoLayer
    RepoLayer --> EntityLayer
    EntityLayer --> PG_DB
    MED_C --> MEDIA_FS
```

The data model shares common content identity and publication fields (ID, type, slug, title, summary, status, ordering, `view_count`, created/updated/published timestamps, audit actor), with type-specific fields stored in `payload`. Uploaded media metadata is stored in PostgreSQL (`media_assets`) while opaque files live under `app.media.storage-path` mounted from the named Docker volume `portfolio_media`. Uploads are limited to raster PNG and JPEG (max 5 MB); the backend validates magic bytes, enforces `ImageReader` dimension/pixel limits before decode, and re-encodes image bytes before storage, rejecting SVG/active formats and stripping embedded metadata. Public media uses UUID URLs, `X-Content-Type-Options: nosniff`, `inline` disposition, and 365-day immutable cache headers. Back up the media volume together with the database; restoring only one leaves CMS image references incomplete.

```mermaid
sequenceDiagram
  participant Owner as Owner CMS
  participant API as Spring Boot API
  participant DB as PostgreSQL metadata
  participant FS as Media volume
  Owner->>API: POST multipart with session + CSRF
  API->>API: Check 5 MB limit, PNG/JPEG signature, ImageReader bounds, re-encode
  API->>FS: Write opaque UUID file
  API->>DB: Persist media_assets metadata
  API-->>Owner: 201 {id, url, contentType, sizeBytes}
  Owner->>API: GET /api/v1/public/media/{id}
  API->>DB: Resolve metadata
  API->>FS: Read opaque file
  API-->>Owner: Image bytes + nosniff + immutable cache
```

## Request and consumption flows

### Public visitor reads content & submits inquiries

1. React requests `/api/v1/public/...` URLs without credentials (`credentials: "omit"`).
2. Spring Security permits public `GET` routes plus stateless `POST /api/v1/public/inquiries` and `POST /api/v1/public/{articles|projects}/{slug}/view`; all unlisted routes remain denied.
3. The application reads published content and `site_settings` from PostgreSQL (falling back to `contact/contact.yaml` only if settings are unavailable).
4. `VisitorInquiryServiceImpl` silently drops honeypot-populated (`websiteUrl`) submissions and rate-limits real submissions (`3` inquiries per `10` minutes per UTC-daily-salted SHA-256 IP hash -> HTTP `429 ProblemDetail`), without storing plaintext visitor IPs.
5. View-counter `POST`s atomically increment `content_entry.view_count` strictly when `status = 'PUBLISHED'` (returning `404` otherwise), with zero tracking cookies.

### Owner login

1. CMS client calls `GET /api/v1/auth/csrf` and retains the CSRF token/header name.
2. Client submits email/password to `POST /api/v1/auth/login` with the CSRF header and credentialed request enabled.
3. Spring Security checks the adaptive password hash, applies login throttling, establishes a server-side session, rotates the session ID, and issues a Secure/HttpOnly cookie.
4. CMS client calls `GET /api/v1/auth/session` to confirm signed-in status and owner role.
5. `POST /api/v1/auth/logout` invalidates the session and requires CSRF protection.

There is no public registration route. The first owner is provisioned through a one-time operator/bootstrap path with no default credential. Password reset is deferred until its delivery and recovery policy is approved.

### Owner edits and publishes content

1. CMS client includes the session cookie and current CSRF token on every write.
2. Spring Security authenticates the session and checks the `OWNER` authority before controller handling.
3. Request DTO validation enforces required fields, string/body limits, slug rules, and valid state transitions.
4. Application service writes to PostgreSQL through repository transactions and records an audit event.
5. A draft remains private. Publishing validates required public fields, sets publication metadata, and updates cache validators. Unpublishing immediately removes the record from public queries.
6. Errors use safe `application/problem+json`; no SQL, stack traces, password details, or secrets are returned.

## React/Deno API consumption

- Generate or maintain a typed client from `contracts/openapi.yaml` when frontend scaffolding begins. Avoid copying response interfaces independently into components.
- Public requests use the public route group, no auth requirement, and handle 404/empty/pagination/error states.
- Authenticated requests use `credentials: "include"`, exact-origin credentialed CORS, and the CSRF token/header from `/api/v1/auth/csrf` on login and state-changing requests.
- Admin screens consume only `/api/v1/admin/**`; do not call admin endpoints from public page components or show draft data in public routes.
- Cache public published GETs according to `ETag`/cache headers. Do not cache session, admin, draft, or auth responses.
- Display field validation errors from Problem Details without exposing server internals.

## Spring Security filter and authorization flow

1. Servlet request enters the framework-managed Spring Security filter chain.
2. CSRF filter validates unsafe browser methods using the session's CSRF token.
3. Authentication filter handles login/session authentication using Spring's standard components and password encoder.
4. Authorization rules allow public reads, require `OWNER` for `/api/v1/admin/**`, allow only defined auth/health routes, and deny all else.
5. Controllers never implement security decisions alone; service-layer checks protect publication and owner-only operations as defense in depth.

Exact route matrix and threats are documented in [SECURITY.md](../../.planning/phases/02-backend-platform/SECURITY.md). CORS only controls browser cross-origin behavior and does not replace authorization.

## Local and production infrastructure flow

```mermaid
flowchart TB
  subgraph Local[Local development]
    Deno[Deno React dev server] -->|exact local origin, credentials| API[Spring Boot container]
    API -->|private Compose network| DB[("PostgreSQL container + named volume")]
  end
  PR[GitHub pull request] --> CI[CI: build, contract, DB/security checks, scans]
  CI --> Main[Protected main / reviewed release]
  Main --> Build[Build backend + frontend images by commit SHA]
  Build --> Gate{Phase 3 local + Phase 6 quality/recovery passed?}
  Gate -->|No| Hold[Do not choose hosting yet]
  Gate -->|Yes| HostChoice{Owner chooses host and registry}
  HostChoice --> Deploy[Protected environment deployment]
  Deploy --> Run[Spring Boot + managed/private PostgreSQL]
```

Local Compose starts PostgreSQL with a health check, then the backend runs migrations and reports readiness. During development, the frontend Deno server runs separately from the API/database Compose stack. PostgreSQL has no public production port. CI builds frontend and backend images independently from the same root Git commit; provider-specific deployment, domain/TLS, secrets, backups, and rollback are gated until local verification succeeds and the owner selects a target. See [frontend architecture](frontend.md) and [monorepo delivery](../deployment/application-delivery.md).

## Related design documents

- [API conventions](../api/backend-conventions.md)
- [Security model](../../.planning/phases/02-backend-platform/SECURITY.md)
- [Phase 3 implementation research](../../.planning/phases/03-backend-service/03-RESEARCH.md)
- [Phase 3 implementation context](../../.planning/phases/03-backend-service/CONTEXT.md)
- [Local development setup](../development-setup.md)
- [GitHub delivery plan](../deployment/backend-delivery.md)
- [Frontend architecture and SSR/API flow](frontend.md)
- [Monorepo Git/CI/container delivery](../deployment/application-delivery.md)
- [Backend GSD implementation plan](../../.planning/phases/03-backend-service/03-01-PLAN.md)
- [Phase 3 research and validation matrix](../../.planning/phases/03-backend-service/03-RESEARCH.md) · [03-VALIDATION.md](../../.planning/phases/03-backend-service/03-VALIDATION.md)
- [Frontend/API integration research](../../.planning/phases/04-frontend-integration/04-RESEARCH.md) · [plan sequence](../../.planning/phases/04-frontend-integration/04-01-PLAN.md)
- [Quality and launch research](../../.planning/phases/06-quality-launch/06-RESEARCH.md) · [quality plan](../../.planning/phases/06-quality-launch/06-01-PLAN.md) · [hosting decision](../../.planning/phases/06-quality-launch/06-02-PLAN.md) · [staging/release plan](../../.planning/phases/06-quality-launch/06-03-PLAN.md)
