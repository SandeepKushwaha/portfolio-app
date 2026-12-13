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

- **Current stage:** Phase 05 (Portfolio Experience & Public UI) — **COMPLETE and shipped to `main`** via PR #61 (tag `phase-05-portfolio-experience-complete`). Independent verification (`05-VERIFICATION.md`: VERIFIED_WITH_GAPS, 14 PASS / 5 PARTIAL / 0 FAIL / 0 blockers) and security audit (`05-SECURITY.md`: OPEN_THREATS, non-blocking, no High/Critical) are complete. Phase 6 is next.
- **Current focus:** Phase 6 research and detailed planning (`06-RESEARCH.md`, `06-01`–`06-03` plans) covering quality, hardening, recovery, hosting decision, and launch; fold in the Phase 5 carry-over items before executing Phase 6.
- **Plan audit:** All 11 plans (`05-01`–`05-11`) implemented and shipped (PRs `#19`–`#61`), with `05-01`–`05-11-SUMMARY.md`, `05-VALIDATION.md`, `05-VERIFICATION.md`, and `05-SECURITY.md` reconciled in Issue #59. Evidence claims for the never-created `SiteSettingsAndPaginationIntegrationTest`/`InquiryAndViewCounterIntegrationTest` were corrected; Postman sync determinism was fixed by pinning the `MediaUpload` content-type example. Phase 6 inherits: missing backend integration tests, SEO meta/JSON-LD wiring + sitemap expansion, contact settings live-wiring, security Medium findings, project-view tracking, and browser/a11y UAT.
- **Package and ID standardization:** Standardized on base package `dev.kushwaha.sandeep.portfolio.app` with classified packages (`controller`, `service.impl`, `repository`, `config`, `filter`, `dto`, `entity`, `validation`, `security`, `util`, `exception`) and UUID entity identifiers everywhere (`V2__convert_entity_ids_to_uuid.sql`). PostgreSQL 18 (`postgres:18-alpine`) is active in Compose and local environment with dedicated database `portfolio-sandeep`.
- **Completed Milestones:**
  - **Phase 01 (`phase-01-foundation-complete` / GitHub Milestone 1):** Architecture, conventions, OpenAPI contracts, and planning documentation for Phases 1–6.
  - **Phase 02 (`phase-02-backend-platform-complete` / GitHub Milestone 2):** Content model, owner auth, CSRF, PostgreSQL schema design, and local Docker delivery specifications.
  - **Phase 03 (`phase-03-backend-service-complete` / GitHub Milestone 3):** Spring Boot 3.4.3 backend, Flyway migrations (`V1`–`V2`), authentication, public/admin API endpoints, least-privilege Docker and CI hardening.
  - **Phase 04 (`phase-04-frontend-integration-complete` / GitHub Milestone 4):** React Router 7 SSR under Deno 2, typed OpenAPI client, public read routes, owner CMS lifecycle & split-pane Markdown/KaTeX/Mermaid editor, `smoke:local`, and CI integration (merged via PR #17).
  - **Phase 05 (`phase-05-portfolio-experience-complete` / GitHub Milestone 5 — COMPLETE, shipped to `main` via PR #61):**
    - `05-01`–`05-02`: Tailwind CSS v4, Dark/Light + 4-accent Zero-FOUC theme engine, 12 shadcn/ui primitives, `motion/react` wrappers, SSR-safe Three.js `ThreeBackground`, 10 shared composites, dual-theme Markdown/Mermaid, `frontend/src/` removal.
    - `05-03`: Public route showcases (`/`, `/about`, `/journey`, `/projects`, `/articles`, `/articles/:slug`, `/pages/:slug`), reading time, and sticky TOC.
    - `05-04`–`05-05`: Flyway `V3` (`site_settings` + JSONB category pagination fix), `V4` (`visitor_inquiry` + `content_entry.view_count`), honeypot + salted SHA-256 rate-limited inquiry API, stateless `SecurityConfig` POST exemptions, `/contact` form, `viewBeacon`, `AnalyticsOverview`, `InquiryInbox`, and `ContactSettingsForm`.
    - `05-06`: Enterprise SEO foundation (`seo.ts`, `sitemap.xml`, `robots.txt`, `og-default.svg`, `Dockerfile` `public/`).
    - `05-07`–`05-08`: TanStack Query SSR hydration (`queryClient.ts`), `@tanstack/react-store` (`uiStore.ts`), `Standard`/`Wide`/`Full` layout widths, footer `/login` & `/admin` session link, and 4-tab Admin CMS redesign.
    - `05-09`–`05-11`: Flyway `V5` profile media & branding, Flyway `V6` PNG/JPEG upload/delivery (`MediaController`, `ImageUploadField`, named `portfolio_media` volume), local `development`/`test` Compose diagnostics, and `/hallmark`-guided widescreen & Markdown contrast polish (PR #58).
    - **Closure:** `05-VERIFICATION.md` (VERIFIED_WITH_GAPS; 14 PASS / 5 PARTIAL / 0 FAIL) and `05-SECURITY.md` (OPEN_THREATS, non-blocking; no High/Critical); 5 partial requirements and security Medium findings tracked as Phase 6 carry-over.
- **Next Tasks:**
  - Research Phase 6 (Quality, Hardening & Launch) in detail: supported browsers/devices, accessibility, performance, SEO, security hardening, recovery drill, CI/image supply chain, hosting comparison, and launch gates.
  - Replan and validate `06-01`–`06-03` from `.planning/phases/06-quality-launch/` with the Phase 5 carry-over items (missing integration tests, SEO wiring, contact live-wiring, security Medium findings, project-view tracking, browser/a11y/visual UAT).
  - Execute Phase 6 only after the research/plan review; keep the hosting decision gated on explicit owner selection after quality/recovery evidence.
- **Git & Coordination Protocol:**
  - Issue-Driven Development: Always open a GitHub Issue first before branch creation; reference `Fixes #<num>` or `Closes #<num>` in PR body.
  - Branching: Always `git switch` and `git switch -c`.
  - Rebase before review: Task branches must be rebased on `origin/<target>` before PR/MR creation.
  - PR/MR with CI: All merges into integration branches and `main` must proceed via GitHub Pull Requests / Merge Requests with green GitHub Actions CI checks (`.github/workflows/ci.yml`).
  - Concurrent agents: Inspect `git status` and `.planning/STATE.md` at task startup; announce file ownership; never discard another agent's work.

## Handoff

Phase 5 is shipped to `main` (PR #61, tag `phase-05-portfolio-experience-complete`) with independent verification and security audit complete; Issue #59 auto-closes on merge. Next owner action: research and detailed planning for Phase 6 (`.planning/phases/06-quality-launch/`), incorporating the Phase 5 carry-over list, before executing Phase 6 and gating the hosting decision on explicit owner selection.

## Agent Memory & Tooling Notes
- **Knowledge Graph (`/gsd-graphify`):** `graphifyy` (`0.9.129`) is installed and `graphify.enabled` is `true` in `.planning/config.json`. Code-only AST graph built in `graphify-out/graph.json`.
- **Local & Git Workflow:** Issue-Driven Development (IDD) — create a GitHub Issue first, branch with `git switch -c codex/issue-<num>-<scope>`, keep `contracts/openapi.yaml` synced via `deno run -A scripts/sync-postman.ts`, and merge only via GitHub PRs with green CI (`.github/workflows/ci.yml`).
- **Free Web/Open-Source Quality Tools:** SonarLint / SonarQube Community, Semgrep, OWASP Dependency-Check, Trivy, and Gitleaks.

This file is the quick resume point for any agent (Codex, Antigravity, GSD, Claude Code). Update it when the active phase, next action, or important blocker changes.
