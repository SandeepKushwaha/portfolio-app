# Development setup

Status: backend workflow design. Service files and exact task names are created during Phase 3; this document defines their required behavior.

## Local service topology

Run the following services with Docker Compose:

- **backend** — Spring Boot REST API and owner CMS, exposed on `localhost:8080`.
- **postgres** — PostgreSQL used by the CMS, reachable to the backend on the Compose network. Do not publish its port beyond localhost in local development, and never expose it publicly in production.
- **frontend** — React app using Deno, exposed on a separate local port and allowed as the only local credentialed CORS origin. Frontend is implemented in a later phase.

The backend should support starting independently for API work, and Compose should start PostgreSQL with a health check before the backend attempts database migrations or readiness. Use a named local volume for PostgreSQL data; local reset must be an explicit documented command because it deletes development data.

## Prerequisites and versioning

At backend scaffold time, select a currently supported Java LTS and compatible Spring Boot/Spring Security versions from official documentation and record them in the build files. Require Docker Engine/Desktop with Compose v2 and Deno for frontend work. Pin runtime and container base versions; avoid floating `latest` tags.

## Configuration and secrets

- Commit `infra/.env.example` with harmless placeholders for local PostgreSQL database/user/password and application datasource configuration. Do not duplicate environment examples under `backend/`.
- Ignore `.env`, provider credential files, private keys, and production secret files.
- Do not put owner passwords, real credentials, or tokens into Compose YAML, Docker build args, source control, shell history, or logs.
- Create the initial owner through a one-time local bootstrap command or setup flow that requires the operator to supply the email and password. There must be no default admin password and no public sign-up route.
- Use a dedicated local-only password and data volume. Production credentials and keys are not reused locally.

## Required commands to implement in Phase 3

Use consistent task names in `backend/` and document their exact arguments once scaffolded:

1. Build/compile the Spring Boot app and container image.
2. Start backend plus PostgreSQL and wait for database health.
3. Apply/inspect database migrations.
4. Query the minimal readiness endpoint and public API.
5. Sign in as the local owner, then exercise a CMS draft/publish flow.
6. View backend/PostgreSQL logs, stop services, and reset only local data.

The chosen task names must appear in `backend/README.md` and this document. No command may print secrets.

## Health and startup behavior

- Define separate liveness and readiness behavior. Liveness must not fail merely because PostgreSQL or another external dependency is temporarily unavailable; readiness may report the service cannot serve CMS reads/writes until required dependencies are available.
- Expose only a minimal health endpoint needed for local orchestration. Do not expose Actuator env/config/beans/loggers/heapdump or unrestricted metrics.
- Compose must use a PostgreSQL health check (`pg_isready` or equivalent) and wait for healthy state before backend initialization. A running container alone is not proof the database is ready.
- Fail fast on invalid configuration and avoid logging connection passwords or auth data.

## Local auth, CORS, and browser session

V1 uses an app-managed email/password account for the owner, with a server-side session cookie. Local frontend origin must be exact (for example the chosen Deno dev URL), and credentialed requests must include CSRF token flow. Configure and document the exact allowed development origin when the React app port is fixed. Use a local bootstrap password that is unique and discarded before any production setup.

## PostgreSQL data lifecycle

- Use versioned database migrations from the first schema.
- Keep database credentials scoped to the app; use a separate migration/admin account only if needed.
- Persist local data in a named volume. Document a safe backup/export command and a separate destructive reset command with a clear warning in the runbook.
- Test migrations against an empty database and an existing previous schema before release.

## Troubleshooting

Document how to distinguish database-not-ready from app configuration errors, inspect Compose service status, tail logs, clear an invalid local volume, and refresh the local owner session. Never resolve configuration issues by committing secrets.

## Git and phase workflow

Use the protected-main branching and review process in [Git workflow](development/git-workflow.md). Create a phase integration branch only when that phase begins execution; use task branches for independent work, rebase only private/unshared branches, and merge reviewed changes through a PR. Fix and hotfix branches start from the appropriate main/release base. Create immutable annotated phase tags only after the phase summary and validation evidence are merged; create semantic release tags only after the Phase 6 release gate.
