# Roadmap

This roadmap separates completed planning from upcoming implementation. Detailed GSD plans live under `.planning/phases/`; phase/task branch, rebase/merge, fix/hotfix, and tag rules live in `docs/development/git-workflow.md`.

## Phase 1 — Product and technical foundation

- **Status:** COMPLETE
- Establish the repository layout and backend/frontend technology boundaries.
- Record the portfolio vision, initial requirements, project constraints, and staged roadmap.
- Establish shared Git, GSD, Codex, and Antigravity working conventions.
- **Completed in:** `phases/01-foundation/01-01-SUMMARY.md`
- **Done when:** shared project context and repository structure are in place for planning and implementation.
- **Requirements:** BASE-01, BASE-02
- **Research:** `phases/01-foundation/01-RESEARCH.md`
- **Plan:** `phases/01-foundation/01-01-PLAN.md`
- **Validation:** `phases/01-foundation/01-VALIDATION.md`
- **Review:** `phases/01-foundation/PLAN-REVIEW.md`

## Phase 2 — Backend architecture and delivery plan

- **Status:** COMPLETE
- Resolve content model, contact behavior, owner authentication, authorization, and PostgreSQL decisions; hosting remains gated until local backend acceptance and whole-application quality/recovery checks succeed.
- Specify public and admin API architecture, security/threat model, Docker local workflow, and GitHub delivery path.
- Produce an implementation-ready backend execution plan with acceptance criteria.
- **Done when:** the owner has a reviewed backend design and an executable implementation plan.
- **Requirements:** PORT-02, PORT-03, PORT-04, PORT-05, PORT-08, PORT-09, CMS-01, CMS-02, CMS-03, CMS-04, CMS-05
- **Research:** `phases/02-backend-platform/RESEARCH.md`
- **Plans:** `02-01-PLAN.md` → `02-02-PLAN.md` → `02-03-PLAN.md`
- **Validation:** `phases/02-backend-platform/02-VALIDATION.md`
- **Review:** `phases/02-backend-platform/PLAN-REVIEW.md`
- **Completed in:** `phases/02-backend-platform/02-01-SUMMARY.md`, `phases/02-backend-platform/02-02-SUMMARY.md`, and `phases/02-backend-platform/02-03-SUMMARY.md`

## Phase 3 — Backend service foundation

- **Status:** COMPLETE
- Implement the Spring Boot public/admin APIs, PostgreSQL content model, owner login, security baseline, Docker workflow, and CI checks.
- After local backend checks pass, record acceptance evidence and hand off to frontend integration. Phase 6 owns the hosting decision after whole-application quality/recovery checks; production setup follows only after an explicit selection.
- **Done when:** public API routes and operational controls meet the backend plan's acceptance criteria.
- **Requirements:** PORT-02, PORT-03, PORT-04, PORT-05, PORT-08, PORT-09, CMS-01, CMS-02, CMS-03, CMS-04, CMS-05
- **Research:** `phases/03-backend-service/03-RESEARCH.md`
- **Plans:** `phases/03-backend-service/03-01-PLAN.md` → `03-02-PLAN.md` → `03-03-PLAN.md` → `03-04-PLAN.md`
- **Validation:** `phases/03-backend-service/03-VALIDATION.md`
- **Review:** `phases/03-backend-service/PLAN-REVIEW.md`
- **Completed in:** `phases/03-backend-service/03-01-SUMMARY.md`, `phases/03-backend-service/03-02-SUMMARY.md`, `phases/03-backend-service/03-03-SUMMARY.md`, and `phases/03-backend-service/03-04-SUMMARY.md`
- **Milestone tag:** `phase-03-backend-service-complete`

## Phase 4 — Frontend skeleton and API integration

- **Status:** COMPLETE (`phase-04-frontend-integration-complete`, merged via PR #17)
- Add the React/Deno public site and private owner CMS interface as independently runnable frontend areas.
- Integrate public and authenticated admin flows against the shared API contract and document whole-app local orchestration.
- **Done when:** public visitors can browse published content and the owner can sign in and manage content locally.
- **Requirements:** PORT-06, PORT-07, PORT-08, PORT-09, CMS-01, CMS-02, CMS-04
- **Research:** `phases/04-frontend-integration/04-RESEARCH.md`
- **Plans:** `04-01-PLAN.md` → `04-02-PLAN.md` → `04-03-PLAN.md` → `04-04-PLAN.md` → `04-05-PLAN.md` → `04-06-PLAN.md`
- **Validation:** `phases/04-frontend-integration/04-VALIDATION.md`
- **Review:** `phases/04-frontend-integration/PLAN-REVIEW.md`
- **Milestone tag:** `phase-04-frontend-integration-complete`

## Phase 5 — Portfolio experience

- **Status:** COMPLETE — shipped to `main` via PR #61 (tag `phase-05-portfolio-experience-complete`); independently verified in `05-VERIFICATION.md` (VERIFIED_WITH_GAPS, 14 PASS / 5 PARTIAL / 0 FAIL) and security-audited in `05-SECURITY.md` (OPEN_THREATS, non-blocking).
- Establish Tailwind CSS v4 design tokens, Dark/Light mode + 4 customizable accent presets, Standard/Wide/Full layout widths, Zero-FOUC SSR initialization, 12 centralized shadcn/ui primitives, `motion/react` wrappers, interactive Three.js 3D background canvas, and dual-theme Markdown rendering.
- Deliver interactive visitor showcases: CMS-driven landing hero with pulsing availability beacon and optional profile media, interactive engineering journey timeline with scroll-progress spine, filterable projects & articles with reading time, sticky TOC, share actions, and view counters.
- Enable direct PostgreSQL `site_settings` (`V3` + `V5`) contact, presence, bio/SEO meta, branding/media, and default theme editing via CMS `ContactSettingsForm`, plus owner PNG/JPEG media upload (`V6`, `MediaController`, `ImageUploadField`) backed by a named Docker volume.
- Add visitor inquiry ("Work with Me") submission (`V4`) with honeypot + salted IP-hash rate limiting, privacy-preserving article/project view counters, TanStack Query/Store state management, 4-tab Admin CMS (`AnalyticsOverview`, Content CRUD, `InquiryInbox` triage, `ContactSettingsForm`), and `/hallmark`-guided visual polish.
- Deliver enterprise SEO foundation (`seo.ts`, `sitemap.xml`, `robots.txt`, `og-default.svg`) and full architecture documentation sync.
- **Done when:** visitors experience the responsive, theme-customizable, 3D-enhanced showcases and submit inquiries safely, while the owner manages settings, media, views, and inquiries via the CMS with green CI and Nyquist acceptance evidence.
- **Requirements:** PORT-01, PORT-02, PORT-03, PORT-04, PORT-05, PORT-06, PORT-07, PORT-08, PORT-09, PORT-10, PORT-11, PORT-12, CMS-01, CMS-03, CMS-04, CMS-05, CMS-06, CMS-07, CMS-08
- **Design Contract:** `phases/05-portfolio-experience/05-UI-SPEC.md`
- **Research:** `phases/05-portfolio-experience/05-RESEARCH.md`
- **Plans:** `05-01-PLAN.md` → `05-02-PLAN.md` → `05-03-PLAN.md` → `05-04-PLAN.md` → `05-05-PLAN.md` → `05-06-PLAN.md` → `05-07-PLAN.md` → `05-08-PLAN.md` → `05-09-PLAN.md` → `05-10-PLAN.md` → `05-11-PLAN.md`
- **Validation:** `phases/05-portfolio-experience/05-VALIDATION.md`
- **Review:** `phases/05-portfolio-experience/PLAN-REVIEW.md`, `phases/05-portfolio-experience/05-10-REVIEW.md`
- **Completed in:** `05-01-SUMMARY.md` through `05-11-SUMMARY.md`
- **Verified:** `phases/05-portfolio-experience/05-VERIFICATION.md` — 14 PASS / 5 PARTIAL (PORT-07, PORT-12, CMS-05, CMS-06, CMS-07) / 0 FAIL / 0 blockers.
- **Security:** `phases/05-portfolio-experience/05-SECURITY.md` — no High/Critical; Medium findings carried to Phase 6.
- **Milestone tag:** `phase-05-portfolio-experience-complete`

## Phase 6 — Quality and launch

- **Status:** PLANNED; hosting choice is gated by Phase 3 local validation and Phase 6 quality/recovery evidence.
- Verify supported browsers/devices, accessibility basics, performance, SEO, security configuration, and deployment.
- **Carry-over from Phase 5:** add the missing backend integration tests (inquiry/honeypot/429, view increments, admin settings + CSRF, JSONB pagination counts); wire per-route `buildMetaTags()`/JSON-LD and expand the sitemap; live-wire contact `location`/`socialLinks` settings; resolve the security Medium findings (`X-Forwarded-For` trust, session-cookie `Secure`, actuator detail exposure); add project-view tracking/detail route; complete browser, keyboard, screen-reader, and visual UAT.
- Set up domain and production environment; publish only after content and privacy review.
- **Done when:** the production site is observable, recoverable, and ready for public use.
- **Requirements:** PORT-06, PORT-07, PORT-08, PORT-09, CMS-01, CMS-02, CMS-03, CMS-04, CMS-05
- **Research:** `phases/06-quality-launch/06-RESEARCH.md`
- **Plans:** `06-01-PLAN.md` → `06-02-PLAN.md` → `06-03-PLAN.md`
- **Validation:** `phases/06-quality-launch/06-VALIDATION.md`
- **Review:** `phases/06-quality-launch/PLAN-REVIEW.md`

## Future direction — Personal publishing

Evaluate research, lifestyle, and opinion sections after the portfolio is live. Add content taxonomy, publishing workflow, search, feeds, or subscriptions only when the publishing needs are clear.
