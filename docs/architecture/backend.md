# Backend architecture and request flows

**Status:** design baseline, before API implementation. The initial OpenAPI contract is a draft; content fields and media handling need review before the implementation phase.

## Architecture decisions

- The Spring Boot service owns the public portfolio API and private owner CMS API.
- PostgreSQL stores CMS-managed profile/about, pages, journey/experience, projects/work, and articles. Public contact details are read from version-controlled Markdown/YAML and served through the public API. V1 does not accept contact form submissions.
- Public API requests are anonymous and can see published records only. CMS operations require the single owner account.
- V1 login uses application-managed email/password and a server-side session cookie. Spring Security's filter chain handles authentication, authorization, CSRF, session management, and security headers. No custom auth filter or JWT is planned for v1.
- Google sign-in, JWT, assistant/editor accounts, and multi-user role management are future options after local success and a real collaborator need.
- Local development runs Spring Boot and PostgreSQL with Docker Compose. Production hosting is selected only after Phase 3 local backend acceptance and Phase 6 whole-application quality/recovery evidence pass.

## System context

```mermaid
flowchart LR
  Visitor[Public visitor browser] -->|anonymous HTTPS GET| React[React public site]
  Owner[Owner browser] -->|session + CSRF| ReactAdmin[React CMS]
  React -->|/api/v1/public/*| API[Spring Boot API]
  ReactAdmin -->|/api/v1/auth/* and /api/v1/admin/*| API
  API --> SEC[Spring Security filter chain]
  SEC --> APP[Controllers, validation, services]
  APP --> PG[("PostgreSQL CMS content")]
  APP --> YAML[Markdown/YAML contact content]
  GH[GitHub Actions] -->|PR checks, separate image builds| IMG[Backend API + Deno SSR OCI images]
  IMG -. deploy only after local checks + host choice .-> HOST[Chosen container host]
  HOST --> API
  HOST --> React
  HOST --> PG
```

The frontend owns presentation and visitor/editor interactions. The backend owns content persistence, publication rules, input validation, authorization, and API errors. OpenAPI is the shared boundary; frontend work should consume the contract instead of depending on JPA/entity shapes.

## API surface planned

The draft contract is [contracts/openapi.yaml](../../contracts/openapi.yaml). It is organized into three route groups:

| Route | Access | Purpose |
|---|---|---|
| `GET /api/v1/public/profile` | Public | Profile and about summary |
| `GET /api/v1/public/contact` | Public | Public contact details loaded from Markdown/YAML |
| `GET /api/v1/public/journey` | Public | Published journey and experience entries |
| `GET /api/v1/public/projects` | Public | Published work/project summaries |
| `GET /api/v1/public/articles` | Public | Published article index, paginated and filterable by category |
| `GET /api/v1/public/articles/{slug}` | Public | Published article detail |
| `GET /api/v1/public/pages/{slug}` | Public | Other published content pages |
| `GET /api/v1/auth/csrf` | Public | Obtain CSRF token/header name before login or writes |
| `POST /api/v1/auth/login` | Public with CSRF | Authenticate owner email/password and establish session |
| `GET /api/v1/auth/session` | Owner session | Read current authenticated owner status |
| `POST /api/v1/auth/logout` | Owner session + CSRF | Invalidate the current session |
| `/api/v1/admin/{contentType}` | Owner session + CSRF for writes | List/create profile, pages, experience, projects, and article content |
| `/api/v1/admin/{contentType}/{id}` | Owner session + CSRF for writes | Read/update/archive CMS content |
| `/api/v1/admin/{contentType}/{id}/publish` | Owner session + CSRF | Publish a validated draft |
| `/api/v1/admin/{contentType}/{id}/unpublish` | Owner session + CSRF | Return published content to draft |

All public reads filter to `PUBLISHED` in the service/repository query. A draft slug returns 404 publicly so draft existence is not disclosed. Admin responses may include drafts and editorial metadata, but are never cacheable by shared proxies.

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

Both tables use PostgreSQL 18 UUID primary keys (`gen_random_uuid()`) and strict check constraints:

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
        int sort_order "Display Ordering Index"
        timestamp published_at "Publication Timestamp"
        timestamp created_at "Audit Creation"
        timestamp updated_at "Audit Last Update"
        string created_by "Audit Actor"
        string updated_by "Audit Actor"
    }
```

### Package & Layered Application Architecture

All backend classes are strictly categorized under the base package `dev.kushwaha.sandeep.portfolio.app`:

```mermaid
flowchart TD
    subgraph WebLayer["Controller Layer (dev.kushwaha.sandeep.portfolio.app.controller)"]
        PUB_C["PublicContentController\n(/api/v1/public/**)"]
        ADM_C["AdminContentController\n(/api/v1/admin/**)"]
        AUTH_C["AuthController\n(/api/v1/auth/**)"]
        CSRF_C["CsrfController\n(/api/v1/auth/csrf)"]
        HLTH_C["HealthController\n(/api/v1/health/**)"]
    end

    subgraph SecurityLayer["Security & Filters (security / filter)"]
        SEC_CFG["SecurityConfig\n(BCrypt, Session Fixation, Role Checks)"]
        CSRF_F["SpaCsrfTokenFilter\n(CookieCsrfTokenRepository)"]
    end

    subgraph ServiceLayer["Service Layer (service / service.impl)"]
        AUTH_S["AuthService / AuthServiceImpl"]
        CONT_S["ContentService\n(CMS Lifecycle & Published Projections)"]
        BOOT_CMD["OwnerBootstrapCommand\n(One-Time CLI Provisioning)"]
    end

    subgraph RepoLayer["Repository Layer (repository)"]
        OWN_R["OwnerAccountRepository\n(Spring Data JPA)"]
        CONT_R["ContentEntryRepository\n(Spring Data JPA)"]
    end

    subgraph EntityLayer["Entity Layer & Database (entity / PostgreSQL 18)"]
        OWN_E["OwnerAccount Entity\n(UUID PK)"]
        CONT_E["ContentEntry Entity\n(UUID PK)"]
        PG_DB[("PostgreSQL 18 Database\n'portfolio-sandeep'")]
    end

    subgraph DtoValidation["DTO, Validation & Exceptions (dto / validation / exception)"]
        DTOS["DTO Records\n(PublicContentDto, AdminContentDto, ContentInput)"]
        VAL["Validation\n(@ValidSlug, JSON limits)"]
        EXC["GlobalExceptionHandler\n(RFC 7807 ProblemDetail)"]
    end

    WebLayer --> SecurityLayer
    WebLayer --> DtoValidation
    WebLayer --> ServiceLayer
    ServiceLayer --> RepoLayer
    RepoLayer --> EntityLayer
    EntityLayer --> PG_DB
```

The data model will have a common content identity and publication fields (ID, type, slug, title, summary, status, ordering, created/updated/published timestamps, audit actor), with type-specific fields for article/project/experience/profile/page. Uploaded media metadata is stored in PostgreSQL while opaque files live under a configurable path mounted from a named Docker volume. Uploads are limited to raster PNG and JPEG; the backend decodes and re-encodes image bytes before storage, which rejects active formats such as SVG and strips embedded metadata. Public media uses UUID URLs, `nosniff`, and immutable cache headers. Back up the media volume together with the database; restoring only one leaves CMS image references incomplete.

```mermaid
sequenceDiagram
  participant Owner as Owner CMS
  participant API as Spring Boot API
  participant DB as PostgreSQL metadata
  participant FS as Media volume
  Owner->>API: POST multipart with session + CSRF
  API->>API: Bound size, validate PNG/JPEG, decode and re-encode
  API->>FS: Write opaque UUID file
  API->>DB: Persist media metadata
  API-->>Owner: 201 URL, media type, byte count
  Owner->>API: GET public media UUID
  API->>DB: Resolve metadata
  API->>FS: Read opaque file
  API-->>Owner: Image bytes + nosniff + immutable cache
```

Contact data is a separate content source. Example shape, with placeholders only:

```yaml
email: owner@example.invalid
location: ""
availability: ""
links: []
```

The contact source is bundled/read by the backend and exposed as a typed JSON response. Do not put personal values in examples or accept submissions until privacy, retention, delivery, and anti-spam requirements are agreed.

## Request and consumption flows

### Public visitor reads content

1. React requests a `/api/v1/public/...` URL without credentials.
2. Spring Security allows the intended public GET route; every other unlisted route remains denied.
3. The application reads published content from PostgreSQL, or reads the contact YAML resource.
4. The service maps data to public DTOs, omitting drafts, owner data, and internal fields.
5. The API returns JSON, stable slugs, pagination metadata, and safe cache headers/ETags where appropriate.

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
