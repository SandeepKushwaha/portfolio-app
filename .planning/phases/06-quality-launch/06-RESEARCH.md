# Phase 6: Quality and Launch — Research

**Researched:** 2026-11-24  
**Domain:** Production readiness, security verification, deployment, operations, recovery  
**Confidence:** HIGH for framework and platform behaviors cited from official documentation; MEDIUM for provider-neutral recommendations because the hosting platform and account plan are intentionally undecided.

<user_constraints>
## User Constraints

### Locked Decisions
- Backend is a Spring Boot service in `backend/`; frontend is a separate React/Deno app in `frontend/`.
- Use PostgreSQL for CMS content and owner data.
- V1 owner authentication is app-managed email/password with a server-side session cookie; no public registration.
- Public reads are anonymous and expose published content only. Owner CMS operations require authentication.
- Use Spring Security `SecurityFilterChain`, adaptive password hashing, CSRF protection, exact-origin CORS, and a one-time owner bootstrap.
- The public API is versioned under `/api/v1`.
- Contact details/content use Markdown/YAML; no contact submission endpoint is in the current contract.
- Use Docker Compose for local application + PostgreSQL development, with persistent local database storage.
- Establish successful local validation before choosing a hosting provider. Hosting-specific deployment work is deferred until that gate.
- Google sign-in/OIDC and JWT are deferred until local validation succeeds and a multi-user use case exists.
- Read and review the backend architecture, API conventions, OpenAPI contract, and security model before implementing endpoints; keep API changes reflected in `contracts/`.
- Keep secrets and machine-specific configuration out of Git, images, prompts, and committed MCP configuration.
- Use Git deliberately for major changes, review diffs, and keep commits reviewable; update `.planning/STATE.md` when the next step changes.

### Agent Discretion
- Select deployment platform, registry, database service, secret integration, and monitoring after the local acceptance gate, based on the portfolio’s actual traffic, cost, recovery, and operational needs.
- Define practical availability, backup retention, recovery point (RPO), recovery time (RTO), and alert thresholds before production; do not invent these values in code or documentation.
- Use a proportionate OWASP ASVS checklist and automated controls appropriate to a small public portfolio with one owner account.

### Deferred Ideas (OUT OF SCOPE)
- Production hosting selection or provider-specific deployment configuration before Phase 3 local acceptance passes.
- Google sign-in/OIDC, JWT, public registration, and multi-user administration absent a real collaborator need.
- Contact form/submission storage, email delivery, analytics, and other unapproved data collection.
- Kubernetes, high-availability architecture, or complex observability infrastructure without demonstrated scale or platform need.
</user_constraints>

## Summary

Phase 6 should turn completed local validation into a production decision and release process. First verify the complete app against the already agreed route, session, CSRF, content privacy, OpenAPI, browser, accessibility, performance, and SEO criteria. Only after Phase 3’s local acceptance gate has passed should the owner compare actual hosting options and choose a platform. Keep production deployment provider-neutral until that decision. The existing delivery plan already calls for immutable commit-identified images, protected deployment environments, and promoting the same image that passed staging checks.

For a small CMS-backed portfolio, compare a managed container runtime with managed PostgreSQL against a self-managed Docker VPS. Prefer the lowest-operations option that meets the owner’s cost and recovery goals; do not select a vendor from this research. At the gate, verify the provider’s current service limits, supported Java/container deployment path, PostgreSQL version/maintenance, private networking/TLS, backups and restore, secret integration, deployment rollback, account-plan restrictions, region, data location, and total recurring cost using the provider’s primary documentation. A platform choice must include a documented restore drill and a recovery plan, not just a successful deploy.

**Primary recommendation:** Keep Phase 6 as a sequence of quality evidence → local acceptance confirmation → hosting decision → production readiness configuration → staged deployment → public launch/rollback rehearsal. Make every gate evidence-based, use exact immutable image identity, maintain backward-compatible database changes through rollout, and document unresolved owner decisions such as RPO/RTO before accepting production risk.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Session, CSRF, authorization and HTTP security behavior | API / Backend | Browser / Client | Spring Security enforces the existing cookie-auth model; React must send credentials and CSRF tokens correctly. |
| TLS termination, domain routing, public frontend/API origin policy | Hosting / Edge | API / Backend | Platform ingress terminates or forwards TLS; app must trust proxy headers only from the selected ingress and keep exact CORS origins. |
| PostgreSQL migrations, backup and recovery | Database / Storage | API / Backend | PostgreSQL/provider owns durable state and recovery primitives; migration scripts and backward-compatible release sequencing remain application responsibilities. |
| Image creation and release provenance | GitHub Actions / Build | Container Registry | CI builds the artifact from reviewed source; registry stores the immutable image identity and build metadata. |
| Availability probes, logs, alerts and operational response | Hosting / Operations | API / Backend | Platform consumes health signals; application emits minimal useful health and safe structured operational logs. |
| Public site content quality, SEO, keyboard/mobile behavior | Browser / Client | API / Backend | Frontend owns rendering and metadata; backend contract and published content must supply stable, correct content. |

## Standard Stack

### Core

| Component | Version guidance | Purpose | Why standard |
|---|---|---|---|
| Existing Spring Boot application and Spring Security | Keep the Phase 3 selected supported release; recheck that release’s docs at execution. | Health, graceful lifecycle, secure session and route policy | The project already selected this stack; Actuator exposes availability state and health groups. [CITED: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html] |
| PostgreSQL | Keep the Phase 3 selected supported major and current minor, subject to chosen provider support. | CMS persistence and migration target | User-selected store; use logical export/restore for portable recovery and provider backups/PITR where supported and justified. [CITED: https://www.postgresql.org/docs/current/app-pgdump.html] [CITED: https://www.postgresql.org/docs/current/continuous-archiving.html] |
| Docker OCI image and selected container platform | Exact supported base-image tag/digest policy to be decided at execution; do not use floating `latest` as production identity. | Deploy backend artifact | Multi-stage image, minimal runtime, non-root user, and build attestations improve artifact separation and traceability. [CITED: https://docs.docker.com/build/building/best-practices/] [CITED: https://docs.docker.com/build/metadata/attestations/] |
| GitHub Actions | Pin third-party actions to reviewed full commit SHAs; exact action revisions must be checked immediately before implementation. | PR validation, release build, gated deployment | GitHub documents SHA pinning, least-privilege token permissions, and environment protection. [CITED: https://docs.github.com/en/actions/reference/security/secure-use] [CITED: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments] |
| OWASP ASVS | Use versioned ASVS 5.0.0 references at research time; verify current stable version when Phase 6 executes. | Security verification checklist | ASVS gives a versioned way to express and test application security controls. [CITED: https://asvs.owasp.org/] |

### Supporting

| Component | Version guidance | Purpose | When to use |
|---|---|---|---|
| GitHub Actions OIDC federation | Depends on selected cloud provider trust configuration | Short-lived deploy credentials | Prefer when the selected provider supports OIDC; scope trust to the protected repo, branch/environment, audience and required claims. [CITED: https://docs.github.com/en/actions/reference/security/oidc] |
| Provider-managed PostgreSQL backup/PITR | Verify current retention, restore granularity, encryption, regions, export and pricing at the decision gate | Automated database recovery | Use managed backup as routine operational protection if selected provider offers it; still run restore drills. |
| `pg_dump` / `pg_restore` | Match client tools to chosen PostgreSQL major; verify cross-version and restore behavior before the runbook is finalized | Portable logical export and restore | Use for a portable logical backup/export or migration. Logical dumps alone do not provide WAL-based point-in-time recovery. [CITED: https://www.postgresql.org/docs/current/app-pgdump.html] [CITED: https://www.postgresql.org/docs/current/continuous-archiving.html] |
| Docker BuildKit attestations | Verify selected builder/registry preserves attestations | SBOM and provenance | Enable when CI build/export path supports it; confirm registry can expose and retain SBOM/provenance metadata. [CITED: https://docs.docker.com/build/metadata/attestations/] |

### Alternatives Considered

| Instead of | Could use | Tradeoff |
|---|---|---|
| Managed container + managed PostgreSQL | Dockerized backend + PostgreSQL on one VPS | VPS may have a lower entry price and simple Docker workflow, but the owner takes on OS patching, database hardening, backup storage, restore testing, monitoring, and availability responsibilities. Compare total operating effort and cost. |
| Managed PostgreSQL backups | Self-managed `pg_dump` jobs and encrypted object storage | More provider portability and direct control, but the owner must schedule, encrypt, retain, monitor, and restore-test the exports. |
| OIDC short-lived deployment identity | Protected GitHub Environment secrets for a long-lived token | OIDC reduces long-lived credential handling if supported; otherwise a narrowly scoped, rotated secret is the fallback, with explicit owner and expiration/rotation procedures. [CITED: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers] |
| Kubernetes | A simpler container app platform or VPS | Kubernetes adds operational and configuration work not justified for this single-service portfolio unless the selected environment or future scale requires it. This is a planning recommendation, not a claim about any provider’s capabilities. |

**Version verification:** At execution, record provider docs and price/plan dates, current Spring/Java/PostgreSQL compatibility, exact GitHub Action SHAs, Docker builder/registry attestation behavior, and selected platform’s database backup/restore semantics. Current docs are evidence for planning; platform capabilities, plan entitlements, and prices can change.

## Project Constraints (from AGENTS.md)

- Keep Spring Boot in `backend/` and React/Deno in `frontend/`.
- Keep API changes reflected in `contracts/` and document compatibility implications.
- Do not implement endpoints until the architecture, API conventions, OpenAPI contract, and security model have been reviewed.
- Keep the initial product a focused portfolio; later publishing possibilities are not v1 commitments.
- Record durable decisions in `.planning/decisions/`.
- Inspect Git status, work on a task-appropriate branch, review the diff, and use small reviewable commits for major milestones; never discard another contributor’s work.
- Update `.planning/STATE.md` when the phase or next step changes.
- Keep credentials and machine-specific settings out of Git and committed agent/MCP configuration.
- Explain assumptions when personal content or behavior has not been specified.

## Architecture Patterns

### System Architecture Diagram

```text
Reviewed source + contract
    -> PR validation (tests, migration/security/contract checks, scans)
    -> build one OCI image from reviewed commit + SBOM/provenance where supported
    -> registry by immutable digest
    -> [Phase 3 local acceptance passed?] -- no --> stop at checkpoint
                                  `-- yes --> owner compares hosts and selects target
                                                -> configure secrets, network, TLS, DB, backups
                                                -> deploy exact image to staging
                                                -> smoke/security/data checks + restore/rollback evidence
                                                -> promote same digest to production
                                                -> monitor / rollback to prior digest if gate fails

Visitor/owner browser -> HTTPS edge -> React frontend -> exact-origin API
                                            -> Spring Security session/CSRF -> Spring service -> PostgreSQL
PostgreSQL backup/PITR -> isolated restore target -> verify content/migration -> documented recovery
```

### Recommended Project Structure

Keep Phase 6 artifacts in existing shared operational docs and planning records; add provider-specific workflow/config only after the gate:

```text
.planning/phases/06-quality-launch/
├── 06-RESEARCH.md
├── 06-01-PLAN.md                 # quality and release gate
└── 06-02-PLAN.md                 # hosting decision, deployment and recovery (after gate)
docs/deployment/backend-delivery.md  # provider-neutral until choice; then chosen flow
docs/deployment/production-runbook.md # selected deployment/backup/restore/rollback
infra/README.md                     # local infra remains separate from production settings
.github/workflows/ci.yml            # PR/build checks; deployment additions gated
```

### Pattern 1: One immutable artifact through promotion

**What:** Build the application image once from the reviewed commit, identify it by immutable digest and commit metadata, validate it in a non-production environment, and promote the same image to production. Never rebuild a second “production” image after staging validation. Attach SBOM/provenance if the selected builder and registry support it. Docker documents SBOM/provenance as metadata describing image contents and its build origin; verify the actual registry/builder retains it. [CITED: https://docs.docker.com/build/metadata/attestations/]

**When to use:** Every release after the provider decision. CI can run earlier without deployment credentials or a production host.

### Pattern 2: Gated deployment identity

**What:** A deployment job references a protected GitHub Environment with allowed branches/tags and required approval if the repository/account plan provides it. Grant only permissions needed for image access/deployment. Prefer GitHub OIDC to exchange a short-lived workflow token for narrowly scoped provider credentials. GitHub requires `id-token: write` to request an OIDC JWT; that permission alone does not grant write access to cloud resources. [CITED: https://docs.github.com/en/actions/reference/security/oidc] [CITED: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers]

**When to use:** Only after platform selection. Validate repository visibility/account plan before relying on a required-reviewer gate because GitHub environment protection availability varies by plan/repository visibility. [CITED: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments]

### Pattern 3: Expand/contract database rollout

**What:** Deploy schema changes that remain compatible with the previous and new app version: additive schema first, deploy app that can operate with both forms, backfill if needed, then remove obsolete schema only in a later release after old code is no longer running. For this small app, if a migration is not safely reversible, prefer a documented forward fix or recovery plan over an untested destructive reverse migration. [ASSUMED: recommended rollout pattern; validate against actual Phase 3 schema and chosen provider before use.]

**When to use:** Any production database migration, especially a release expected to be rolled back at the application layer.

### Pattern 4: Restore-tested recovery

**What:** Pick recovery objectives with the owner, enable encrypted provider-managed backups and/or logical exports, and restore into an isolated target on a schedule. Verify row/content counts, owner login/bootstrap access, migration history, public reads, and draft privacy after restore. PostgreSQL `pg_dump` archives are portable logical backups, while WAL archiving with base backups provides point-in-time recovery; the two methods have different capabilities. [CITED: https://www.postgresql.org/docs/current/app-pgdump.html] [CITED: https://www.postgresql.org/docs/current/continuous-archiving.html]

**When to use:** Before production data is accepted and periodically thereafter; record evidence and restore duration.

### Anti-Patterns to Avoid

- **Choosing the host before Phase 3 local acceptance:** breaks the user's explicit decision order and makes deployment assumptions precede verified runtime behavior.
- **Treating `pg_dump` as PITR:** PostgreSQL documents logical dumps as distinct from file-system base backups plus archived WAL needed for point-in-time recovery. Select the recovery strategy the target actually provides. [CITED: https://www.postgresql.org/docs/current/continuous-archiving.html]
- **Rollback means redeploy old image only:** that may fail if the new migration removed/renamed data the old app expects. Use compatible migration sequencing, tested restore, or a documented forward fix.
- **Leaking credentials in image build inputs:** Docker warns that build args/environment variables persist in image metadata/layers; use secret mounts for build-time secrets and runtime secret injection for application secrets. [CITED: https://docs.docker.com/build/building/secrets/]
- **Using CORS as API authorization or allowing wildcard credentialed origins:** CORS does not authorize non-browser requests; preserve server-side authorization and exact frontend origins from the security model. [CITED: https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html]
- **Publishing Actuator internals:** expose only the minimum health endpoints; Spring Boot documents endpoint exposure/configuration and availability groups. [CITED: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html]
- **Promoting mutable `latest` or rebuilding between staging and production:** the deployment evidence would no longer identify the artifact that was accepted. Keep digest/commit traceability. [CITED: https://docs.docker.com/build/metadata/attestations/]
- **Long-lived broad cloud keys in repository-wide secrets:** prefer OIDC with narrowly scoped claims; otherwise use a minimal protected environment secret with owner, rotation date, and revocation procedure. [CITED: https://docs.github.com/en/actions/reference/security/oidc]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Cloud credential exchange from GitHub | Custom static-key issuance service | GitHub OIDC federation and provider-supported exchange, if available | OIDC issues a token for short-lived credentials and can be constrained by provider trust claims. [CITED: https://docs.github.com/en/actions/reference/security/oidc] |
| Image build provenance and component inventory | Hand-maintained claims about what the image contains | BuildKit/GitHub-supported SBOM and provenance attestations where supported | Standardized metadata describes image contents/build origin and can be inspected by policy tooling. [CITED: https://docs.docker.com/build/metadata/attestations/] |
| Database backup primitives | Copy a live PostgreSQL data directory or assume a volume snapshot is consistent | Provider-supported backup/PITR or documented PostgreSQL `pg_dump`/base backup and WAL procedures | PostgreSQL documents distinct backup modes and recovery prerequisites; a live directory copy is not an adequate generic procedure. [CITED: https://www.postgresql.org/docs/current/backup.html] |
| Password/session/CSRF/security header behavior | Custom filters, tokens, or cookie lifecycle | Spring Security-supported behavior already selected for the app | Avoid custom auth machinery; validate the already selected framework controls during release verification. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html] |
| Availability decisions | A custom “is everything alive” endpoint coupled to every dependency | Spring Boot availability/liveness/readiness semantics plus platform health integration | Spring Boot cautions liveness should not depend on external checks; readiness is the traffic acceptance signal. [CITED: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html] |

**Key insight:** Launch readiness is not a green deployment alone. It is a traceable artifact, a verified security boundary, a known data recovery procedure, an observable service, and an owner-approved operational risk level.

## Common Pitfalls

### Pitfall 1: Provider-specific work begins before the acceptance checkpoint
**What goes wrong:** Secrets, networking, CORS, session cookies, or DB assumptions are encoded for a platform while the local service is not yet proven. **How to avoid:** Gate all provider-specific plans and code on recorded Phase 3 local acceptance results. **Warning signs:** deployment YAML references a provider before there is a successful clean local bring-up, auth/CSRF flow, and backup/export procedure.

### Pitfall 2: Health path and reverse proxy disagree
**What goes wrong:** The platform reports the service unhealthy or forwards traffic before Spring is ready. **How to avoid:** Test the actual selected ingress path and readiness semantics; verify trusted forwarding headers and graceful termination against the provider’s current docs. Keep liveness independent of PostgreSQL. Spring Boot says liveness generally should not rely on external checks to avoid restart cascades. [CITED: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html]

### Pitfall 3: Browser session works locally but fails after production origins are separated
**What goes wrong:** The owner gets a loop of 401/403 due to cookie `Secure`/`SameSite`, credentialed CORS, CSRF token refresh, or proxy scheme mismatch. **How to avoid:** Verify actual frontend/API origins, TLS, forwarded scheme, cookie attributes, preflight behavior, and login → fresh CSRF token → write → logout from a real browser against the selected staging topology. Do not weaken CSRF or broaden CORS to “fix” deployment.

### Pitfall 4: Backup job is green but restore fails
**What goes wrong:** Encryption keys, database roles, extension/version compatibility, WAL, or application migration history were omitted. **How to avoid:** Restore to an isolated database/runtime and run schema, content, login, public visibility, and API smoke checks. Record restore date, duration, and outcome. PostgreSQL's PITR needs a base backup and the required WAL archive sequence; a logical dump is not a PITR archive. [CITED: https://www.postgresql.org/docs/current/continuous-archiving.html]

### Pitfall 5: Application rollback conflicts with a database migration
**What goes wrong:** Old code no longer works against a newly changed schema. **How to avoid:** Treat schema compatibility as a release gate; use additive/expand-contract changes and only remove old fields after prior versions are no longer in service. For irreversible operations, take a tested backup and plan forward repair/recovery explicitly.

### Pitfall 6: GitHub deployment approval is assumed to be available
**What goes wrong:** A private repository or plan tier does not provide a required reviewer/environment protection rule expected by the workflow. **How to avoid:** Confirm repository visibility and current account plan at hosting selection; use a documented owner-run promotion step if the desired gate is unavailable. GitHub documents plan and visibility caveats for environment protections. [CITED: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments]

### Pitfall 7: OIDC trust is broader than intended
**What goes wrong:** Any branch or workflow in the repo can request production credentials. **How to avoid:** Restrict provider trust to repository identity and the production Environment or protected branch/tag claims; keep `id-token: write` only in the deploy job and add no other write scopes unless necessary. [CITED: https://docs.github.com/en/actions/reference/security/oidc]

### Pitfall 8: Logs expose content or identity data
**What goes wrong:** owner email, session identifiers, auth data, draft content, or contact values leak into hosted logs. **How to avoid:** Review structured logs and traces with representative login/content flows; log request IDs and safe event metadata, never secrets/session IDs/passwords or full CMS bodies by default. Keep access to logs restricted and define retention at the provider checkpoint.

### Pitfall 9: “No alerts” is mistaken for observability
**What goes wrong:** A process can fail, disk/backups can run out, or certificates expire without an owner noticing. **How to avoid:** Before launch, select at least service availability/health monitoring, database backup failure visibility, error-rate/log review, and a human response path. Set thresholds and notification channel only after the owner’s availability expectations and privacy preference are known.

### Pitfall 10: Build secret appears in image provenance or layer
**What goes wrong:** Credential passed as Docker `ARG`/`ENV` becomes inspectable from the image. **How to avoid:** Do not pass secrets as build args/environment; use BuildKit secret mounts only for build-time access and runtime secret injection after deployment. [CITED: https://docs.docker.com/build/building/secrets/]

## Code Examples

Examples are guidance for plan tasks; exact workflow syntax and provider steps must be checked at implementation time.

### Minimal GitHub permissions split

```yaml
permissions:
  contents: read

jobs:
  validate:
    permissions:
      contents: read
    # no production secrets or OIDC permission in PR validation
  deploy:
    environment: production
    permissions:
      contents: read
      id-token: write # only if the selected platform uses GitHub OIDC
```

GitHub documents `id-token: write` as permission to request an OIDC token; the cloud provider trust policy still decides which token can receive credentials. [CITED: https://docs.github.com/en/actions/reference/security/oidc]

### Logical PostgreSQL export and restore shape

```powershell
# Example only: load credentials from an approved local secret mechanism, not command text.
pg_dump --format=custom --file=portfolio.dump --dbname="$env:PORTFOLIO_DATABASE_URL"
pg_restore --clean --if-exists --dbname="$env:RESTORE_DATABASE_URL" portfolio.dump
```

The custom archive format is supported by `pg_dump` and restored by `pg_restore`; select target options deliberately and never run destructive restore commands against production as an unreviewed smoke test. [CITED: https://www.postgresql.org/docs/current/app-pgdump.html]

## State of the Art

| Old approach | Current guidance | Planning impact |
|---|---|---|
| Use a broad, long-lived cloud key for every GitHub workflow | Prefer OIDC short-lived credential exchange and restrictive trust claims when provider support exists | Keep deploy identity isolated in its job/environment; verify provider-specific claims and role scope. [CITED: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers] |
| Treat image tag as sufficient identity | Track immutable image digest and attach build provenance/SBOM where supported | Staging and production must use the same exact artifact. [CITED: https://docs.docker.com/build/metadata/attestations/] |
| Treat a database export as point-in-time recovery | Select between portable logical dump and base backup + WAL archive/PITR based on agreed RPO/RTO | Do not promise a recovery point that the selected backup mode cannot provide. [CITED: https://www.postgresql.org/docs/current/continuous-archiving.html] |
| Make the health endpoint expose operational internals | Expose the smallest health contract required by platform probes; keep diagnostic details private | Recheck Spring Boot endpoint exposure and selected hosting probe behavior. [CITED: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html] |

**Deprecated/outdated:** No provider-specific platform or legacy security mechanism is selected here. Recheck the precise Java, Spring Boot, GitHub Actions, Docker builder, PostgreSQL, and provider versions when Phase 6 plans execute.

### Frontend SSR container requirement

The production site includes a long-running Deno SSR process because public article/page routes require direct dynamic URLs and metadata in initial HTML. Phase 6 must therefore build and verify a separate frontend image in addition to the Spring API image. The official Deno Docker guide documents Deno-published base images and container deployment patterns; the official Docker guide describes multi-stage builds for keeping build tooling out of the final runtime image. At the hosting checkpoint, verify the candidate supports a long-running Deno process, configured port/health checks, runtime public API origin, dynamic SSR routes, and paired immutable-image promotion. This planning addition does not select a host or image tag. [CITED: https://docs.deno.com/runtime/reference/docker/; https://docs.docker.com/build/building/multi-stage/]

## Assumptions Log

| # | Claim | Section | Risk if wrong |
|---|---|---|---|
| A1 | A managed container platform plus managed PostgreSQL will likely reduce operations burden for a single-owner portfolio compared with a VPS. | Alternatives | Actual price, limits, locality, and experience could make a VPS preferable; owner must compare total cost and support obligations after gate. |
| A2 | The selected service can expose a probe path or an equivalent health check without exposing other Actuator endpoints. | Architecture Patterns | Hosting path may need platform-specific adaptation; confirm exact probes/ports and network visibility. |
| A3 | BuildKit/registry attestation support will be available or practical in the eventual CI builder. | Standard Stack | If unsupported, record an explicit manual alternative and artifact provenance evidence rather than silently dropping traceability. |
| A4 | The application data remains low volume and single-owner for first release. | Summary | If multi-user or high availability becomes necessary, revisit identity, role lifecycle, platform tier, and recovery strategy. |

## Decision Checkpoint After Phase 3 Local Acceptance

These are resolved planning actions, not blockers for creating the Phase 6 plan. At the checkpoint, collect evidence and ask the owner to choose only the still-open production decisions:

1. Confirm Phase 3 local acceptance: clean Compose start, migration, owner bootstrap/login/logout, CSRF-protected writes, public-vs-draft privacy, contract checks, restart persistence, CI, and documented backup/export/reset.
2. Compare at least (a) managed container + managed PostgreSQL and (b) a Docker VPS. Capture monthly baseline and variable costs, required maintenance, TLS/domain, database upgrade policy, backup retention/restore, regions/data location, private networking, secrets, logging/alerts, deployment/rollback, plan limits, and exit/export path.
3. Ask owner to set first-release RPO/RTO, backup retention, downtime tolerance, and whether staging/protected manual approval is required. Do not invent those values or expose internal drafts/data to a third-party preview system without approval.
4. Record selected vendor, region, database topology, secrets strategy, runtime identity, domain/origins, retention and recovery targets, and reason in a durable `.planning/decisions/` ADR. If the owner defers the choice, stop provider-specific work and keep local/CI quality tasks moving.
5. Only then create provider-specific infrastructure and deployment tasks.

**Recommendation at checkpoint:** choose the smallest managed container + managed PostgreSQL arrangement that satisfies owner-approved backup, privacy, TLS, recovery and cost requirements. Choose a VPS only if its savings justify taking on patching, database and backup operations. Do not choose Kubernetes for this v1 without a demonstrated operational need.

## Environment Availability

| Dependency | Required by | Available in research environment | Version/observation | Fallback |
|---|---|---|---|---|
| Git | Source history and release evidence | Yes | `git version 2.56.1.windows.1` | None |
| Docker CLI / Compose | Local acceptance and image workflow | Yes | Docker 29.9.3; Compose 5.7.1 | Use documented local equivalent only if CI runner can provide Docker; validate before relying on it. |
| Java | Phase 3 backend build and later launch checks | No observation | `java --version` did not return in the bounded shell probe; do not infer absent/present. | Use Maven Wrapper with configured CI JDK; verify machine/runner at execution. |
| Maven Wrapper | Reproducible backend build | Not established | Prior Phase 3 plan is expected to create it; verify repository state before Phase 6 plan. | Install/repair wrapper as a Phase 3 prerequisite, not a Phase 6 workaround. |
| GitHub repository/account | CI, registry, environment, OIDC | Not inspected | No GitHub remote/account-plan capability verified in this research. | Plan CI locally; configure deployment only after owner confirms repository, visibility and account plan. |
| Hosting provider / registry | Production deployment | Intentionally not selected | Decision is gated on Phase 3 local acceptance. | Stop after quality evidence and ask at the planned decision checkpoint. |

**Missing dependencies with no fallback:** None for research/planning. Production host and GitHub account capability are intentionally unverified decision inputs, not current execution blockers.

## Validation Architecture

### Test Framework

| Property | Value |
|---|---|
| Framework | Reuse selected Phase 3 JUnit/Spring Boot tests and React/Deno frontend tests; exact versions must be read from implementation when this phase runs. |
| Quick run command | Phase 6 plan must reference the actual `backend/mvnw` and Deno tasks present after Phases 3–5; do not guess command names now. |
| Full suite command | Backend full Maven verification, contract validation, frontend Deno checks, and integrated browser smoke checks as recorded by those implementation phases. |
| Phase gate | Security/contract/integration checks green; restore drill and release rollback evidence captured; quality gates meet agreed criteria. |

### Quality evidence map

| Area | Evidence to capture | Automation/manual method | File exists? |
|---|---|---|---|
| API contract | OpenAPI validates; frontend is compatible; public/private response fields match contract | CI validator and tests | Contract exists as draft; validator must be checked at execution. |
| Session and CSRF | Anonymous denial, OWNER access, cookie flags, session rotation/logout, token refresh, exact CORS origin | Backend security integration tests plus browser staging flow | Planned by Phase 3, not verified executed. |
| Database | Clean migration, prior schema migration, compatibility review, backup and isolated restore | PostgreSQL integration tests plus manual/provider restore drill | Planned in Phase 3; future DB/host configuration unknown. |
| Container/release | Separate non-root Spring API and Deno SSR frontend images; no secrets in either image; scan, immutable digest, and provenance for each | CI build/scan and image inspect | Planned; verify actual workflows/builders and Deno SSR image at Phase 6. |
| Web experience | Mobile/desktop, keyboard/screen-reader basics, metadata, crawlable routes, error/empty states | Automated checks plus manual browser/device review | Planned in Phase 4/5; tests not yet present at research time. |
| Operations | Health/readiness, logs without secrets, alert delivery, backup failure signal, rollback procedure | Staging smoke and alert/restore rehearsal | Provider-specific. |
| Launch content/privacy | Public content reviewed; no drafts/private data; contact values are intentional and public | Owner checklist and route/browser review | Personal content not yet supplied. |

### Wave 0 gaps

- The exact backend/frontend test task names and tool versions cannot be fixed until implementation files exist; Phase 6 planner should use the commands written by Phases 3–5, not invent parallel commands.
- Hosting, repository visibility/plan, account permissions, domain, notification channel, backup retention, RPO/RTO, and content readiness remain owner-specific decision inputs.
- Add a restore-and-rollback rehearsal record template before the production release task.

## Security Domain

### Applicable ASVS categories

ASVS 5.0.0 was the stable version shown by OWASP on this research date; use versioned identifiers and check the latest stable release again at execution. The project config sets ASVS Level 1 for automated security enforcement. [CITED: https://asvs.owasp.org/]

| ASVS category | Applies | Phase 6 verification |
|---|---|---|
| V1 Architecture, Design and Threat Modeling | Yes | Reconcile deployed topology and trust boundaries with the Phase 2 threat model; document exceptions. |
| V2 Authentication | Yes | Owner bootstrap, adaptive password storage, generic failure, login throttling, no registration. |
| V3 Session Management | Yes | TLS-only session cookie, `Secure`, `HttpOnly`, `SameSite` appropriate to origins, rotation, expiry and logout invalidation. |
| V4 Access Control | Yes | Public routes show published-only data; admin routes and drafts require OWNER; unlisted paths denied. |
| V5 Validation, Sanitization and Encoding | Yes | DTO/body/query bounds, safe Markdown/link policy and frontend rendering; no stored-XSS regression. |
| V6 Stored Cryptography | Yes | Password hashes and encryption-at-rest responsibility documented; no reversible passwords. |
| V7 Error Handling and Logging | Yes | No secrets, session IDs, credentials, full content or private draft payloads in logs; safe public errors. |
| V8 Data Protection | Yes | Minimize data, protect backups, define access/retention, verify restore and deletion implications. |
| V9 Communication | Yes | HTTPS, TLS termination, trusted proxy header handling, exact credentialed CORS origin. |
| V10 Malicious Code | Yes | Dependency/image checks and reviewed actions; no untrusted PR deployment credentials. |
| V11 Business Logic | Yes | Valid publishing transitions, owner-only operations and conflict behavior. |
| V13 API and Web Service | Yes | OpenAPI compatibility, rate/body/query bounds, Problem Details, auth matrix, safe caching. |
| V14 Configuration | Yes | No default secrets, private database networking, minimal actuator exposure and production profile validation. |

### Known launch threat patterns

| Pattern | STRIDE | Standard mitigation |
|---|---|---|
| Stolen owner session through HTTP/misconfigured cookie/proxy | Spoofing / Information disclosure | Enforce HTTPS, correct forwarded scheme trust, secure cookie flags and short/defined session lifetime; test actual browser topology. |
| Forged cross-site CMS write | Tampering | Retain Spring CSRF for all state changes; exact origin CORS is additional browser policy, not a replacement. |
| Draft/profile/private data leaks through caching or logs | Information disclosure | No shared caching for auth/admin/drafts; review response/cache headers and hosted logs. |
| Production DB exposed directly or broad runtime role | Information disclosure / Tampering | Private network access; separate limited app credential from migration/admin access when supported; no public DB port. |
| Destructive/failed schema deploy | Denial of service / Tampering | Backward-compatible migration sequence, immutable app rollback identity, tested backup/restore and forward-fix decision. |
| Compromised action or exposed deploy credential | Elevation of privilege | Full SHA pins, least permissions, protected environment, narrow OIDC trust or narrowly scoped rotated secret. |
| Backup silently incomplete/unrestorable | Denial of service | Monitor backup result/age; retain required keys/WAL as appropriate; rehearse isolated restore and record duration. |

## Assumptions Log

The four assumptions above are the complete `[ASSUMED]` claim list. No production provider capability, pricing, account-plan entitlement, or backup retention is presented as verified.

## Open Questions (RESOLVED)

No research question blocks planning. The owner-specific values below are deliberately not guessed; each is resolved for planning by a named gate and must be supplied before the affected production work proceeds.

1. **Provider and region (RESOLVED FOR PLANNING):** `06-02-PLAN.md` Task 1 builds a dated comparison of a managed container/managed PostgreSQL model and a Docker VPS from current official service/pricing documentation. Task 2 is a blocking owner decision after Phase 3 local acceptance and Phase 6 quality evidence. The owner may choose either model or defer; no vendor or region is selected by research.
2. **Recovery objectives (RESOLVED FOR PLANNING):** `06-02-PLAN.md` Task 2 requires the owner to supply RPO, RTO, retention, and downtime tolerance before production configuration. `06-03-PLAN.md` (conditional post-choice deployment and release sequence) cannot pass its recovery gate without these values; until then, record measured restore results without claiming service-level targets.
3. **GitHub protection capability (RESOLVED FOR PLANNING):** `06-02-PLAN.md` Task 1 verifies repository visibility, account-plan limits, and protected-environment capabilities from current GitHub documentation. The post-choice plan uses required reviewers only where supported; otherwise it records the approved operator control and retains least-privilege workflow permissions.
4. **Operational notification (RESOLVED FOR PLANNING):** `06-02-PLAN.md` Task 2 records the accountable notification owner and references any private channel through an external secret/configuration system. Never store an address, channel URL, token, or other private channel identifier in the repository ADR/runbooks. `06-03-PLAN.md` requires an alert-delivery rehearsal before public launch.
5. **Launch content/privacy (RESOLVED FOR PLANNING):** `06-03-PLAN.md` requires a human release review of public profile/contact values, images, article/page routes, and draft privacy before public exposure. If approval is not given, the deployment remains in staging and the release gate stays closed.

## Sources

### Primary (HIGH confidence)
- [Spring Boot Actuator endpoints and health probes](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html) — endpoint exposure, liveness/readiness, health groups.
- [Spring Security servlet architecture](https://docs.spring.io/spring-security/reference/servlet/architecture.html) — framework filter-chain model already selected by project.
- [Spring Security CORS integration](https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html) — CORS integration considerations.
- [PostgreSQL `pg_dump`](https://www.postgresql.org/docs/current/app-pgdump.html) — logical archive formats and restore tooling.
- [PostgreSQL continuous archiving and PITR](https://www.postgresql.org/docs/current/continuous-archiving.html) — base backup/WAL recovery and distinction from logical dumps.
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use) — permissions, action pinning and workflow hardening.
- [GitHub Actions OIDC reference](https://docs.github.com/en/actions/reference/security/oidc) — token permission and trust claims.
- [GitHub deployment environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) — environment protection, secrets, and account-plan caveats.
- [Docker Build secrets](https://docs.docker.com/build/building/secrets/) — secret mounts and why build args/env vars are unsuitable for secrets.
- [Docker Build attestations](https://docs.docker.com/build/metadata/attestations/) — SBOM and provenance behavior.
- [Docker build best practices](https://docs.docker.com/build/building/best-practices/) — multi-stage and minimal runtime guidance.
- [Deno and Docker](https://docs.deno.com/runtime/reference/docker/) — official Deno base images and container guidance for Deno SSR runtime deployment.
- [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/) — separate build and runtime stages.
- [OWASP ASVS](https://asvs.owasp.org/) — versioned application security verification standard.

### Project sources read
- `AGENTS.md`, `.planning/PROJECT.md`, `.planning/STATE.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`
- `.planning/phases/02-backend-platform/CONTEXT.md`, `.planning/phases/02-backend-platform/SECURITY.md`
- `.planning/phases/03-backend-service/CONTEXT.md`, `.planning/phases/03-backend-service/03-RESEARCH.md`, `03-01-PLAN.md`, `03-02-PLAN.md`, `03-03-PLAN.md`
- `docs/architecture/backend.md`, `docs/development-setup.md`, `docs/deployment/backend-delivery.md`, `infra/README.md`

## Metadata

**Confidence breakdown:**
- Framework/security behaviors: HIGH — checked against official current framework documentation.
- PostgreSQL recovery behavior: HIGH — checked against official PostgreSQL documentation.
- GitHub/Docker workflow features: HIGH — checked against current official documentation, though plan availability and builder details must be rechecked at execution.
- Hosting recommendation: MEDIUM — provider-neutral judgment; owner goals and vendor capabilities are not yet known.

**Research date:** 2026-11-25  
**Valid until:** Recheck fast-moving GitHub, Docker, Java/Spring, PostgreSQL, provider pricing and plan capabilities when the Phase 6 execution plan is created; stable recovery principles can be reviewed at that time.
