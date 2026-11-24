# Roadmap

This roadmap separates completed planning from upcoming implementation. Detailed GSD plans live under `.planning/phases/`.

## Phase 1 — Product and technical foundation

- **Status:** COMPLETE
- Establish the repository layout and backend/frontend technology boundaries.
- Record the portfolio vision, initial requirements, project constraints, and staged roadmap.
- Establish shared Git, GSD, Codex, and Antigravity working conventions.
- **Completed in:** `phases/01-foundation/01-01-SUMMARY.md`
- **Done when:** shared project context and repository structure are in place for planning and implementation.
- **Requirements:** BASE-01, BASE-02

## Phase 2 — Backend architecture and delivery plan

- **Status:** COMPLETE
- Resolve content model, contact behavior, owner authentication, authorization, and PostgreSQL decisions; hosting remains gated until local validation succeeds.
- Specify public and admin API architecture, security/threat model, Docker local workflow, and GitHub delivery path.
- Produce an implementation-ready backend execution plan with acceptance criteria.
- **Done when:** the owner has a reviewed backend design and an executable implementation plan.
- **Requirements:** PORT-02, PORT-03, PORT-04, PORT-05, PORT-08, PORT-09, CMS-01, CMS-02, CMS-03, CMS-04, CMS-05
- **Completed in:** `phases/02-backend-platform/02-01-SUMMARY.md`, `phases/02-backend-platform/02-02-SUMMARY.md`, and `phases/02-backend-platform/02-03-SUMMARY.md`

## Phase 3 — Backend service foundation

- **Status:** NEXT
- Implement the Spring Boot public/admin APIs, PostgreSQL content model, owner login, security baseline, Docker workflow, and CI checks.
- After local backend checks pass, pause at a hosting decision checkpoint; production deployment is handled only after the target is selected in the launch phase.
- **Done when:** public API routes and operational controls meet the backend plan's acceptance criteria.
- **Requirements:** PORT-02, PORT-03, PORT-04, PORT-05, PORT-08, PORT-09, CMS-01, CMS-02, CMS-03, CMS-04, CMS-05
- **Plan:** `phases/03-backend-service/03-01-PLAN.md`

## Phase 4 — Frontend skeleton and API integration

- **Status:** PLANNED
- Add the React/Deno public site and private owner CMS interface as independently runnable frontend areas.
- Integrate public and authenticated admin flows against the shared API contract and document whole-app local orchestration.
- **Done when:** public visitors can browse published content and the owner can sign in and manage content locally.
- **Requirements:** PORT-06, PORT-07, PORT-08, PORT-09, CMS-01, CMS-02, CMS-04

## Phase 5 — Portfolio experience

- **Status:** PLANNED
- Implement responsive navigation, home, about/journey, work, experience, writing index/article, and contact path.
- Add metadata, accessibility, and error/empty states.
- Populate with owner-approved content and imagery.
- **Done when:** visitors can complete the core discovery and contact journeys.

## Phase 6 — Quality and launch

- **Status:** PLANNED; hosting choice is gated by Phase 3 local validation.
- Verify supported browsers/devices, accessibility basics, performance, SEO, security configuration, and deployment.
- Set up domain and production environment; publish only after content and privacy review.
- **Done when:** the production site is observable, recoverable, and ready for public use.

## Future direction — Personal publishing

Evaluate research, lifestyle, and opinion sections after the portfolio is live. Add content taxonomy, publishing workflow, search, feeds, or subscriptions only when the publishing needs are clear.
