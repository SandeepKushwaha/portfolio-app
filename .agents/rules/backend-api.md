# Backend API and security rules

Follow `.planning/phases/02-backend-platform/CONTEXT.md`, `RESEARCH.md`, and `PLAN.md` as the current backend planning baseline. They are authoritative for scope and open decisions.

- Public portfolio reads do not require authentication.
- Do not add a custom authentication filter, token issuer, admin endpoints, or CMS without an approved use case.
- When implementing security, use explicit Spring Security `SecurityFilterChain` configuration, restrictive CORS, validation, and deny-by-default route policy.
- Never expose credentials or sensitive actuator endpoints. Avoid logging contact message bodies or other unnecessary personal data.
- Reflect API changes in `contracts/openapi.yaml` and keep error behavior consistent.
- Use Git branches and reviewable commits for major work as specified in root `AGENTS.md`.
