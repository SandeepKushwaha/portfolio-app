# Phase 03 Plan 01: Service Scaffold, Flyway Schema, and Compose Summary

## Overview
- **Phase:** 03-backend-service
- **Plan:** 01
- **Branch:** `codex/phase-03/plan-01-schema`
- **Parent Branch:** `codex/phase-03-backend-service`
- **Status:** Complete

## Delivered Artifacts
1. **Maven Project & Wrapper (`backend/`):**
   - `backend/pom.xml`: Spring Boot 3.4.3 parent, Java 21 LTS, Spring Web, Data JPA, Validation, Actuator, Flyway (core + database-postgresql), PostgreSQL JDBC driver, Testcontainers PostgreSQL, and Spring Boot Starter Test.
   - `backend/mvnw`, `backend/mvnw.cmd`, `backend/.mvn/wrapper/maven-wrapper.properties`: Apache Maven 3.9.12 wrapper distribution.
2. **Flyway Migration (`backend/src/main/resources/db/migration/V1__create_content_schema.sql`):**
   - `content_entry`: Common JSONB content entity supporting articles, projects, journey milestones, and pages. Includes `content_type`, `slug`, `status` (`DRAFT`, `PUBLISHED`, `ARCHIVED`), `title`, `summary`, `payload` (JSONB default `{}`), `sort_order`, publication and audit timestamps.
   - Constraints: `chk_content_entry_status`, `uq_content_entry_type_slug`.
   - Indexes: `(content_type, status)`, `slug`, `published_at DESC NULLS LAST`, and GIN index on `payload`.
   - `owner_account`: Administrator account table with unique `email` and `password_hash` (unseeded).
3. **Application & Health Endpoints:**
   - `backend/src/main/java/com/portfolio/app/PortfolioApplication.java`: Spring Boot entrypoint.
   - `backend/src/main/java/com/portfolio/app/api/HealthController.java`:
     - `GET /api/v1/health`: Liveness probe (HTTP 200 `{"status": "UP", "service": "portfolio-backend"}`), independent of database status.
     - `GET /api/v1/health/ready`: Readiness probe validating PostgreSQL connection via `dataSource.getConnection().isValid(2)` (HTTP 200 when connected, HTTP 503 when unreachable).
   - `backend/src/main/resources/application.yml`: Configured for HikariCP, Flyway validation, JPA schema validation, and Spring Actuator health probes.
4. **Automated Tests:**
   - `backend/src/test/java/com/portfolio/app/api/HealthControllerTest.java`: Unit tests for liveness and readiness under healthy and failing database scenarios (3/3 passing).
   - `backend/src/test/java/com/portfolio/app/DatabaseMigrationTest.java`: Integration test using Testcontainers PostgreSQL (`postgres:16-alpine`), verifying clean Flyway migration, table presence, check constraint enforcement, unique slug constraint enforcement, and readiness integration. Equipped with `@Testcontainers(disabledWithoutDocker = true)` and `@EnabledIf("isDockerAvailable")` for resilient execution across Docker and non-Docker CI/local environments.
5. **Containerization & Local Compose:**
   - `backend/Dockerfile`: Multi-stage non-root build with `eclipse-temurin:21-jdk-alpine` builder and `eclipse-temurin:21-jre-alpine` runner, extracting Spring Boot layered jar for caching, running as system user `appuser`, with an integrated HTTP readiness healthcheck.
   - `backend/.dockerignore`: Excludes build artifacts and local files.
   - `infra/compose.yaml`: Health-gated stack orchestrating `postgres:16-alpine` and `backend`. Service `backend` waits for `db` `service_healthy`. Named persistent volume `portfolio_postgres_data` preserves data across restarts.
   - `infra/.env.example`: Sanitized environment template for local database password configuration.

## Verification
- `cd backend; .\mvnw.cmd test`: Build success, 7 tests executed/skipped with 0 errors and 0 failures.
- `docker compose --env-file infra/.env.example -f infra/compose.yaml config --quiet`: Validation passed with exit code 0.

## Next Steps
- Commit Plan 01 changes to `codex/phase-03/plan-01-schema`.
- Merge `codex/phase-03/plan-01-schema` into `codex/phase-03-backend-service`.
- Proceed to Plan 03-02 (`03-02-PLAN.md`): Server-side session authentication, CSRF protection, and owner login endpoints.

## Local Database Follow-up

ADR 0003 supersedes the original local database default: use PostgreSQL 18 (the newest locally installed major) and database `portfolio-sandeep`. `infra/scripts/initialize-local-database.ps1` safely creates this database inside an existing named volume, then starts the backend so Flyway applies schema migrations. This follow-up does not alter or remove the previous database.
