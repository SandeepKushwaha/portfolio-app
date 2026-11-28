# Phase 03 Plan 04: Local Runtime Hardening, GitHub CI/CD, Documentation, and Delivery Acceptance Summary

## Overview
- **Phase:** 03-backend-service
- **Plan:** 04
- **Branch:** `codex/phase-03/plan-04-hardening-delivery`
- **Parent Branch:** `codex/phase-03-backend-service`
- **Status:** Complete & Verified

## Delivered Artifacts

1. **Hardened Multi-Stage Docker Image (`backend/Dockerfile`):**
   - Multi-stage build (`eclipse-temurin:21-jdk-alpine` builder and `eclipse-temurin:21-jre-alpine` runtime).
   - Dedicated non-root user and group `appuser:appgroup` with explicit UID/GID `10001:10001` and `/sbin/nologin` shell.
   - Files owned by `appuser:appgroup` with read-only runtime directory semantics.
   - Built-in container healthcheck targeting `/api/v1/health/ready`.
   - Verified in running container: `uid=10001(appuser) gid=10001(appgroup) groups=10001(appgroup)`.

2. **Hardened Docker Ignore & Compose Specification (`backend/.dockerignore`, `infra/compose.yaml`):**
   - `.dockerignore` excludes target directory, `.git`, `*.log`, `.env`, `.env.*`, `*.cmd`, and `infra/`.
   - Local Docker Compose pins `POSTGRES_IMAGE:-postgres:18-alpine` with healthcheck-gated dependency (`condition: service_healthy`).
   - PostgreSQL host port published on loopback only (`127.0.0.1:${POSTGRES_HOST_PORT:-5438}:5432`) to prevent external exposure while preserving developer tool access.

3. **Least-Privilege GitHub Actions CI Workflow (`.github/workflows/ci.yml`):**
   - Triggers on `push` and `pull_request` against `main` and `codex/**` branches.
   - Uses least-privilege `permissions: contents: read`.
   - Pinned actions with reviewed immutable commit SHAs (`actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683` and `actions/setup-java@3a4f6e1af504cf6a31855fa899c6aa5355ba6c12`).
   - Three automated parallel/dependent jobs:
     - `backend-verify`: Maven Wrapper test and verification (`./mvnw -B verify`).
     - `openapi-lint`: Linting OpenAPI 3.1 specification against `.redocly.yaml` via containerized `redocly/cli:2.82.0`.
     - `docker-build`: Container build test (`docker build -t portfolio-backend:ci backend/`).
   - Zero secrets or production credentials required in PR workflow.

4. **Contributor & Local Recovery Documentation (`backend/README.md`, `docs/development-setup.md`, `docs/deployment/backend-delivery.md`):**
   - Documented complete local developer workflow: wrapper test/verify, env setup, Flyway automatic migration, one-time owner bootstrap, CSRF/login/session/logout, public reads, owner CMS operations, health probes, logs, and container stop/start.
   - Documented local disaster recovery procedures using `pg_dump` and `pg_restore`.
   - Documented destructive reset procedure (`docker compose down -v`).
   - Documented provider-neutral cloud hosting evaluation criteria (registry, TLS, secret store, managed PostgreSQL/backups, probes, rollback, costs) while explicitly deferring hosting selection to Phase 6.

## Verification Evidence

1. **Docker Compose Validation:**
   - `docker compose --env-file infra/.env -f infra/compose.yaml config --quiet` ➔ Exit 0 (valid syntax).
   - `docker compose --env-file infra/.env -f infra/compose.yaml build` ➔ Successful multi-stage build.
   - `docker compose --env-file infra/.env -f infra/compose.yaml up --wait` ➔ Both `infra-db-1` and `infra-backend-1` reported Healthy.
   - `docker exec infra-backend-1 id` ➔ `uid=10001(appuser) gid=10001(appgroup) groups=10001(appgroup)`.

2. **Endpoint Health Checks:**
   - `GET http://localhost:8080/api/v1/health` ➔ `{"service":"portfolio-backend","status":"UP"}`.
   - `GET http://localhost:8080/api/v1/health/ready` ➔ `{"database":"UP","status":"UP"}`.

3. **Backup and Recovery (`pg_dump` and `pg_restore`):**
   - Successfully ran `docker exec infra-db-1 pg_dump` to create compressed binary dump `/tmp/test-dump.dump`.
   - Successfully ran `docker exec infra-db-1 pg_restore --clean --if-exists` restoring all tables, constraints, sequences, and indexes.

4. **Documentation Requirement Check:**
   - Verified `pg_dump` and `pg_restore` presence in both `backend/README.md` and `docs/development-setup.md` via `Select-String`: PASSED.

5. **OpenAPI 3.1 Contract Linting:**
   - Validated via `redocly/cli:2.82.0`: **0 errors**.

6. **Test Suite:**
   - Executed `cd backend; .\mvnw.cmd test` ➔ **BUILD SUCCESS** (0 failures, 0 errors).

7. **Git Whitespace Hygiene:**
   - Executed `git diff --check` ➔ Exit 0 (clean, no trailing whitespace or newline anomalies).

## Phase Gate & Handoff
- Phase 03 is complete with all requirements met (`CMS-01` through `CMS-05`, `PORT-02` through `PORT-05`, `PORT-08`, `PORT-09`).
- Provider selection remains deferred to Phase 6 checkpoint.
- Ready to merge into `codex/phase-03-backend-service`, merge into `main`, and tag `phase-03-backend-service-complete`.
