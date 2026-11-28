# Infrastructure plan

The infrastructure folder owns whole-application orchestration, environment examples, and deployment topology. This is one root Git repository with separate application directories and independently built images; do not create nested frontend/backend repositories. Service-specific Dockerfiles remain next to each app.

## Planned local files

- `infra/compose.yaml` — local PostgreSQL and Spring Boot services, private Compose network, health checks, named database volume, and a local-only backend port.
- `infra/.env.example` — placeholder local database and backend configuration. Real `.env` values remain ignored and are never committed.
- `backend/.dockerignore` — excludes build output, `.git`, local env files, credentials, and editor artifacts from the backend build context.
- `frontend/Dockerfile` and `frontend/.dockerignore` — multi-stage production image for the React 19 / Deno 2 Web Streams SSR runtime (`infra-frontend-1`), wired into `infra/compose.yaml` with automated health checks on port 3000.
- `infra/Dockerfile.unified`, `infra/entrypoint-unified.sh`, and `infra/compose.unified.yaml` — unified full-stack container packaging both the Spring Boot backend and React 19 / Deno 2 frontend with process supervision, database readiness polling, and optional owner bootstrap initialization.

The compose project should start PostgreSQL first and wait for its health check before the backend migrates the schema. The database port should be bound to loopback for optional local database tools; it must not be exposed publicly. The backend should expose only the API port. Destructive local volume reset must be a separate, clearly named command.

## Environments and secrets

- **Local:** Compose provides PostgreSQL and the backend. A developer bootstraps one owner account with a unique local password. No default credentials are committed.
- **Local database:** PostgreSQL 18 (`postgres:18-alpine`) hosts the `portfolio-sandeep` application database. `infra/scripts/initialize-local-database.ps1` creates that database idempotently for an existing named volume and starts the backend; Flyway creates the planned tables. PostgreSQL 17 is installed locally but PostgreSQL 18 is the newest installed version selected for this project.
- **CI:** GitHub Actions uses independent backend, frontend, and API-contract jobs in the root repository. Backend jobs start an ephemeral PostgreSQL service/container; frontend jobs run pinned Deno checks. Shared contract, workflow, and infra changes trigger the relevant cross-app checks. CI does not receive production credentials.
- **Production:** intentionally unspecified until Phase 3 local backend acceptance and Phase 6 whole-application quality/recovery evidence pass. Select container host, registry, database, domain/TLS, runtime secrets, backups, and rollback at the Phase 6 hosting checkpoint.

Never put secrets in Docker build args, image layers, compose files, `.env.example`, or logs. GitHub deployment uses a protected environment and short-lived OIDC credentials when supported by the selected host.

## Source of truth

- Architecture and request flows: `docs/architecture/backend.md`
- Frontend route/rendering/data/security architecture: `docs/architecture/frontend.md`
- Single-repository CI and independent frontend/backend images: `docs/deployment/application-delivery.md`
- Local service behavior: `docs/development-setup.md`
- Security boundaries: `.planning/phases/02-backend-platform/SECURITY.md`
- Implementation research/context: `.planning/phases/03-backend-service/03-RESEARCH.md` and `.planning/phases/03-backend-service/CONTEXT.md`
- Hosting and CI/CD gate: `docs/deployment/backend-delivery.md`
- Backend implementation research/validation: `.planning/phases/03-backend-service/03-RESEARCH.md` and `.planning/phases/03-backend-service/03-VALIDATION.md`
- Backend implementation sequence: `.planning/phases/03-backend-service/03-01-PLAN.md`
- Frontend/API local integration: `.planning/phases/04-frontend-integration/04-06-PLAN.md`
- Frontend rendering, API/security boundary, Deno runtime, CI, and production image contract: `docs/architecture/frontend.md` and `frontend/README.md`
- Public visitor experience: `.planning/phases/05-portfolio-experience/05-RESEARCH.md`, `.planning/phases/05-portfolio-experience/05-VALIDATION.md`, and plans `05-01` through `05-03`
- Quality/launch checks and host checkpoint: `.planning/phases/06-quality-launch/06-RESEARCH.md` and `.planning/phases/06-quality-launch/06-VALIDATION.md`
- Conditional staging and release sequence: `.planning/phases/06-quality-launch/06-03-PLAN.md`

Infrastructure implementation starts in Phase 3 after the architecture/security docs are reviewed. Do not add provider-specific deployment files before the Phase 6 quality/recovery gates and owner hosting decision.

## Portable agent reference skills

The repository includes Docker-authored skills in `.agents/skills/` for Docker project foundations, hardened image build strategies, and Compose patterns; Microsoft's PostgreSQL best-practices skill; and Deno's official runtime skill. The project-specific `portfolio-react-deno` skill records this app's React/API/security conventions. Compatible agents can discover these shared skills. External skill source commits and content hashes are recorded in root `skills-lock.json`; review skill contents before use and update the lock deliberately when refreshing them. Skills supplement, but do not replace, project plans and official documentation. No PostgreSQL MCP server or database connection is configured.
