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

- **Current stage:** Phase 05 (Portfolio Experience & Visual Polish) actively underway on branch `codex/phase-05-portfolio-experience`.
- **Current focus:** Plan `05-02` complete (Issue #22): built `MotionPrimitives`, SSR-safe dynamic Three.js `ThreeBackground`, 10 shared portfolio composites (`SiteHeader`, `SiteFooter`, `PageHeader`, `StatusBeacon`, `ContentCard`, `FilterPills`, `ShareButtons`, `PaginationBar`, `EmptyState`, `ErrorBanner`), removed legacy `frontend/src/` wrappers, and harmonized Markdown/Mermaid/Editor styling for Dark & Light modes. Next action: start Wave 3 execution with Plan `05-03` (upgrading public portfolio routes `/`, `/about`, `/journey`, `/projects`, `/articles`, `/articles/:slug`, and `/pages/:slug`).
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

This file is the quick resume point for any agent (Codex, Antigravity, GSD, Claude Code). Update it when the active phase, next action, or important blocker changes.
