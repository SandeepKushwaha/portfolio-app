# Phase 2 context: Backend platform

## Goal

Plan the Spring Boot backend foundation for the portfolio: a stable public API, explicit security posture, Docker-based local workflow, and a GitHub-based CI/CD path suitable for a small personal project.

## User and content model decisions from the owner

- Public visitors can browse the portfolio without signing in.
- The owner needs a private login-protected CMS to add/manage blogs, work, experience, projects, and other pages.
- PostgreSQL is selected for CMS-managed content.
- V1 authentication is application-managed email/password with a server-side session cookie; the CMS starts with one owner account and no public registration.
- Google sign-in and JWT-based API auth are future options only after local validation succeeds and there is a multi-user need (for example, adding an assistant).
- Contact content/details should be maintained in Markdown/YAML. Contact form submissions are not yet decided.
- There is no public registration, visitor account, comments, or social feed in the first release.
- Research, lifestyle, and opinion content may be added later; content categories/tags should not hard-code only today's labels.
- The backend owns persistent CMS content and exposes public read APIs plus protected owner write operations.

## Planning baseline

- Keep API resources under `/api/v1`; publish the contract in `contracts/openapi.yaml`.
- Separate API DTOs from persistence entities. Keep public reads cacheable where appropriate and admin routes private.
- Use Spring Security `SecurityFilterChain` for explicit route policy. Allow anonymous public reads, authenticate CMS operations, apply owner/admin authorization, deny unlisted routes, and expose only the minimal health endpoint.
- Use Spring Security's supported username/password authentication with an adaptive `PasswordEncoder`, server-side session, secure cookie attributes, and CSRF protection for all state-changing browser operations. Do not implement a custom login filter. Use exact frontend origins in credentialed CORS; CORS is not authentication.
- Bootstrap the first owner through a one-time setup path with no committed/default credentials; public registration and password reset are out of v1 until recovery requirements are decided.
- Contact details/content are Markdown/YAML; if contact submissions are later added, define validation, payload limits, spam/rate controls, safe logging, retention, and a generic response.
- Use Docker Compose for local backend + PostgreSQL. Use health/readiness checks and named local database volumes; do not bake secrets into images or compose files.
- GitHub Actions should run checks on pull requests, build/publish immutable container images from protected branches/tags, and deploy through a protected environment. Prefer short-lived OIDC cloud credentials where the target supports them.

## Decisions to make before implementation

1. **CMS content details:** draft/publish workflow, content types/fields, ordering, slug uniqueness, Markdown rendering/sanitization, image/media storage, and deletion/restore behavior.
2. **Contact behavior:** Markdown/YAML contact details are requested; whether an API form stores/transmits submissions remains undecided.
3. **Hosting target:** choose only after local API/database/auth checks pass; then decide platform, registry, domain/TLS, secrets store, backup plan, and health checks.
4. **Future multi-user access:** if an assistant needs access, decide roles/invitation/revocation and evaluate Google OIDC/JWT then. Do not add these in v1 by anticipation.

## Non-goals for this phase

- Building all portfolio pages or writing final personal copy.
- Public registration, visitor accounts, comments, or social feed.
- Selecting a paid hosting/email/identity provider without the owner deciding.
- Committing credentials, production secrets, or deployment target-specific workflows before the hosting target is known.
