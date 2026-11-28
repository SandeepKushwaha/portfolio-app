# Project state

- **Current stage:** Phase 03 (Backend Service) execution is in progress. Plan 03-01, Plan 03-02, and Plan 03-03 are completed and verified.
- **Current focus:** Merge Plan 03-03 (`codex/phase-03/plan-03-content-api`) into `codex/phase-03-backend-service` and advance to Plan 03-04 (Runtime Hardening, GitHub CI/CD, and Phase Acceptance).
- **Package and ID standardization:** Standardized on base package `dev.kushwaha.sandeep.portfolio.app` with classified packages (`controller`, `service.impl`, `repository`, `config`, `filter`, `dto`, `entity`, `validation`, `security`, `util`, `exception`) and UUID entity identifiers everywhere (`V2__convert_entity_ids_to_uuid.sql`). PostgreSQL 18 (`postgres:18-alpine`) is active in Compose and local environment with dedicated database `portfolio-sandeep`.
- **Completed:**
  - Architecture, conventions, OpenAPI contracts, and planning documentation for Phases 1–6.
  - Git branching, merge/rebase, fix/hotfix, and tagging conventions (`docs/development/git-workflow.md`, `.agents/rules/git-workflow.md`).
  - Milestone tags `phase-01-foundation-complete` and `phase-02-backend-platform-complete` on `main`.
  - Phase 03, Plan 01: Spring Boot 3.4.3 + Java 21 foundation, Maven wrapper 3.9.12, Flyway `V1__create_content_schema.sql`, health endpoints (`/api/v1/health`, `/api/v1/health/ready`), multi-stage Dockerfile, and health-gated `infra/compose.yaml`.
  - Phase 03, Plan 02: Standardized package hierarchy under `dev.kushwaha.sandeep.portfolio.app`, UUID entity keys in JPA/DB/OpenAPI, Spring Security with BCrypt (12), session fixation protection, CSRF cookie repository and SPA filter, one-time `--bootstrap-owner` CLI command, AuthController (`/login`, `/session`, `/logout`, `/csrf`), Redocly OpenAPI validation tooling (`.redocly.yaml`, `validate-openapi.ps1/sh`), and passing integration test suite.
  - Phase 03, Plan 03: Public read endpoints (`/api/v1/public/**`: profile, contact from YAML, journey, projects, articles, pages), admin CMS endpoints (`/api/v1/admin/{contentType}`: draft creation, get, update, publish, unpublish, archive), JSONB payload serialization and DTO projections, centralized `PUBLISHED` filtering, RFC 7807 `ProblemDetail` error responses, OpenAPI validation passing with 0 errors, and automated test suite (`AdminContentApiTest`, `PublicContentApiTest`).
- **Owner decisions captured:** PostgreSQL CMS for blogs/work/experience/projects/pages; one app-managed email/password owner account with a server-side session; no public registration; public contact details maintained in Markdown/YAML; hosting deferred until local backend validation passes.
- **Next action:** Commit Plan 03-03 on `codex/phase-03/plan-03-content-api`, switch to `codex/phase-03-backend-service`, merge with `--no-ff`, push to GitHub remote, and proceed to Plan 03-04 (`03-04-PLAN.md` - Security hardening, GitHub CI/CD workflows, local validation).
- **Open decisions:** final visual theme and responsive Figma variants; verified public copy/portfolio claims and assets; canonical journey route and final navigation labels at the Phase 5 checkpoints; SSR/framework and conditional frontend package gates recorded in Phase 4 research; hosting provider, backup targets, and production operations at the Phase 6 checkpoint. Contact is read-only with no submission in v1; Google OIDC/JWT/multiple users remain future options after local success and a collaborator need.

## Handoff

This file is the quick resume point for any agent. Update it when the active phase, next action, or important blocker changes. Link detailed context instead of copying it here.
