# Phase 2 — Backend architecture validation

**Status:** Design/research validation; this phase does not assert that backend APIs or infrastructure have been implemented.  
**Scope:** PORT-02/03/04/05/08/09 and CMS-01/02/03/04/05.  
**Completion evidence:** Plans 02-01 through 02-03 and their summaries.

## Required inputs

- Phase 1 repository boundaries, portfolio scope, requirements, roadmap, and agent handoff context are accepted.
- Owner decisions are captured in CONTEXT.md and SECURITY.md.
- No production host is selected; production delivery remains gated on local backend acceptance and Phase 6 quality/recovery evidence.

## Requirement-to-design evidence

| Requirement | Planning acceptance | Primary artifacts | Verification |
|---|---|---|---|
| PORT-02 | Public about/journey/experience API mapping is specified. | docs/architecture/backend.md, contracts/openapi.yaml | Inspect route and schema mapping; later validate API integration in Phase 3/4. |
| PORT-03 | Public project/work list and detail behavior is specified. | docs/architecture/backend.md, contracts/openapi.yaml, docs/api/backend-conventions.md | Confirm published-only route, pagination/detail behavior, and error conventions are contract-backed. |
| PORT-04 | Published article list/detail routes have stable slug behavior. | docs/architecture/backend.md, contracts/openapi.yaml | Confirm article list/detail operations and public state filtering exist in the draft contract. |
| PORT-05 | Public contact information has an intentional source and response flow; no contact submission route is assumed. | docs/architecture/backend.md, contracts/openapi.yaml, CONTEXT.md | Confirm contact route is read-only and contact fields are sourced from Markdown/YAML. |
| PORT-08 | Frontend and backend have a versioned explicit API boundary. | contracts/openapi.yaml, docs/api/backend-conventions.md | Validate contract syntax and route/security consistency during Phase 3; check all operations have documented response/error schemas. |
| PORT-09 | Local Docker topology, env inputs, health/readiness, data persistence, and operator commands are planned. | docs/development-setup.md, infra/README.md, docs/deployment/backend-delivery.md | Confirm Compose source path is infra/compose.yaml, secrets use ignored env/runtime mechanisms, and provider-specific deployment is deferred. |
| CMS-01 | Owner email/password login uses a server-side session; no public registration. | SECURITY.md, docs/architecture/backend.md, contracts/openapi.yaml | Trace login, session status, logout, session rotation, CSRF, and unauthorized responses. |
| CMS-02 | Owner-only create/edit/publish/unpublish/archive operations are planned. | SECURITY.md, docs/architecture/backend.md, contracts/openapi.yaml | Confirm owner authorization and lifecycle transitions; removal means soft archive. |
| CMS-03 | PostgreSQL content persistence, schema/migration direction, and backup expectations are explicit. | CONTEXT.md, docs/architecture/backend.md, docs/development-setup.md, Phase 3 research | Confirm PostgreSQL decision, migration-first operation, local volume/recovery expectations, and no production backup claim before host selection. |
| CMS-04 | Public responses expose published records only; drafts/archives remain private. | SECURITY.md, docs/architecture/backend.md, contracts/openapi.yaml | Confirm published filter is required for lists and direct-slug reads; require 404 for hidden records. |
| CMS-05 | Contact details are maintained in Markdown/YAML; submissions remain outside v1. | CONTEXT.md, docs/architecture/backend.md, contracts/openapi.yaml | Confirm no submission mutation endpoint exists and public rendering is covered in Phase 4/5. |

## Plan and research integrity checks

1. Confirm the three plans have an acyclic wave/dependency chain and each outputs the documents consumed by later plans.
2. Confirm RESEARCH.md findings cite official framework/platform sources, with exact version questions deferred to execution-time verification.
3. Confirm SECURITY.md covers unauthenticated access, owner authorization, session cookies, CSRF, CORS, rate limiting, secrets, and draft leakage.
4. Confirm the architecture, OpenAPI contract, setup guide, infra guide, and delivery guide agree on route names, auth model, PostgreSQL, Compose file path, and hosting gate.
5. Run git diff --check for the planning/documentation changes and run the GSD plan checker. Do not interpret these document checks as API or Docker runtime tests.

## Explicit implementation gates

- Phase 3 must correct and lint any OpenAPI mismatch before endpoint work.
- Verify Spring/Java/PostgreSQL versions and migration library support against official docs before scaffold.
- Verify CSRF token retrieval, session rotation/logout invalidation, browser cookie attributes, exact CORS origins, and all public/admin route policies with Phase 3 tests.
- Do not add Google OIDC/JWT or multi-user roles until local success and a real collaborator requirement.
- Do not add provider-specific deployment files until the Phase 6 decision and review pass.

## Completion decision

Phase 2 is design-complete when its three plan summaries, architecture/security/API/infra docs, and an independent plan review show no unresolved architectural conflict. Product-specific field schemas, media storage, contact submissions, exact frontend SSR package approval, and hosting/recovery targets remain explicit later gates; none are silently inferred here.
