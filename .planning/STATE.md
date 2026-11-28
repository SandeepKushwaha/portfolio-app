# Project state

- **Current stage:** Phase 03 (Backend Service) execution is in progress. Plan 03-01 (Service Scaffold, Flyway Schema, Health Endpoints, and Docker Compose) is completed and verified.
- **Current focus:** Phase 03, Plan 02 (Session Authentication, CSRF, and Owner Security Configuration).
- **Completed:**
  - Architecture, conventions, OpenAPI contracts, and planning documentation for Phases 1–6.
  - Git branching, merge/rebase, fix/hotfix, and tagging conventions (`docs/development/git-workflow.md`, `.agents/rules/git-workflow.md`).
  - Milestone tags `phase-01-foundation-complete` and `phase-02-backend-platform-complete` on `main`.
  - Phase 03, Plan 01: Spring Boot 3.4.3 + Java 21 service foundation, Maven wrapper 3.9.12, Flyway `V1__create_content_schema.sql` (JSONB `content_entry` with unique slug and status constraints; `owner_account`), independent liveness and database-aware readiness in `HealthController`, Testcontainers migration test suite, multi-stage non-root `backend/Dockerfile`, and health-gated `infra/compose.yaml`.
- **Owner decisions captured:** PostgreSQL CMS for blogs/work/experience/projects/pages; one app-managed email/password owner account with a server-side session; no public registration; public contact details maintained in Markdown/YAML; hosting deferred until local backend validation passes.
- **Next action:** Execute Phase 03, Plan 02 (`03-02-PLAN.md`) on `codex/phase-03/plan-02-auth` or continue sequential Phase 03 backend plans. Select frontend framework/package set at Phase 4 verification checkpoint.
- **Open decisions:** final visual theme and responsive Figma variants; verified public copy/portfolio claims and assets; canonical journey route and final navigation labels at the Phase 5 checkpoints; SSR/framework and conditional frontend package gates recorded in Phase 4 research; hosting provider, backup targets, and production operations at the Phase 6 checkpoint. Contact is read-only with no submission in v1; Google OIDC/JWT/multiple users remain future options after local success and a collaborator need.

## Handoff

This file is the quick resume point for any agent. Update it when the active phase, next action, or important blocker changes. Link detailed context instead of copying it here.
