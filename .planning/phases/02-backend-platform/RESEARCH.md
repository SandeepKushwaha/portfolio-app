# Phase 2 research: backend, security, Docker, and agent portability

Date checked: 2026-11-24

## Findings

### Spring Security and authentication filters

Spring Security's servlet architecture is based on servlet filters and `SecurityFilterChain` selection. For this API, route policy should be declared in Spring Security configuration. Avoid a custom authentication filter unless a concrete protocol requirement cannot be served by supported Spring Security integrations. Keep authentication, authorization, exploit protection, and application validation as separate concerns.

Official reference: [Spring Security servlet architecture](https://docs.spring.io/spring-security/reference/servlet/architecture.html)

Planning implication: use the framework's security chain and supported authentication integrations. The stated public portfolio scope does not currently create an authentication requirement.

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

- Design a stateless public API first; no user auth is required for the stated v1 audience.
- Configure route-level authorization explicitly and deny unintended routes.
- Use proven Spring Security components for a future OIDC/JWT resource server; do not invent token handling.
- Choose layered container images or a multi-stage Dockerfile, expose only required health endpoints, and use Compose health conditions if a database is selected.
- Make GitHub Actions minimum-permission, protected-environment aware, and provider-specific only after the deployment target is chosen.
- Keep cross-agent project truth in Git; MCP servers and agent memory are tools, not the authoritative project record.

## Still to verify at implementation time

- Select and verify compatible Spring Boot, Java, Spring Security, Docker, and database versions from their current official docs when the scaffold is planned.
- Verify deployment platform's OIDC, health check, TLS, secret, and container registry requirements once selected.
- Research privacy, email delivery, and data retention requirements for the chosen contact flow and visitor geography before storing submissions.
