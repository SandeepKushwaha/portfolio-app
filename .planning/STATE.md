# Project state & Agent Shared Workspace

```mermaid
flowchart TD
    classDef done fill:#d4edda,stroke:#28a745,stroke-width:2px;
    classDef current fill:#cce5ff,stroke:#004085,stroke-width:3px;
    classDef future fill:#f8f9fa,stroke:#6c757d,stroke-width:1px,stroke-dasharray: 5 5;

    P1["Phase 01: Foundation\n[COMPLETE]"]:::done
    P2["Phase 02: Platform & Decisions\n[COMPLETE]"]:::done
    P3["Phase 03: Backend Service\n[COMPLETE]"]:::done
    P4["Phase 04: Frontend Integration\n[ACTIVE WORKING TASK]"]:::current
    P5["Phase 05: Portfolio Experience\n[FUTURE PLANNED]"]:::future
    P6["Phase 06: Quality & Launch\n[FUTURE PLANNED]"]:::future

    P1 --> P2 --> P3 --> P4 --> P5 --> P6
```

- **Current stage:** Phase 04 (Frontend Skeleton & API Integration). Plans 04-01 through 04-05 completed. Comprehensive Markdown engine and admin editor merged via PR #9. Issue-Driven Development (IDD) workflow established in `codex/docs/issue-driven-workflow` with structured issue templates (`.github/ISSUE_TEMPLATE/bug_report.md`, `feature_request.md`, `config.yml`) and updated governance documentation (`AGENTS.md`, `.agents/rules/git-workflow.md`, `docs/agents/github-pr-mr-guide.md`, `docs/development/git-workflow.md`).
- **Current focus:** Merge PR for Issue-Driven Development workflow, then proceed to Plan 04-06 (`codex/phase-04/plan-06-acceptance-verification`): Repeatable local orchestration, frontend CI integration, and Phase 4 whole-package acceptance before final merge into `main`.
- **Package and ID standardization:** Standardized on base package `dev.kushwaha.sandeep.portfolio.app` with classified packages (`controller`, `service.impl`, `repository`, `config`, `filter`, `dto`, `entity`, `validation`, `security`, `util`, `exception`) and UUID entity identifiers everywhere (`V2__convert_entity_ids_to_uuid.sql`). PostgreSQL 18 (`postgres:18-alpine`) is active in Compose and local environment with dedicated database `portfolio-sandeep`.
- **Completed Milestones:**
  - **Phase 01 (`phase-01-foundation-complete` / GitHub Milestone 1):** Architecture, conventions, OpenAPI contracts, and planning documentation for Phases 1–6.
  - **Phase 02 (`phase-02-backend-platform-complete` / GitHub Milestone 2):** Content model, owner auth, CSRF, PostgreSQL schema design, and local Docker delivery specifications.
  - **Phase 03 (`phase-03-backend-service-complete` / GitHub Milestone 3):**
    - Plan 03-01: Spring Boot 3.4.3 + Java 21 foundation, Flyway migrations, health endpoints (`/api/v1/health`, `/api/v1/health/ready`), multi-stage Dockerfile, and Compose.
    - Plan 03-02: Package hierarchy under `dev.kushwaha.sandeep.portfolio.app`, UUID entity keys in JPA/DB/OpenAPI, Spring Security with BCrypt, session fixation protection, CSRF cookie repository and SPA filter, one-time owner bootstrap, AuthController (`/login`, `/session`, `/logout`, `/csrf`), Redocly OpenAPI validation tooling (`.redocly.yaml`, `validate-openapi.ps1/sh`).
    - Plan 03-03: Public read endpoints (`/api/v1/public/**`: profile, contact from YAML, journey, projects, articles, pages), admin CMS endpoints (`/api/v1/admin/{contentType}`: draft creation, get, update, publish, unpublish, archive), JSONB payload serialization and DTO projections, centralized `PUBLISHED` filtering, RFC 7807 `ProblemDetail` error responses.
    - Plan 03-04: Local runtime hardening (multi-stage non-root image with UID 10001, loopback-bound DB port, `.dockerignore`), least-privilege GitHub Actions CI (`.github/workflows/ci.yml`), local recovery procedures with `pg_dump`/`pg_restore`, provider-neutral hosting evaluation criteria, and full acceptance testing.
  - **Phase 04 In-Progress Foundation (GitHub Milestone 4):**
    - Plan 04-01: React Router 7 SSR application under Deno 2 with Vite and Web Streams architecture.
    - Plan 04-02: Typed OpenAPI client, RFC 7807 problem details parsing, CSRF cookie-to-header token handling.
    - Containerization: Multi-stage frontend Dockerfile, unified multi-service fullstack container with supervisor and health probes.
    - Contract Sync: 100% deterministic Postman sync script (`scripts/sync-postman.ts`), enforced in CI to eliminate contract drift.
    - GitHub PR & Milestone Governance: Standardized GitHub Milestones 1–6, multi-dimensional labels taxonomy, automated `scripts/gh-helper.ps1` and `scripts/gh-helper.sh`, comprehensive guide `docs/agents/github-pr-mr-guide.md`. Merged via GitHub PR #1.
- **Working Tasks (Phase 04):**
  - Task 04-01: React 19 + Deno 2 runtime scaffolding and SSR foundation.
  - Task 04-02: OpenAPI 3.1 type generation and type-safe API client against Spring Boot backend.
  - Task 04-03: Public read routes (Home/Profile, About/Journey, Projects, Articles, YAML Contact).
  - Task 04-04: Owner authentication, CSRF cookie handling, session lifecycle, and CMS management dashboard.
  - Task 04-05: Local multi-service orchestration (Frontend + Backend + PostgreSQL 18).
  - Task 04-06: Frontend test suite, linting, containerization, and Phase 4 acceptance.
- **Future Tasks (Phases 05 & 06):**
  - Phase 05: Responsive Figma variants, rich interactive animations, typography refinements, and owner-approved portfolio assets.
  - Phase 06: Whole-application quality checks, disaster recovery drills, hosting provider evaluation & selection, staging deployment, and production launch.
- **Git & Coordination Protocol:**
  - Issue-Driven Development: Always open a GitHub Issue first before branch creation; reference `Fixes #<num>` or `Closes #<num>` in PR body.
  - Branching: Always `git switch` and `git switch -c`.
  - Rebase before review: Task branches must be rebased on `origin/<target>` before PR/MR creation.
  - PR/MR with CI: All merges into integration branches and `main` must proceed via GitHub Pull Requests / Merge Requests with green GitHub Actions CI checks (`.github/workflows/ci.yml`).
  - Integration to `main`: Always use `git merge --no-ff`.
  - Concurrent agents: Inspect `git status` and `.planning/STATE.md` at task startup; announce file ownership; never discard another agent's work.

## Handoff

This file is the quick resume point for any agent (Codex, Antigravity, GSD, Claude Code). Update it when the active phase, next action, or important blocker changes.
