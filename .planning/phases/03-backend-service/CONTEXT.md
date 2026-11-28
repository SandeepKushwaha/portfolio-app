# Phase 3 context — Backend service foundation

## Goal

Implement the first runnable Spring Boot service for the portfolio: public published-content APIs, an owner-only CMS API, PostgreSQL persistence, app-managed email/password session login, and a repeatable local Docker workflow. Phase 3 records local acceptance; Phase 6 selects hosting only after whole-application quality and recovery evidence also passes.

## Locked decisions

- Spring Boot servlet application; Java and framework versions must be selected from the current supported compatibility matrix when implementation begins.
- Maven is the planned build tool; include Maven Wrapper so local and CI builds use the same tool version.
- PostgreSQL 18 is the local CMS database engine (newest version installed locally); local application database is `portfolio-sandeep`. All schema changes are versioned Flyway migrations; the backend applies the planned tables on startup after database creation.
- One app-managed owner account for v1; no public registration or password reset in this phase.
- Server-side session cookie, Spring Security's standard authentication/session/CSRF components, adaptive password hashing, and no custom authentication filter.
- Public APIs return published content only. Admin APIs require `OWNER` and can read/write drafts.
- Contact details come from a version-controlled Markdown/YAML resource. No contact form or stored submissions.
- Local orchestration uses `infra/compose.yaml`, PostgreSQL health checks, a named local volume, `infra/.env.example`, and a backend Dockerfile.
- GitHub CI runs pull-request quality/security checks without production credentials. No production deployment configuration until the host choice gate.

## Recommended implementation shape (confirm against research before coding)

- Use a common CMS content record with type, slug, publication status, public fields, timestamps, audit actor, and type-specific structured payload. Keep per-type DTO validation so an article cannot silently accept an experience-only shape. Enforce `(content_type, slug)` uniqueness and valid state transitions in PostgreSQL/application service.
- Prefer a JSONB payload for type-specific fields only if the selected Java/PostgreSQL stack supports safe validation and querying; otherwise use type-specific tables. Record the final tradeoff before schema migration.
- Use Flyway or another migration tool supported by the chosen Spring Boot release. Add a migration for the owner account schema but do not seed any hard-coded production password.
- Bootstrap the owner through a one-time CLI/setup operation that accepts credentials securely, hashes the password, and refuses to reset/reseed an existing owner unless an explicit recovery operation is used.
- Use standard Spring Security form-login authentication with email as the username parameter, opaque server-side session cookie, session ID rotation, CSRF token endpoint, secure logout, exact credentialed CORS origins, and a deny-by-default `SecurityFilterChain`.
- Keep local auth/session configuration convenient for localhost only. Production cookie `Secure`, domain, SameSite, TLS, secret storage, and session persistence are decided after hosting selection.
- Expose minimal readiness/liveness checks; liveness must not fail because PostgreSQL is temporarily unavailable. Readiness may fail until the database is ready.

## Required API groups

- `/api/v1/public/**` — profile, contact details, journey/experience, projects, articles, and general published pages.
- `/api/v1/auth/**` — CSRF token, login, session status, and logout.
- `/api/v1/admin/**` — owner-only content listing, read/write, publish/unpublish, and archive.
- Minimal health endpoints required by local Docker. No public database, configuration, environment, or admin actuator endpoints.

The draft contract is `contracts/openapi.yaml`; its operations and response shapes must be validated and reconciled with the actual implementation before Phase 3 is complete.

## Phase boundaries

In scope: backend code, database schema/migrations, tests, security policy, Dockerfile, local Compose setup, CI checks, and local acceptance.

Out of scope: React public pages and CMS UI; production host/registry selection and deployment; email/contact form; public registration; Google sign-in/JWT/assistant accounts; final personal content and image delivery pipeline.

## Local acceptance gate

The backend is ready for a hosting decision only after a clean local start confirms database migrations, health/readiness, owner bootstrap/login/logout, CSRF-protected owner writes, public-vs-draft privacy, all contracted routes, Docker restart behavior, CI checks, and documented reset flow. The hosting decision is a blocking checkpoint after those results, never before.

## Known implementation decisions to finalize

- Exact Java/Spring Boot/Spring Security/PostgreSQL/Docker versions and migration tool.
- Relational content schema and JSONB/type-table decision.
- Java package namespace: `dev.kushwaha.sandeep.portfolio.app` (owner-selected before continuing Plan 03-02).
- Persisted entity IDs use UUIDs; applied schema changes are introduced through forward Flyway migrations.
- Test strategy for PostgreSQL integration (Testcontainers or Compose service) and exact CI runner commands.
- Whether Markdown rendering occurs in frontend or backend; sanitize/allowlist output at the rendering boundary either way.
