# Phase 2 Plan — Backend architecture and delivery plan

**Phase type:** planning and decision phase; it does not build or deploy the backend.

## Goal

Resolve the backend choices and produce a reviewed, implementation-ready plan for a secure Spring Boot portfolio API, Docker-based local development, and GitHub delivery. Another agent should be able to implement Phase 3 using the artifacts without relying on this chat.

## Requirements owned

- **PORT-08:** specify the backend API contract and frontend integration boundary.
- **PORT-09:** specify local Docker development and reproducible configuration.
- **PORT-02/03/04:** define which public journey, experience, project, and article resources the backend serves; frontend presentation remains Phase 5.
- **PORT-05:** define a contact path and whether it requires a backend write endpoint. Do not treat a form as chosen until owner decision.
- Security quality goals: define public/private data, route policy, threat mitigations, and deployment secret handling.

## Recommended defaults to review with owner

These recommendations are proposals, not locked decisions:

1. Store public portfolio content as version-controlled Markdown/YAML and have Spring Boot expose read-only API resources. This avoids a database and CMS while keeping APIs useful. Revisit PostgreSQL if private editorial workflows or dynamic content become real needs.
2. Make contact a `mailto:` link for v1. Add `POST /contact` only if a form is required and email delivery, retention, privacy notice, and anti-abuse controls are decided.
3. Ship no user authentication in v1. Public content is public; no owner-only endpoint exists. If a protected authoring feature is approved later, use OIDC with Spring Security's resource-server support, not custom token filters.
4. Keep hosting provider undecided until selected. Design GitHub Actions around protected environments and OIDC where available; do not author provider-specific deployment code yet.

## Tasks

### Task 2.1 — Resolve product and platform decisions

**Output:** update `CONTEXT.md` with accepted choices for content source, contact path, persistence, hosting target (or explicit deferral), and future auth trigger. Record durable choices as ADRs in `.planning/decisions/`.

**Action:** present the recommended defaults above against alternatives and their costs; separate v1 choices from deferred capabilities. Avoid selecting paid services without owner direction.

**Verify:** every open question is marked decided/deferred with rationale and the next action. No implementation task depends on an unowned choice.

### Task 2.2 — Specify API shape and contract

**Output:** `contracts/openapi.yaml` plus API conventions in `docs/api/`.

**Action:** define profile/about, journey, experience, projects, article index/detail, and optional contact routes; define stable slugs, sort/filter/page limits, response fields, cache behavior, versioning, and Problem Details errors with request ID. Identify data that must never be returned. Keep API DTOs separate from internal content representation.

**Verify:** OpenAPI parses with a chosen validator in Phase 3; each endpoint maps to an agreed portfolio user need and has example success/error responses. If content-as-files is chosen, specify front matter/schema and validation rules. If DB is chosen, add migration and backup requirements.

### Task 2.3 — Specify security controls and threat model

**Output:** `docs/security/backend-threat-model.md` and route-policy matrix.

**Action:** cover anonymous reads, optional anonymous contact write, CORS, request limits, content validation, PII/logging, Actuator, secrets, dependencies/images, CI workflow permissions, and deploy credentials. Define explicit Spring `SecurityFilterChain` policy and fallback deny rule. Distinguish CSRF for cookie/session flows from the public stateless API; CORS is not authorization.

**Verify:** every threat has a mitigation or accepted residual risk and owner. State explicitly whether any route authenticates users. No custom filter is planned absent a concrete auth protocol need. Contact controls apply only if the contact form is approved.

### Task 2.4 — Specify Docker local development and runtime

**Output:** `docs/development-setup.md` backend section plus a Phase 3 file/command checklist.

**Action:** choose Java/Spring Boot versions using current official docs at implementation time; describe multi-stage or Spring Boot layered image, non-root runtime, configuration via environment, local Compose services, health checks, startup ordering, logs, data lifecycle if a database exists, and graceful shutdown. Keep dev secrets out of Git.

**Verify:** a clean-checkout developer runbook lists exact Phase 3 acceptance commands for build, Compose up, health, logs, shutdown, and local data reset. Database is included only if Task 2.1 selected it.

### Task 2.5 — Specify GitHub repository and delivery workflow

**Output:** `docs/deployment/backend-delivery.md` with PR/release/deploy flow and a provider decision record.

**Action:** define protected default branch, required checks, image tag identity, least-privilege GitHub Actions permissions, action pinning policy, image/dependency/secret scanning, protected deployment environment, OIDC or alternative short-lived credential approach, health smoke check, rollback, and data migration/backups if applicable. Keep production deployment conditional on chosen target.

**Verify:** the runbook identifies triggers, required checks, who can deploy, where secrets/identity live, how to verify success, and how to roll back. No credential is stored in repository files or workflow logs.

### Task 2.6 — Create the Phase 3 executable implementation plan

**Output:** `.planning/phases/03-backend-service/PLAN.md` (or the agreed GSD phase plan location), with small ordered tasks, file ownership, dependencies, commands, and measurable acceptance checks.

**Action:** sequence skeleton/health route, contract implementation, content loading/persistence, route security, error handling, Docker/local workflow, CI, then staging deployment when hosting is known. Avoid planning the full frontend here.

**Verify:** each task has a concrete change scope and verification command; acceptance criteria derive from PORT-08/09 and the decisions above; no blocker is hidden in a task.

### Task 2.7 — Cross-agent handoff and Git workflow

**Output:** update `.planning/STATE.md`; ensure root `AGENTS.md` and `.agents/rules/backend-api.md` point to canonical artifacts.

**Action:** document how Codex, Antigravity, and other agents resume, where decisions live, and the task branch/diff/commit expectations for Phase 3 implementation.

**Verify:** a new agent can identify current phase, settled decisions, open risks, next task, and required Git workflow by reading repository files only.

## Phase acceptance criteria

- Product and hosting choices needed for backend implementation are decided or explicitly deferred with an owner and re-entry trigger.
- OpenAPI and API conventions cover all chosen backend resources and the contact decision.
- Threat model and route matrix define anonymous access, any write endpoint, CORS, Actuator exposure, secrets, and future auth boundary.
- Docker runbook can be followed on a clean checkout once Phase 3 files exist, with health and service dependency expectations specified.
- GitHub delivery runbook describes PR checks, image provenance, environment protection, credentials, deploy verification, and rollback.
- Phase 3 has an executable plan with per-task file scope and measurable verification.
- `.planning/STATE.md` points to the next phase and cross-agent handoff information.

## Deferred verification

This phase produces plans and contracts, not a running service. Container build, endpoint/security tests, CI workflow execution, and deployment smoke/rollback verification belong to Phase 3 and the later launch phase. Do not report those as passed during this planning phase.
