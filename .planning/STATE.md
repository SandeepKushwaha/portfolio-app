# Project state

- **Current stage:** Phase 03 (Backend Service) execution is in progress. Plan 03-01 is complete. Plan 03-02 implementation is merged, with Docker-backed verification pending.
- **Current focus:** Run Plan 03-02's PostgreSQL/auth integration tests and OpenAPI validator with Docker engine access, then advance to Plan 03-03 (Public Content Read Endpoints & Pagination).
- **Package, database, and ID standardization:** Base package `dev.kushwaha.sandeep.portfolio.app`, classified packages, UUID entity IDs, PostgreSQL 18 (`postgres:18-alpine`), and local application database `portfolio-sandeep`. The local initialization script creates the database idempotently; Flyway applies the planned table migrations.
- **Completed:**
  - Architecture, conventions, OpenAPI contracts, and planning documentation for Phases 1–6.
  - Git branching, merge/rebase, fix/hotfix, and tagging conventions (`docs/development/git-workflow.md`, `.agents/rules/git-workflow.md`).
  - Milestone tags `phase-01-foundation-complete` and `phase-02-backend-platform-complete` on `main`.
  - Phase 03, Plan 01: Spring Boot 3.4.3 + Java 21 foundation, Maven wrapper 3.9.12, Flyway `V1__create_content_schema.sql`, health endpoints (`/api/v1/health`, `/api/v1/health/ready`), multi-stage Dockerfile, and health-gated `infra/compose.yaml`.
-  Phase 03, Plan 02 implementation: Standardized package hierarchy under `dev.kushwaha.sandeep.portfolio.app`, UUID entity keys in JPA/DB/OpenAPI, Spring Security with BCrypt (12), session fixation protection, CSRF cookie repository and SPA filter, one-time `--bootstrap-owner` CLI command, auth endpoints, and Redocly validation tooling. Source compilation passed; Docker-backed integration tests were skipped because the build process received `AccessDeniedException` on `\\.\pipe\docker_engine`; Redocly lint has not run. See `03-02-SUMMARY.md`.
- **Owner decisions captured:** PostgreSQL CMS for blogs/work/experience/projects/pages; one app-managed email/password owner account with a server-side session; no public registration; public contact details maintained in Markdown/YAML; hosting deferred until local backend validation passes.
- **Next action:** Run `./infra/scripts/initialize-local-database.ps1` to create `portfolio-sandeep` and apply Flyway migrations, then re-run the Plan 03-02 integration tests and OpenAPI validation when Docker is accessible. Proceed to Plan 03-03 after recording those results.
- **Open decisions:** final visual theme and responsive Figma variants; verified public copy/portfolio claims and assets; canonical journey route and final navigation labels at the Phase 5 checkpoints; SSR/framework and conditional frontend package gates recorded in Phase 4 research; hosting provider, backup targets, and production operations at the Phase 6 checkpoint. Contact is read-only with no submission in v1; Google OIDC/JWT/multiple users remain future options after local success and a collaborator need.

## Handoff

This file is the quick resume point for any agent. Update it when the active phase, next action, or important blocker changes. Link detailed context instead of copying it here.
