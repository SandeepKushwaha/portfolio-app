# Phase 2 research: backend, security, Docker, and agent portability

Date checked: 2026-11-24

## Findings

### Spring Security and authentication filters

Spring Security's servlet architecture is based on servlet filters and `SecurityFilterChain` selection. For this API, route policy should be declared in Spring Security configuration. Avoid a custom authentication filter unless a concrete protocol requirement cannot be served by supported Spring Security integrations. Keep authentication, authorization, exploit protection, and application validation as separate concerns.

Official reference: [Spring Security servlet architecture](https://docs.spring.io/spring-security/reference/servlet/architecture.html)

Planning implication: use the framework's security chain and supported authentication integrations. Owner-only CMS operations require authentication and authorization; public content reads do not. Avoid hand-written credential/token filters.

### Passwords, sessions, and CSRF

Spring Security's `PasswordEncoder` supports adaptive one-way password hashing and recommends tuning its work factor for the actual system. Spring Security also documents session fixation protection. Its servlet support enables CSRF protection by default, including protection for login/logout; state-changing CMS operations must retain CSRF defense when browser cookies carry authentication. OWASP likewise recommends adaptive password hashing rather than plaintext or reversible encryption.

Official references: [Spring Security password storage](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html), [session management](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html), [CSRF protection](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html), [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

### Spring Boot images, health, and Docker Compose

Spring Boot supports Dockerfiles and layered container images. Actuator provides health endpoints and health groups for readiness/liveness; endpoint exposure must be configured deliberately. Docker Compose can wait for a dependency's health check when `depends_on` uses `service_healthy`; simple startup ordering alone does not mean a dependency is ready.

Official references: [Spring Boot container images](https://docs.spring.io/spring-boot/reference/packaging/container-images/), [Spring Boot Dockerfiles](https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html), [Spring Boot health endpoints](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html), [Docker Compose startup order](https://docs.docker.com/compose/how-tos/startup-order)

### Antigravity project guidance

Antigravity discovers repository-level `AGENTS.md` and `GEMINI.md` instructions and `.agents/rules/`. It supports reusable skills and workflows, and its discovery behavior varies by app/CLI, so the durable requirements and decisions should remain in ordinary Markdown under `.planning/` and `docs/`; tool-specific rules should point there.

Official references: [Antigravity rules](https://antigravity.google/docs/rules/), [customization discovery](https://antigravity.google/docs/customization-discovery/)

### GitHub deployment security

GitHub recommends secure workflow patterns for Actions, including careful handling of untrusted inputs, secrets, and deployment environments. Where the cloud target supports it, OIDC avoids long-lived cloud credentials stored as repository secrets. Exact workflow permissions and environment protection must be set for the selected provider.

Official references: [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use), [using secrets and OIDC](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)

## Planning implications

- Separate anonymous public read routes from authenticated owner CMS routes; enforce an owner role and deny unlisted routes.
- Use Spring Security's supported password encoder/authentication and session facilities; do not invent authentication filters. Keep CSRF protection for cookie-authenticated CMS writes.
- Defer Google OIDC/JWT and multi-user role architecture until local success and an actual assistant/collaborator use case.
- Choose layered container images or a multi-stage Dockerfile, expose only required health endpoints, and use Compose health conditions if a database is selected.
- Make GitHub Actions minimum-permission, protected-environment aware, and provider-specific only after the deployment target is chosen.
- Keep cross-agent project truth in Git; MCP servers and agent memory are tools, not the authoritative project record.

## Validation Architecture

Phase 2 validates the architecture and planning artifacts, not a running Spring service. The requirement-to-design matrix and handoff conditions live in 02-VALIDATION.md. Review the API contract, security model, request flows, local Compose topology, and provider-neutral delivery sequence against that matrix; use the GSD plan checker for 02-01 through 02-03 and `git diff --check` for documentation changes. Do not treat those design checks as a runtime API, security, or Docker test.

At the transition to Phase 3, the backend plan must translate each design claim into a runnable test or a named human review. In particular: session/CSRF tests, published-only list/direct-slug tests, migration/constraint tests against PostgreSQL, credentialed CORS browser checks, local Compose health/persistence, OpenAPI lint, and secret-safe CI. Phase 2 leaves these as implementation gates, not claims that the behavior already works.

The shared Git process for these artifacts and all later implementation phases is documented in `docs/development/git-workflow.md`; Phase 2 design changes merge through the project's protected-main review flow.

## Still to verify at implementation time

- Select and verify compatible Spring Boot, Java, Spring Security, Docker, and database versions from their current official docs when the scaffold is planned.
- Verify deployment platform's OIDC, health check, TLS, secret, and container registry requirements once selected.
- Research privacy, email delivery, and data retention requirements for the chosen contact flow and visitor geography before storing submissions.
