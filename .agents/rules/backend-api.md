# Backend API and security rules

Follow `.planning/phases/02-backend-platform/CONTEXT.md`, `RESEARCH.md`, and `02-01-PLAN.md` as the current backend planning baseline. They are authoritative for scope and open decisions.

- Public portfolio reads do not require authentication; CMS write operations require owner authorization.
- Do not add public registration, custom authentication filters, or a custom token issuer. Use the identity model accepted in the backend phase decisions.
- When implementing security, use explicit Spring Security `SecurityFilterChain` configuration, restrictive CORS, CSRF protection for cookie-authenticated writes, validation, and deny-by-default route policy.
- Never expose credentials or sensitive actuator endpoints. Avoid logging contact message bodies or other unnecessary personal data.
- Reflect API changes in `contracts/openapi.yaml` and keep error behavior consistent.
- Use Git branches and reviewable commits for major work as specified in root `AGENTS.md`.
