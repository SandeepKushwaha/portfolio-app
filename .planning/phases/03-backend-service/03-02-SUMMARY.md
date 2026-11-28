# Phase 03 Plan 02: Owner Authentication, Session/CSRF, and Package Restructuring Summary

## Overview
- **Phase:** 03-backend-service
- **Plan:** 02
- **Branch:** `codex/phase-03/plan-02-auth`
- **Parent Branch:** `codex/phase-03-backend-service`
- **Status:** Implementation merged; database and backend startup smoke passed; auth tests and OpenAPI lint remain pending.

## Delivered Artifacts
1. **Package Architecture & Namespace Standardization:**
   - Base package: `dev.kushwaha.sandeep.portfolio.app`
   - Complete package classification:
     - `dev.kushwaha.sandeep.portfolio.app.controller`: `HealthController`, `AuthController`, `CsrfController`
     - `dev.kushwaha.sandeep.portfolio.app.service`: `AuthService`
     - `dev.kushwaha.sandeep.portfolio.app.service.impl`: `AuthServiceImpl`, `OwnerBootstrapCommand`
     - `dev.kushwaha.sandeep.portfolio.app.repository`: `OwnerAccountRepository`, `ContentEntryRepository`
     - `dev.kushwaha.sandeep.portfolio.app.config`: `DotenvEnvironmentPostProcessor`
     - `dev.kushwaha.sandeep.portfolio.app.filter`: `SpaCsrfTokenFilter`
     - `dev.kushwaha.sandeep.portfolio.app.dto`: `LoginRequest`, `SessionResponse`, `CsrfResponse`
     - `dev.kushwaha.sandeep.portfolio.app.entity`: `OwnerAccount`, `ContentEntry`
     - `dev.kushwaha.sandeep.portfolio.app.validation`: `ValidSlug`
     - `dev.kushwaha.sandeep.portfolio.app.security`: `SecurityConfig`
     - `dev.kushwaha.sandeep.portfolio.app.util`: `DateUtils`
     - `dev.kushwaha.sandeep.portfolio.app.exception`: `ResourceNotFoundException`, `GlobalExceptionHandler`
   - Maven `<groupId>` updated to `dev.kushwaha.sandeep.portfolio.app`.

2. **Entity ID UUID Uniformity:**
   - Migrated all primary keys to `UUID` in schema (`V2__convert_entity_ids_to_uuid.sql`) using `gen_random_uuid()`.
   - `OwnerAccount.java` and `ContentEntry.java` use `UUID id` with `@GeneratedValue(strategy = GenerationType.UUID)`.
   - OpenAPI contract (`contracts/openapi.yaml`) aligned with UUID identifiers `{type: string, format: uuid}`.

3. **Security Architecture & Owner Authentication (`03-02-PLAN.md`):**
   - **Password Hashing:** BCryptPasswordEncoder with strength 12.
   - **Session Protection:** Session fixation protection enabled (`changeSessionId`), deny-by-default on unauthenticated CMS endpoints.
   - **CSRF Defense:** `CookieCsrfTokenRepository.withHttpOnlyFalse()` paired with `SpaCsrfTokenFilter` to ensure single-page applications receive the `XSRF-TOKEN` cookie upon initial handshake.
   - **Bootstrap CLI Command (`--bootstrap-owner`):** Safe one-time CLI setup with masked console password input, duplicate detection, and defensive rejection of seeded defaults.
   - **Authentication API:**
     - `POST /api/v1/auth/login`: Authenticates credentials, creates server session, returns session metadata.
     - `GET /api/v1/auth/session`: Returns current authenticated owner status or 401.
     - `POST /api/v1/auth/logout`: Invalidates session and clears security context.
     - `GET /api/v1/auth/csrf`: Explicit handshake endpoint providing CSRF token.

4. **Contract Verification Tooling:**
   - Added `.redocly.yaml` pinned configuration.
   - Provided `infra/scripts/validate-openapi.ps1` and `infra/scripts/validate-openapi.sh` running `redocly/cli:2.82.0`.
   - Validation scripts are configured, but OpenAPI lint has not yet run in this environment.

5. **Automated Testing Suite:**
   - `OwnerAuthenticationTest`: Integration coverage for bootstrap, anonymous denial, login, CSRF, session check, and logout lifecycle. Tests use isolated PostgreSQL Testcontainers.
   - `HealthControllerTest`: Liveness and readiness probe verification.
   - `DotenvEnvironmentPostProcessorTest`: Dynamic `.env` property resolution tests.
   - `DatabaseMigrationTest`: Flyway migration and UUID constraint tests.

## Verification
- `cd backend; .\mvnw.cmd -DskipTests test`: Build success; main and test sources compile.
- `cd backend; .\mvnw.cmd -Dtest=OwnerAuthenticationTest test`: Build success; all 3 tests skipped because Testcontainers could not access `\\.\pipe\docker_engine` (Access denied).
- Full Maven tests and the Redocly lint remain unverified. A full test run was interrupted while local runtime checks were waiting; no test failure was established.

### Local database startup smoke (2026-11-28)

- The idempotent initializer confirmed `portfolio-sandeep` already existed, preserved the PostgreSQL volume, rebuilt `infra-backend:latest`, and restarted the backend.
- PostgreSQL 18 is healthy; Flyway migrations V1 and V2 are recorded in `flyway_schema_history`.
- Tables verified: `content_entry`, `owner_account`, and `flyway_schema_history`.
- `GET /api/v1/health/ready` returned `{"database":"UP","status":"UP"}`; both Compose services reported healthy.
- Auth/database integration tests and Redocly lint were not run as part of this database setup update.

## Next Steps
- Re-run `cd backend; .\mvnw.cmd -Dtest=DatabaseMigrationTest,OwnerAuthenticationTest test` and `./infra/scripts/validate-openapi.ps1` with Docker engine access. The local Compose smoke was verified through the elevated host process; the earlier unprivileged test process could not access the Docker pipe.
- After those checks pass, complete Plan 03-02's verification record, then proceed to Plan 03-03 (`03-03-PLAN.md`): Public and admin content endpoints.
