# Phase 2 context: Backend platform

## Goal

Plan the Spring Boot backend foundation for the portfolio: a stable public API, explicit security posture, Docker-based local workflow, and a GitHub-based CI/CD path suitable for a small personal project.

## User and content model assumptions

- Public visitors can browse the portfolio without signing in.
- The owner is the only editor. There is no public account system, comments, or administration UI in the first release.
- Expected content: profile/about, journey or experience entries, projects, and published writing. Contact is a public submission/use case whose final delivery method remains to be chosen.
- Research, lifestyle, and opinion content may be added later; content categories/tags should not hard-code only today's labels.
- Backend use is explicitly desired, but whether it owns all portfolio content, only contact, or a hybrid remains a decision to settle before implementation.

## Recommended planning baseline (proposals, not accepted decisions)

- Keep API resources under `/api/v1`; publish the contract in `contracts/openapi.yaml`.
- Separate web/API DTOs from persistence entities. Keep endpoints resource-oriented and public reads cacheable where appropriate.
- Use Spring Security's `SecurityFilterChain` for explicit route policy. Permit intended public `GET` reads, validate and constrain any public `POST`, deny unlisted routes, and expose only the minimal health endpoint.
- Do not add a custom authentication filter or JWT issuance for v1 unless a real protected user flow is approved. If future owner-only endpoints are introduced, prefer an external OIDC identity provider and Spring Security OAuth2 Resource Server support over bespoke token parsing.
- If browser credentials/cookies are ever used, revisit CSRF and same-site cookie policy. Configure CORS to exact deployed frontend origins; CORS is not authentication.
- For contact submissions, define validation, payload limits, spam/rate controls, safe logging (no message body or secrets), and a generic response that does not leak delivery/provider details.
- Use Docker Compose for local service orchestration. Use health/readiness checks and named volumes for local state; do not bake secrets into images or compose files.
- GitHub Actions should run checks on pull requests, build/publish immutable container images from protected branches/tags, and deploy through a protected environment. Prefer short-lived OIDC cloud credentials where the target supports them.
- For the simplest v1 content workflow, consider committed Markdown/YAML served through read-only API endpoints and a `mailto:` contact path; this avoids a database, admin UI, and stored contact PII. The owner should accept or replace these defaults in Task 2.1.

## Decisions to make before implementation

1. **Content ownership:** Spring API + database, versioned content files served by backend, or hybrid. Recommendation: choose the simplest owner-maintained source that meets the need for backend experience; avoid building an admin CMS as an unstated requirement.
2. **Contact behavior:** mail link only, backend form with email provider, or both. If a form is chosen, identify provider, retention, consent/privacy copy, and abuse limits.
3. **Persistence:** whether v1 needs PostgreSQL; if yes, schema/migrations, local volume, backup/restore, and production database responsibility.
4. **Hosting target:** container platform/VM choice, registry, domain/TLS termination, secrets store, and health-check expectations.
5. **Auth trigger:** exactly which future use case justifies owner login; public content access alone does not.

## Non-goals for this phase

- Building all portfolio pages or writing final personal copy.
- Public registration, comments, social login, or an admin CMS.
- Selecting a paid hosting/email/identity provider without the owner deciding.
- Committing credentials, production secrets, or deployment target-specific workflows before the hosting target is known.
