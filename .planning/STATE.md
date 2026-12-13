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
    P5["Phase 05: Portfolio Experience\n[COMPLETE]"]:::done
    P6["Phase 06: Quality & Launch\n[NEXT PLANNED]"]:::current

    P1 --> P2 --> P3 --> P4 --> P5 --> P6
```

- **Current stage:** Phase 05 (Portfolio Experience & Public UI) — **COMPLETE** across Plans `05-01` through `05-11`; closure preparation on `codex/issue-59-phase-05-closure` (Issue #59) ahead of independent verification/security audit (`05-VERIFICATION.md`, `05-SECURITY.md`) and shipping `codex/phase-05-portfolio-experience` to `main`.
- **Current focus:** Complete Phase 5 closure artifacts (`05-01`–`05-11-SUMMARY.md`, reconciled `05-VALIDATION.md`), architecture/skill doc synchronization (`docs/architecture/{backend,frontend}.md`, `docs/api/backend-conventions.md`, `frontend/README.md`, `.agents/skills/portfolio-react-deno/SKILL.md`), and verification gates before shipping Phase 5 to `main` and proceeding to Phase 6.
- **Plan audit:** All 11 plans (`05-01`–`05-11`) are implemented and committed on `codex/phase-05-portfolio-experience` (PRs `#19`–`#58`), with `05-01`–`05-11-SUMMARY.md` and `05-VALIDATION.md` reconciled in Issue #59. Per-route `buildMetaTags()`/`JSON-LD` call-site wiring and expanded sitemap entries from `05-06` are tracked as Phase 6 follow-up.
- **Package and ID standardization:** Standardized on base package `dev.kushwaha.sandeep.portfolio.app` with classified packages (`controller`, `service.impl`, `repository`, `config`, `filter`, `dto`, `entity`, `validation`, `security`, `util`, `exception`) and UUID entity identifiers everywhere (`V2__convert_entity_ids_to_uuid.sql`). PostgreSQL 18 (`postgres:18-alpine`) is active in Compose and local environment with dedicated database `portfolio-sandeep`.
- **Completed Milestones:**
  - **Phase 01 (`phase-01-foundation-complete` / GitHub Milestone 1):** Architecture, conventions, OpenAPI contracts, and planning documentation for Phases 1–6.
  - **Phase 02 (`phase-02-backend-platform-complete` / GitHub Milestone 2):** Content model, owner auth, CSRF, PostgreSQL schema design, and local Docker delivery specifications.
  - **Phase 03 (`phase-03-backend-service-complete` / GitHub Milestone 3):** Spring Boot 3.4.3 backend, Flyway migrations (`V1`–`V2`), authentication, public/admin API endpoints, least-privilege Docker and CI hardening.
  - **Phase 04 (`phase-04-frontend-integration-complete` / GitHub Milestone 4):** React Router 7 SSR under Deno 2, typed OpenAPI client, public read routes, owner CMS lifecycle & split-pane Markdown/KaTeX/Mermaid editor, `smoke:local`, and CI integration (merged via PR #17).
  - **Phase 05 (`codex/phase-05-portfolio-experience` / GitHub Milestone 5 — COMPLETE, pending ship to `main`):**
    - `05-01`–`05-02`: Tailwind CSS v4, Dark/Light + 4-accent Zero-FOUC theme engine, 12 shadcn/ui primitives, `motion/react` wrappers, SSR-safe Three.js `ThreeBackground`, 10 shared composites, dual-theme Markdown/Mermaid, `frontend/src/` removal.
    - `05-03`: Public route showcases (`/`, `/about`, `/journey`, `/projects`, `/articles`, `/articles/:slug`, `/pages/:slug`), reading time, and sticky TOC.
    - `05-04`–`05-05`: Flyway `V3` (`site_settings` + JSONB category pagination fix), `V4` (`visitor_inquiry` + `content_entry.view_count`), honeypot + salted SHA-256 rate-limited inquiry API, stateless `SecurityConfig` POST exemptions, `/contact` form, `viewBeacon`, `AnalyticsOverview`, `InquiryInbox`, and `ContactSettingsForm`.
    - `05-06`: Enterprise SEO foundation (`seo.ts`, `sitemap.xml`, `robots.txt`, `og-default.svg`, `Dockerfile` `public/`).
    - `05-07`–`05-08`: TanStack Query SSR hydration (`queryClient.ts`), `@tanstack/react-store` (`uiStore.ts`), `Standard`/`Wide`/`Full` layout widths, footer `/login` & `/admin` session link, and 4-tab Admin CMS redesign.
    - `05-09`–`05-11`: Flyway `V5` profile media & branding, Flyway `V6` PNG/JPEG upload/delivery (`MediaController`, `ImageUploadField`, named `portfolio_media` volume), local `development`/`test` Compose diagnostics, and `/hallmark`-guided widescreen & Markdown contrast polish (PR #58).
- **Next Tasks:**
  - Independent Phase 5 verification (`05-VERIFICATION.md`) & security audit (`05-SECURITY.md`) on Issue #59.
  - Merge Issue #59 closure PR -> `codex/phase-05-portfolio-experience`, then `gsd-ship` PR `codex/phase-05-portfolio-experience` -> `main` and create tag `phase-05-portfolio-experience-complete`.
  - Proceed to next planned phase (`Quality, Hardening & Launch` / Phase 6 feedback & enhancements).
- **Git & Coordination Protocol:**
  - Issue-Driven Development: Always open a GitHub Issue first before branch creation; reference `Fixes #<num>` or `Closes #<num>` in PR body.
  - Branching: Always `git switch` and `git switch -c`.
  - Rebase before review: Task branches must be rebased on `origin/<target>` before PR/MR creation.
  - PR/MR with CI: All merges into integration branches and `main` must proceed via GitHub Pull Requests / Merge Requests with green GitHub Actions CI checks (`.github/workflows/ci.yml`).
  - Concurrent agents: Inspect `git status` and `.planning/STATE.md` at task startup; announce file ownership; never discard another agent's work.

## Handoff

Phase 5 closure preparation (Issue #59 on `codex/issue-59-phase-05-closure`) authored `05-01-SUMMARY.md` through `05-11-SUMMARY.md`, reconciled `05-VALIDATION.md` to `COMPLETE`, and synchronized `docs/architecture/{backend,frontend}.md`, `docs/api/backend-conventions.md`, `.agents/skills/portfolio-react-deno/SKILL.md`, `frontend/README.md`, `.planning/ROADMAP.md`, and `.planning/STATE.md`. Ready for independent verification (`05-VERIFICATION.md`), security review (`05-SECURITY.md`), PR merge into `codex/phase-05-portfolio-experience`, and `gsd-ship` to `main`.

## Agent Memory & Tooling Notes
- **Knowledge Graph (`/gsd-graphify`):** `graphifyy` (`0.9.129`) is installed and `graphify.enabled` is `true` in `.planning/config.json`. Code-only AST graph built in `graphify-out/graph.json`.
- **Local & Git Workflow:** Issue-Driven Development (IDD) — create a GitHub Issue first, branch with `git switch -c codex/issue-<num>-<scope>`, keep `contracts/openapi.yaml` synced via `deno run -A scripts/sync-postman.ts`, and merge only via GitHub PRs with green CI (`.github/workflows/ci.yml`).
- **Free Web/Open-Source Quality Tools:** SonarLint / SonarQube Community, Semgrep, OWASP Dependency-Check, Trivy, and Gitleaks.

This file is the quick resume point for any agent (Codex, Antigravity, GSD, Claude Code). Update it when the active phase, next action, or important blocker changes.
