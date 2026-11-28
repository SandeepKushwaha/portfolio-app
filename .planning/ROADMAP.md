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

- **Status:** NEXT (Active Working Stage)
- Add the React/Deno public site and private owner CMS interface as independently runnable frontend areas.
- Integrate public and authenticated admin flows against the shared API contract and document whole-app local orchestration.
- **Done when:** public visitors can browse published content and the owner can sign in and manage content locally.
- **Requirements:** PORT-06, PORT-07, PORT-08, PORT-09, CMS-01, CMS-02, CMS-04
- **Research:** `phases/04-frontend-integration/04-RESEARCH.md`
- **Plans:** `04-01-PLAN.md` → `04-02-PLAN.md` → `04-03-PLAN.md` → `04-04-PLAN.md` → `04-05-PLAN.md` → `04-06-PLAN.md`
- **Validation:** `phases/04-frontend-integration/04-VALIDATION.md`
- **Review:** `phases/04-frontend-integration/PLAN-REVIEW.md`

## Phase 5 — Portfolio experience

- **Status:** PLANNED
- Implement responsive navigation, home, about/journey, work, experience, writing index/article, and contact path.
- Add metadata, accessibility, and error/empty states.
- Populate with owner-approved content and imagery.
- **Done when:** visitors can complete the core discovery and contact journeys.
- **Requirements:** PORT-01, PORT-02, PORT-03, PORT-04, PORT-05, PORT-06, PORT-07, PORT-08, CMS-04, CMS-05
- **Research:** `phases/05-portfolio-experience/05-RESEARCH.md`
- **Plans:** `phases/05-portfolio-experience/05-01-PLAN.md` → `05-02-PLAN.md` → `05-03-PLAN.md`
- **Validation:** `phases/05-portfolio-experience/05-VALIDATION.md`
- **Review:** `phases/05-portfolio-experience/PLAN-REVIEW.md`

## Phase 6 — Quality and launch

- **Status:** PLANNED; hosting choice is gated by Phase 3 local validation and Phase 6 quality/recovery evidence.
- Verify supported browsers/devices, accessibility basics, performance, SEO, security configuration, and deployment.
- Set up domain and production environment; publish only after content and privacy review.
- **Done when:** the production site is observable, recoverable, and ready for public use.
- **Requirements:** PORT-06, PORT-07, PORT-08, PORT-09, CMS-01, CMS-02, CMS-03, CMS-04, CMS-05
- **Research:** `phases/06-quality-launch/06-RESEARCH.md`
- **Plans:** `06-01-PLAN.md` → `06-02-PLAN.md` → `06-03-PLAN.md`
- **Validation:** `phases/06-quality-launch/06-VALIDATION.md`
- **Review:** `phases/06-quality-launch/PLAN-REVIEW.md`

## Future direction — Personal publishing

Evaluate research, lifestyle, and opinion sections after the portfolio is live. Add content taxonomy, publishing workflow, search, feeds, or subscriptions only when the publishing needs are clear.
