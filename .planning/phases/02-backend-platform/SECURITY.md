# Backend security model and threat register

Status: planning baseline. V1 uses application-managed email/password with a single owner account and server-side session. Future multi-user identity is deferred.

## Security objectives

1. Anyone can read intentionally published portfolio content.
2. Only the owner can read drafts or create/edit/publish/archive CMS content.
3. The database, identity credentials, secrets, and operational endpoints are not exposed to public clients.
4. Content rendering cannot turn stored Markdown into script execution.
5. Local development and GitHub automation use separate credentials from production.

## Route policy

| Route group | Anonymous visitor | Authenticated owner | Policy |
|---|---:|---:|---|
| `GET /api/v1/public/**` | Allow | Allow | Published content only; validate query bounds; cache only safe published responses |
| `GET /api/v1/admin/**` | Deny (401) | Allow | No drafts or editorial metadata to public users |
| `POST/PUT/PATCH/DELETE /api/v1/admin/**` | Deny (401) | Allow | Owner role required; CSRF required with browser session cookies; validate body/size/state transition |
| `GET /api/v1/auth/csrf` | Allow | Allow | Returns CSRF token/header name only; no authentication data |
| `/api/v1/auth/login`, `/api/v1/auth/session`, `/api/v1/auth/logout` | Login only | Session state/logout | Spring Security-owned login flow, CSRF protection, generic login failures |
| `GET /actuator/health` or platform probe route | Minimal health only | Minimal health only | No env/config/beans/loggers/heapdump; health response reveals no secrets/dependency details |
| Any unlisted route | Deny | Deny | Explicit deny-by-default fallback |

No contact submission endpoint is specified. Contact details are maintained in Markdown/YAML and exposed as public content. If a form is added later, treat it as a separate anonymous write flow with abuse controls, data minimization, consent/retention decisions, and no PII in logs.

## Authentication and filters

- Use application-managed email/password for the single owner in v1. Disable public sign-up. Bootstrap the first owner through a one-time setup operation or controlled migration/CLI path; never ship a default credential.
- Use Spring Security `PasswordEncoder` with a current adaptive one-way hashing algorithm, tuned on the target hardware; never store plaintext/reversible passwords. Add login throttling, generic failure responses, and audit metadata that excludes credentials.
- Use server-side sessions with `Secure`, `HttpOnly`, and appropriate `SameSite` cookie attributes. Keep CSRF protection for every state-changing CMS operation and logout. Do not store JWTs/session tokens in browser localStorage.
- Configure Spring Security `SecurityFilterChain` with explicit public, admin, login/session/logout, health, and deny-all rules. Use framework-provided authentication, session, and CSRF filters. Do not create a custom authentication/token filter.
- Apply session fixation protection, bounded session lifetime, secure logout/invalidation, exact CORS origin allowlist, and TLS in production. Session/cookie/CORS implementation must match local and eventual production frontend/backend origins.
- Google OIDC, JWT access tokens, assistant accounts, and multiple CMS roles are deferred until local v1 checks pass and a real collaborator use case exists. At that checkpoint, define role mapping, invitation/revocation, and whether the browser/API split justifies tokens.

## Threat register

| Threat | Mitigation | Verification planned |
|---|---|---|
| Anonymous user accesses drafts/admin writes | Route matrix, owner role checks, deny-by-default chain | Anonymous requests get 401; non-owner gets 403; public list/detail omit drafts |
| Session theft or fixation | TLS, secure cookie flags, rotation on authentication, idle/absolute expiry, logout invalidation | Inspect cookie attributes; verify session ID changes on login and is invalidated on logout |
| CSRF against CMS writes | Spring CSRF token on state-changing requests when cookie-authenticated | Missing/invalid token is rejected for create/update/publish/delete/logout |
| XSS from CMS Markdown | Disable or sanitize raw HTML; render with maintained sanitizer and safe URL policy; CSP as defense in depth | Stored script/event-handler payload renders as inert text or is removed |
| CORS mistaken for access control | Exact origins and methods; authorization remains server-side | Disallowed origin blocked by browser and direct unauthorized requests denied |
| SQL injection or invalid state transitions | JPA parameterized queries, DTO validation, explicit state machine, slug uniqueness | Boundary and conflict cases return safe 4xx responses |
| Malicious or mislabeled image upload | Owner+CSRF-only multipart endpoint, 5 MB bound, PNG/JPEG decode and re-encode, opaque UUID filenames, path outside web root; SVG and other active formats rejected | Verify anonymous/CSRF-denied requests, invalid signatures, oversized payloads, and safe public headers |
| Credential/secret exposure | No secrets in Git, images, logs, or `.env.example`; runtime secret store; least privilege | Secret scan and image/config review in CI/release process |
| Actuator or database exposure | Minimal health endpoints; network and firewall boundaries; database has no public port in deployment | External route scan sees only intended API and safe health output |
| Supply-chain compromise | Dependency update review, vulnerability scan, pinned Actions, limited workflow permissions | CI checks and release artifact provenance review |
| Lost owner account / lockout | Document an owner recovery/reset procedure; avoid public self-service reset without an email provider and abuse policy | Recovery procedure rehearsed before production launch |

## Data handling

- Public published content is intentionally public. Drafts, editorial notes, owner identities, auth state, and deployment configuration are private.
- Store only CMS data needed to publish the site. Contact data in Markdown/YAML is public; do not store contact submissions until a privacy/retention policy is approved.
- Audit content changes with actor ID, action, target, timestamp, and state transition. Avoid logging full content bodies or credentials by default.
- PostgreSQL backups are encrypted, access-controlled, and restore-tested before launch. Retention and recovery point objectives are selected with the hosting platform.

## Security review gates

- Before implementation: specify one-time owner bootstrap, hash parameters/library, throttling, session lifetime, and recovery procedure.
- Before local acceptance: verify all route policy, CSRF, content sanitization, PostgreSQL permissions, and session behavior.
- Before hosting selection: all local backend checks pass, as requested.
- Before production: review TLS/CORS/cookie topology, secrets, backups/restore, image vulnerabilities, operational health routes, and account recovery.
