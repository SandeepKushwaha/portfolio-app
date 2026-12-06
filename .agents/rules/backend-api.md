# Backend API and security rules

Follow `.planning/phases/02-backend-platform/CONTEXT.md`, `RESEARCH.md`, and `02-01-PLAN.md` as the current backend planning baseline. They are authoritative for scope and open decisions.

- Public portfolio reads do not require authentication; CMS write operations require owner authorization.
- Do not add public registration, custom authentication filters, or a custom token issuer. Use the identity model accepted in the backend phase decisions.
- When implementing security, use explicit Spring Security `SecurityFilterChain` configuration, restrictive CORS, CSRF protection for cookie-authenticated writes, validation, and deny-by-default route policy.
- Never expose credentials or sensitive actuator endpoints. Avoid logging contact message bodies or other unnecessary personal data.
- Treat `contracts/openapi.yaml` as the API source of truth and keep error behavior consistent. After any endpoint or request/response/auth behavior change, regenerate `contracts/postman/portfolio-backend.postman_collection.json` with `deno run -A scripts/sync-postman.ts` from the repository root, or `deno task postman:sync` from `frontend/`. Review and commit the generated collection with the contract and implementation. Never hand-edit the generated collection; update the contract or generator. CI verifies that regeneration produces no collection diff. These shared rules apply to every coding agent using this repository.
- Use Git branches and reviewable commits for major work as specified in root `AGENTS.md`.
