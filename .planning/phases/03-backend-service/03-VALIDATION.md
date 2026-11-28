# Phase 3 Validation Plan

**Phase:** 03 — Backend service foundation  
**Validation mode:** Nyquist enabled  
**Run order:** unit/contract checks per task → PostgreSQL Testcontainers checks per wave → fresh Compose acceptance before the hosting checkpoint.

## Acceptance Criteria to Automated Coverage

| Requirement / acceptance criterion | Automated check | Command | Planned coverage |
|---|---|---|---|
| `CMS-01`: only the provisioned owner authenticates; no public registration; login/logout/session rotation work | Spring Security integration with PostgreSQL | PowerShell: ` .\backend\mvnw.cmd -Dtest=OwnerAuthenticationTest test`; Bash: `./backend/mvnw -Dtest=OwnerAuthenticationTest test` | owner present/absent bootstrap, valid/invalid login, session rotation, logout invalidation, anonymous admin denial |
| `CMS-02`: owner creates, edits, publishes, unpublishes and archives every CMS content type | Admin API Testcontainers suite | PowerShell: ` .\backend\mvnw.cmd -Dtest=AdminContentApiTest test`; Bash: `./backend/mvnw -Dtest=AdminContentApiTest test` | every content enum, OWNER authorization, CSRF writes, validation, slug conflict, state transitions, audit actor |
| `CMS-03`: PostgreSQL persists content with repeatable migrations and documented recovery | Flyway Testcontainers suite plus documentation keyword gate | PowerShell: ` .\backend\mvnw.cmd -Dtest=DatabaseMigrationTest test; if (-not (Select-String -Path backend/README.md,docs/development-setup.md -Pattern 'pg_dump') -or -not (Select-String -Path backend/README.md,docs/development-setup.md -Pattern 'pg_restore')) { exit 1 }`; Bash: `./backend/mvnw -Dtest=DatabaseMigrationTest test && grep -Eq 'pg_dump' backend/README.md docs/development-setup.md && grep -Eq 'pg_restore' backend/README.md docs/development-setup.md` | empty-database migration, constraints, repeated startup, documented local export/restore commands; both export and restore commands are required; all paths resolve from repository root |
| `CMS-04`: public API exposes published content only | Public API Testcontainers suite | PowerShell: ` .\backend\mvnw.cmd -Dtest=PublicContentApiTest test`; Bash: `./backend/mvnw -Dtest=PublicContentApiTest test` | every list/detail/type route excludes DRAFT and ARCHIVED, unpublished slug returns 404 |
| `CMS-05`: contact details are maintained in Markdown/YAML; no form endpoint | Contact route test plus OpenAPI lint | PowerShell: ` .\backend\mvnw.cmd -Dtest=PublicContentApiTest test; ./infra/scripts/validate-openapi.ps1`; Bash: `./backend/mvnw -Dtest=PublicContentApiTest test && ./infra/scripts/validate-openapi.sh` | contact resource loading, schema parity and absent submission route in runtime/contract |
| `PORT-02`, `PORT-03`, `PORT-04`, `PORT-05`: journey/experience, projects, published writing and contact are readable | Public API Testcontainers suite | PowerShell: ` .\backend\mvnw.cmd -Dtest=PublicContentApiTest test`; Bash: `./backend/mvnw -Dtest=PublicContentApiTest test` | all matching published portfolio routes and response DTOs |
| `PORT-08`: frontend and backend share an explicit compatible API contract | OpenAPI validator | `./infra/scripts/validate-openapi.sh` | OpenAPI 3 contract is linted with reviewed project rules; implementation tests match routes/schemas |
| `PORT-09`: documented local workflow runs with Docker and preserves local DB data | Fresh Compose acceptance | `docker compose --env-file infra/.env -f infra/compose.yaml up --build --wait` | readiness, migration, owner bootstrap, auth/CSRF, public/admin flows, stop/start persistence, reset |

## Commands

From repository root in PowerShell:

```powershell
.\backend\mvnw.cmd verify
./infra/scripts/validate-openapi.ps1
docker compose --env-file infra/.env -f infra/compose.yaml config --quiet
./infra/scripts/initialize-local-database.ps1
docker compose --env-file infra/.env -f infra/compose.yaml up --wait
```

From repository root in Bash (also used by GitHub Actions; on Windows, use the PowerShell command if Docker bind-mount path conversion fails):

```bash
./backend/mvnw verify
./infra/scripts/validate-openapi.sh
docker compose --env-file infra/.env -f infra/compose.yaml config --quiet
./infra/scripts/initialize-local-database.ps1
docker compose --env-file infra/.env -f infra/compose.yaml up --wait
```

Before Compose commands, copy `infra/.env.example` to ignored `infra/.env` and set a local database password. The initializer creates `portfolio-sandeep` (including when an existing PostgreSQL volume was initialized with another database name) and starts the backend, where Flyway creates the planned tables. No production credential is used. OpenAPI validation runs the official Redocly CLI Docker image pinned to `redocly/cli:2.82.0` with the checked-in `.redocly.yaml` ruleset. The scripts mount the repository root read-only at `/spec` and lint `/spec/contracts/openapi.yaml`.

## Phase Gate

The host-choice checkpoint is reachable only after all commands pass from a clean database and the documented manual smoke flow confirms owner bootstrap, session/CSRF, public-versus-draft isolation, all admin state transitions, contact resource behavior, health checks, restart persistence, and reset. The execution summary records exact selected runtime/image versions and results. Failure leaves the hosting checkpoint unreached.
