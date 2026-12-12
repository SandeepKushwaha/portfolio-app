# Project state & Agent Shared Workspace

```mermaid
flowchart TD
    classDef done fill:#d4edda,stroke:#28a745,stroke-width:2px;
    classDef current fill:#cce5ff,stroke:#004085,stroke-width:3px;
    classDef future fill:#f8f9fa,stroke:#6c757d,stroke-width:1px,stroke-dasharray: 5 5;

    P1["Phase 01: Foundation\n[COMPLETE]"]:::done
    P2["Phase 02: Platform & Decisions\n[COMPLETE]"]:::done
    P3["Phase 03: Backend Service\n[COMPLETE]"]:::done
    P4["Phase 04: Frontend Integration\n[COMPLETE]"]:::done
    P5["Phase 05: Portfolio Experience\n[ACTIVE WORKING TASK]"]:::current
    P6["Phase 06: Quality & Launch\n[FUTURE PLANNED]"]:::future

    P1 --> P2 --> P3 --> P4 --> P5 --> P6
```

- **Current stage:** Phase 05 (Portfolio Experience & Visual Polish); Plan `05-10` is underway on `codex/issue-55-media-upload` for Issue #55. PR #54 merged into `codex/phase-05-portfolio-experience` at `4c358e3`, and Issue #53 is closed. This branch was created from the updated phase branch after that merge.
- **Current focus:** Implement owner upload and public retrieval for PNG/JPEG images, wired through the reusable upload field into site settings avatar/cover/logo and content cover forms. Plan 10's base package paths and requirement mapping were corrected; file storage is a named Docker volume and SVG is rejected. The missing repository API-engineer skill was restored at `postman/skills/api-engineer/SKILL.md`. Plan `05-09` is already implemented; the next planned item after Plan 10 is `05-11`.
- **Plan audit:** Plans `05-01`–`05-09` have corresponding implementation commits and code artifacts. Plan `05-10` implementation is present in this working branch and is awaiting final review/commit/PR; Plan `05-11` remains next, with its route-wide visual redesign not implemented. `05-VALIDATION.md` is stale and must be reconciled before Phase 05 closes.
- **Package and ID standardization:** Standardized on base package `dev.kushwaha.sandeep.portfolio.app` with classified packages (`controller`, `service.impl`, `repository`, `config`, `filter`, `dto`, `entity`, `validation`, `security`, `util`, `exception`) and UUID entity identifiers everywhere (`V2__convert_entity_ids_to_uuid.sql`). PostgreSQL 18 (`postgres:18-alpine`) is active in Compose and local environment with dedicated database `portfolio-sandeep`.
- **Completed Milestones:**
  - **Phase 01 (`phase-01-foundation-complete` / GitHub Milestone 1):** Architecture, conventions, OpenAPI contracts, and planning documentation for Phases 1–6.
  - **Phase 02 (`phase-02-backend-platform-complete` / GitHub Milestone 2):** Content model, owner auth, CSRF, PostgreSQL schema design, and local Docker delivery specifications.
  - **Phase 03 (`phase-03-backend-service-complete` / GitHub Milestone 3):** Spring Boot 3.4.3 backend, Flyway migrations, authentication, public/admin API endpoints, least-privilege Docker and CI hardening.
  - **Phase 04 (`phase-04-frontend-integration-complete` / GitHub Milestone 4):**
    - Plan 04-01: React Router 7 SSR application under Deno 2 with Vite and Web Streams architecture.
    - Plan 04-02: Typed OpenAPI client, RFC 7807 problem details parsing, CSRF cookie-to-header token handling.
    - Plan 04-03: Public read routes (Home/Profile, About/Journey, Projects, Articles, Markdown General Pages).
    - Plan 04-04: Owner authentication, CSRF cookie handling, session lifecycle, and CMS management dashboard.
    - Plan 04-05: CMS lifecycle workflows (Drafting, Editing, Publishing, Archiving), split-pane Markdown editor with real-time preview, KaTeX math, Mermaid.js diagrams, and GitHub alert callouts.
    - Plan 04-06: Containerization, automated SSR smoke testing (`smoke:local`), GitHub Actions CI pipeline, and Nyquist validation artifact. Merged into `main` via PR #17.
  - **Phase 05 Architecture & Research Foundation (Milestone 5):**
    - Standing policy for mandatory Specialist GSD Subagent Auto-Delegation codified across `AGENTS.md` and `.agents/rules/`.
    - Deep research in `05-RESEARCH.md` and detailed execution roadmap in `05-01-PLAN.md` through `05-04-PLAN.md`.
    - Architecture designed for Tailwind CSS, shadcn/ui component abstraction (`app/components/ui/`), and SSR-safe Three.js 3D ambient canvas.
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

Plan 05-10 verification: backend Maven suite passed (24 tests, 0 failures; 15 Docker/Testcontainers integration tests skipped because the test client could not access Docker's engine pipe). Focused media tests passed (4/4). Frontend type-check, lint, production build, and tests passed (111/111); `deno task fmt:check` passes. Compose config validates; rebuilt Docker backend and frontend are healthy, Flyway created `media_assets`, and the non-root media volume is writable. Anonymous public media retrieval returned the expected 404 for an unknown UUID. Browser verification reached the Owner Sign In page from `/admin`; authenticated upload interaction remains for owner UAT. Postman sync passed and a repeated run was idempotent. The GSD hook at `C:/Users/sande/.codex/hooks/gsd-check-update.cmd` is a machine-level background version check; it was inspected but not run or modified.

Current follow-up: Plan 05-10's local diagnostics/deployment refinement adds Spring `development` and `test` profiles with formatted Hibernate SQL and JDBC bind-value logging; local Compose selects `development`, while default/UAT/production remain quiet. `docs/development-setup.md` and `backend/README.md` document profile behavior and local Docker build/start/log commands. Build and run the local Compose stack, confirm health and SQL output, then continue with Plan 05-11. Treat bind values as potentially sensitive and never enable these profiles against production data.

## Agent Memory & Tooling Notes
- **Knowledge Graph (`/gsd-graphify`):** `graphifyy` (`0.9.129`) is installed and `graphify.enabled` is `true` in `.planning/config.json`. Code-only AST graph built in `graphify-out/graph.json` (**1,713 nodes, 3,862 edges, 111 communities** across 211 code files).
- **Local & Git Workflow:** Issue-Driven Development (IDD) — create a GitHub Issue first, branch with `git switch -c codex/issue-<num>-<scope>` from `codex/phase-05-portfolio-experience`, keep `contracts/openapi.yaml` synced via `deno run -A scripts/sync-postman.ts`, and merge only via GitHub PRs with green CI (`.github/workflows/ci.yml`).
- **Free Web/Open-Source Quality Tools (for Phase 05/06):** SonarLint / SonarQube Community (Java + TS/React SAST), Semgrep (Spring Security & React XSS rules), OWASP Dependency-Check (Maven/npm CVEs), Trivy (Docker image & config scanning), and Gitleaks (secrets detection).

This file is the quick resume point for any agent (Codex, Antigravity, GSD, Claude Code). Update it when the active phase, next action, or important blocker changes.
