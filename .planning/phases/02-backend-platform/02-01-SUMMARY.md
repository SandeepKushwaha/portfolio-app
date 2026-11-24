# Plan 02-01 summary — API and security design

**Status:** Complete

## Delivered

- Draft public/admin API contract in `contracts/openapi.yaml`.
- API behavior and consumption rules in `docs/api/backend-conventions.md`.
- Route authorization, session, CSRF, password, and threat model in `SECURITY.md`.
- Accepted PostgreSQL CMS and single-owner email/password session decisions in `../../decisions/0002-backend-cms-and-auth.md`.

## Deferred

- Contact submissions, exact content/media schema, and multi-user identity.
- Google OIDC/JWT until local v1 validation succeeds and another editor is needed.
