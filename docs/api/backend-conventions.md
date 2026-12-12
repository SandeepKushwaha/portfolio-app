# Backend API conventions

Status: Phase 5 implemented and verified (`V1`–`V6`); authentication is app-managed email/password with a server-side session, PostgreSQL `site_settings` stores owner contact/branding configuration, and public stateless `POST` routes handle rate-limited inquiries and privacy-safe view counters.

## Boundaries

```mermaid
flowchart TD
    REQ["Incoming HTTP Request"] --> CORS["CORS Filter\n(Exact Frontend Origins)"]
    CORS --> CSRF["CSRF Filter\n(Validate X-CSRF-TOKEN; Exempt Stateless Public Inquiries & Views)"]
    CSRF --> ROUTER{"Route Segregation"}

    ROUTER -->|"/api/v1/public/**"| PUB["Public Endpoints\n- Anonymous Access\n- GET: status == PUBLISHED, settings, media\n- POST /inquiries (honeypot + salted IP limit)\n- POST /{articles|projects}/{slug}/view"]
    ROUTER -->|"/api/v1/auth/**"| AUTH["Auth Endpoints\n- GET /csrf (Public Token)\n- POST /login (Session Rotation)\n- GET /session (Session Status)\n- POST /logout (Invalidation)"]
    ROUTER -->|"/api/v1/admin/**"| ADM["Admin CMS Endpoints\n- Requires ROLE_OWNER + CSRF\n- Content CRUD, Settings, Inquiries,\n  Analytics Summary, Media Upload"]
    ROUTER -->|"/api/v1/health/**"| HLTH["Health & Probes\n- Liveness & Readiness"]
```

- Public read routes live under `/api/v1/public`; they return published content, public `site_settings` / `contact`, and stored PNG/JPEG media assets (`nosniff`, immutable cache) only. Stateless public `POST` endpoints are restricted strictly to `/api/v1/public/inquiries`, `/api/v1/public/articles/{slug}/view`, and `/api/v1/public/projects/{slug}/view`.
- Owner CMS routes live under `/api/v1/admin`; every operation requires `ROLE_OWNER` and CSRF validation on unsafe methods.
- Authentication is Spring Security-managed email/password with server-side session (`JSESSIONID`). `/api/v1/auth/csrf`, `/api/v1/auth/login`, `/api/v1/auth/session`, and `/api/v1/auth/logout` are auth/session operations, not CMS CRUD resources.
- Keep controller DTOs separate from JPA entities. PostgreSQL is the source of truth for CMS-managed content (`content_entry`), site configuration (`site_settings`, with `contact/contact.yaml` fallback only), visitor inquiries (`visitor_inquiry`, storing only daily-salted SHA-256 `ip_hash`), and uploaded image metadata (`media_assets`).
- Use `dev.kushwaha.sandeep.portfolio.app` as the Java base package. Keep web controllers, services (`service.impl` for implementations), Spring Data repositories, configuration, filters, DTOs, entities, validation, security, utilities, and exceptions in their matching packages. Spring Data repository interfaces do not need hand-written `impl` classes; do not add a custom security filter unless a concrete protocol requires one.
- Use UUID primary keys for persisted entities (except the singleton `'default'` `site_settings` row) and `string`/`uuid` identifiers in OpenAPI. Schema changes after an applied migration must use a new Flyway migration.
- Public content types: profile/about, journey/experience, projects/work, articles, and general pages. Flexible categories/tags allow future research, lifestyle, and opinion content.

## Resource and publication rules

- Use stable lowercase slugs for human-facing URLs. Slugs are unique per content type and are not reused after publication unless the owner explicitly chooses a redirect policy.
- Content has `DRAFT`, `PUBLISHED`, and `ARCHIVED` states. Public endpoints return only `PUBLISHED`; admin endpoints can inspect all states.
- Publishing sets `publishedAt`; updating an already published item updates `updatedAt` and preserves original publication time unless republished after unpublishing.
- List routes use bounded pagination and deterministic ordering. Default page size 20, maximum 100; order by `publishedAt DESC, id DESC` for articles and explicit owner-managed `sortOrder ASC, id ASC` for profile/project/experience collections.
- Avoid exposing internal database IDs when slug or stable public identifier suffices. Never expose owner identity, draft fields, access tokens, database metadata, or internal error detail.
- Markdown is stored as source text and rendered/sanitized at a defined boundary. Raw HTML is disabled or sanitized with a maintained allowlist before public rendering.

## HTTP behavior

```mermaid
flowchart TD
    EXC["Application Exception Raised"] --> HANDLER["GlobalExceptionHandler\n(@RestControllerAdvice)"]

    HANDLER --> DTO{"Exception Classification"}
    DTO -->|MethodArgumentNotValid| E400["400 Bad Request\nRFC 7807 ProblemDetail\ncode: 'VALIDATION_FAILED'\nerrors: [{field, message}]"]
    DTO -->|HttpMessageNotReadable| E400M["400 Bad Request\nRFC 7807 ProblemDetail\ncode: 'MALFORMED_REQUEST'\ndetail: 'Malformed JSON or invalid field'"]
    DTO -->|BadCredentialsException| E401["401 Unauthorized\nRFC 7807 ProblemDetail\ncode: 'UNAUTHORIZED'\ndetail: 'Invalid credentials'"]
    DTO -->|AccessDeniedException| E403["403 Forbidden\nRFC 7807 ProblemDetail\ncode: 'FORBIDDEN'\ndetail: 'Access denied'"]
    DTO -->|ResourceNotFoundException| E404["404 Not Found\nRFC 7807 ProblemDetail\ncode: 'NOT_FOUND'\ndetail: 'Resource not found'"]
    DTO -->|DataIntegrityViolation| E409["409 Conflict\nRFC 7807 ProblemDetail\ncode: 'CONFLICT'\ndetail: 'Slug or constraint conflict'"]
    DTO -->|MaxUploadSizeExceededException| E413["413 Payload Too Large\nRFC 7807 ProblemDetail\ncode: 'PAYLOAD_TOO_LARGE'\ndetail: 'Uploaded media exceeds 5 MB limit'"]
    DTO -->|RateLimitExceeded| E429["429 Too Many Requests\nRFC 7807 ProblemDetail\nstatus: 429\ndetail: 'Too many inquiries submitted'"]
    DTO -->|Generic Exception| E500["500 Internal Server Error\nRFC 7807 ProblemDetail\ncode: 'INTERNAL_ERROR'\ndetail: 'An unexpected error occurred'"]
```

- Keep the `/api/v1` prefix until a breaking API requires `/api/v2`; document additive changes.
- Use `application/problem+json` for errors with `type`, `title`, `status`, `detail` (safe and user-facing), `instance`, stable `code`, and `requestId` extension. Do not return exception names, stack traces, SQL, or provider responses.
- Validation errors use 400 with field-level safe messages; unauthenticated admin requests use 401; authenticated non-owner requests use 403; missing resources use 404; duplicate slug/state conflicts use 409; unexpected failures use generic 500.
- Create returns 201 and `Location`; update returns 200 with representation or 204 consistently; delete returns 204. Publishing/unpublishing is an explicit state transition and audited.
- Public published GETs may use ETags and cache headers. Admin APIs and drafts use `Cache-Control: no-store`; public cache invalidation behavior must be defined when publishing changes content.
- Admin writes require the `OWNER` role and CSRF defenses because v1 uses session cookies. There is no public registration or public admin role.
- Google OIDC, JWT bearer tokens, and assistant/editor roles are future capabilities only after local validation succeeds and an additional editor is actually needed.

## Security and deployment assumptions

See [backend security model](../.planning/phases/02-backend-platform/SECURITY.md). CORS is restricted to exact frontend origins. Health checks expose only minimal state. Secrets are provided through the chosen runtime secret store, never source files or image layers.
