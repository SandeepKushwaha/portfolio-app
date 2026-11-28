# ADR 0002: PostgreSQL CMS with single-owner session login

- **Status:** Accepted
- **Date:** 2026-11-24
- **Decision owners:** Product owner

## Context

The portfolio needs a private CMS to manage blogs, work/projects, experience, and other pages. The public site should show published content without a login. The owner wants Markdown/YAML for public contact details, PostgreSQL for CMS content, and a deployment target chosen only after local validation. The owner confirmed an initial app-managed email/password login with a session cookie; Google sign-in/JWT may be considered if a second editor is needed after the local version succeeds.

## Decision

- Store CMS-managed content and publication state in PostgreSQL.
- Expose anonymous read APIs for published content and authenticated owner-only admin APIs for drafts and content changes.
- Use one application-managed owner email/password account for v1, with server-side session cookie and no public registration.
- Hash passwords using Spring Security's adaptive `PasswordEncoder`; never store plaintext/reversible passwords or commit a default credential.
- Keep CSRF enabled for cookie-authenticated writes, use secure cookie attributes, and restrict credentialed CORS to exact frontend origins.
- Maintain public contact details as Markdown/YAML content. Do not accept/store contact form submissions until privacy, delivery, retention, and anti-abuse requirements are decided.
- Defer Google OIDC, JWT, invitations, and multiple roles until local checks pass and an assistant/collaborator needs access.
- Select production hosting only after the local API, PostgreSQL, login, and CMS visibility checks pass.

## Consequences

- Phase 3 must implement migration-backed PostgreSQL schema, owner bootstrap, authentication/session behavior, CSRF protection, and public-vs-draft access tests.
- The first owner credential must be provisioned through a one-time setup path or controlled operator command; default credentials and public sign-up are forbidden.
- Account recovery and password reset are launch decisions; do not expose self-service reset without an approved delivery and abuse-control plan.
- If a second editor is added, revisit identity provider, JWT need, owner/editor roles, invitations, revocation, audit policy, and session/token model.
- Hosting choice is deliberately delayed until local validation succeeds.
- Java uses `dev.kushwaha.sandeep.portfolio.app` as its base package, and persisted entity primary keys use UUID. Since V1 may already be applied, the UUID conversion is delivered as a forward Flyway migration rather than editing V1.

## Alternatives considered

- **Markdown/YAML-only content:** rejected for CMS-managed content because the owner wants an interactive CMS; remains the source format for public contact information.
- **External OIDC now:** deferred because the initial use case is one owner, and the owner selected app-managed email/password for v1.
- **JWT bearer token for the browser now:** deferred; session cookies are simpler for a single browser CMS and provide clear CSRF/session invalidation controls.
- **Public contact form:** not selected; it would introduce PII retention, email delivery, and abuse-control requirements.
