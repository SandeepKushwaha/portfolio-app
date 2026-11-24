# Roadmap

This is a starter roadmap. Each phase should get a detailed plan before implementation.

## Phase 1 — Product and technical foundation

- Confirm v1 audience, content inventory, visual direction, and contact method.
- Decide content ownership and whether the backend serves content in v1.
- Record architecture decisions and local development conventions.
- **Done when:** scope and implementation choices are specific enough to build the first vertical slice.

## Phase 2 — Backend architecture and delivery plan

- Resolve backend content ownership, contact, persistence, and hosting decisions.
- Specify API architecture, security/threat model, Docker local workflow, and GitHub delivery path.
- Produce an implementation-ready backend execution plan with acceptance criteria.
- **Done when:** the owner has a reviewed backend design and an executable implementation plan.

## Phase 3 — Backend service foundation

- Implement the Spring Boot API, selected content source, security baseline, Docker workflow, and CI checks.
- Deploy to a non-production environment once the host is selected.
- **Done when:** public API routes and operational controls meet the backend plan's acceptance criteria.

## Phase 4 — Frontend skeleton and API integration

- Add the React/Deno frontend as an independently runnable application.
- Integrate against the shared API contract and document whole-app local orchestration.
- **Done when:** frontend and backend can run together locally with contract-aligned behavior.

## Phase 5 — Portfolio experience

- Implement responsive navigation, home, about/journey, work, experience, writing index/article, and contact path.
- Add metadata, accessibility, and error/empty states.
- Populate with owner-approved content and imagery.
- **Done when:** visitors can complete the core discovery and contact journeys.

## Phase 6 — Quality and launch

- Verify supported browsers/devices, accessibility basics, performance, SEO, security configuration, and deployment.
- Set up domain and production environment; publish only after content and privacy review.
- **Done when:** the production site is observable, recoverable, and ready for public use.

## Future direction — Personal publishing

Evaluate research, lifestyle, and opinion sections after the portfolio is live. Add content taxonomy, publishing workflow, search, feeds, or subscriptions only when the publishing needs are clear.
