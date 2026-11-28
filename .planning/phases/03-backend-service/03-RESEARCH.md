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
- Phase 3 establishes backend local acceptance; Phase 6 may choose a hosting provider only after whole-application quality and recovery evidence passes. Hosting-specific deployment work is deferred until then.
- Google sign-in/OIDC and JWT are deferred until local validation succeeds and a multi-user use case exists.
- Read and review the backend architecture, API conventions, OpenAPI contract, and security model before implementing endpoints; keep API changes reflected in `contracts/`.

### Agent discretion
- Choose a supported Spring Boot/JDK/PostgreSQL combination at implementation time after checking current official compatibility matrices.
- Choose and configure a standard database migration tool, container build approach, test strategy, and GitHub Actions checks consistent with the decisions above.

### Deferred Ideas (OUT OF SCOPE)
- Hosting provider and production deployment target, pending local validation.
- Google sign-in/OIDC, JWT, public registration, and multi-user administration.
- Public contact-submission workflow unless separately decided and specified.
</user_constraints>

## Summary

Build the foundation as a Spring Boot servlet application backed by PostgreSQL. Use Spring Security's standard filter-chain and session mechanisms for the owner CMS; retain CSRF protection for cookie-authenticated state-changing requests and make the API's login/session/logout behavior explicit in the existing OpenAPI contract. Keep public content queries publication-aware at the service/repository boundary, so drafts cannot leak through a new route. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html] [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html]

Run the service and database locally with Docker Compose, health-gated startup, persistent database storage, and a repeatable migration path. Add GitHub Actions pull-request checks with minimal permissions and no deployment secrets; postpone a hosting decision until the container, migration, auth, and smoke-check path succeeds locally. [CITED: https://docs.docker.com/compose/how-tos/startup-order/] [CITED: https://docs.github.com/en/actions/reference/security/secure-use]

**Primary recommendation:** Implement the API foundation and security/session vertical slice first, then connect PostgreSQL migrations and Compose, and only then establish CI. Keep production deployment configuration out of scope until local validation passes.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Public portfolio reads and published-only filtering | API / Backend | Database / Storage | Backend owns API behavior and must consistently hide drafts. |
| Owner login, session, authorization, and CSRF | API / Backend | Browser / Client | Spring Security owns authentication and request enforcement; browser supplies session cookie and CSRF token. |
| CMS persistence and schema evolution | Database / Storage | API / Backend | PostgreSQL owns durable data; backend owns transaction and migration lifecycle. |
| Local runtime and dependency readiness | API / Backend | Database / Storage | Compose coordinates service startup and the database health check. |
| CI validation | GitHub Actions | API / Backend | Workflow validates source, migrations, image build, and smoke path without selecting a host. |

## Standard Stack

### Core

| Component | Version guidance | Purpose | Why standard |
|---|---|---|---|
| Java + Spring Boot servlet stack | Select supported Spring Boot line and its required JDK at execution; current docs checked 2026-11-24 list Boot 4.2.0 with Java 17+ and Maven 3.6.3+ (or supported Gradle lines). Recheck before pinning. | REST API, configuration, health, packaging | Official Spring Boot framework and packaging path. [CITED: https://docs.spring.io/spring-boot/system-requirements.html] |
| Spring Security | Use the version managed by the selected Boot BOM; verify compatibility at execution. | Session auth, CSRF, authorization, password encoding | Framework-native servlet security chain and session integration. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html] |
| PostgreSQL | Choose a currently supported major at execution. As of 2026-11-24 the official policy lists 19, 18, 17, 16, and 15 supported; use current minor releases. | Persistent CMS data | Project decision; upstream supports each major for five years and recommends its current minor. [CITED: https://www.postgresql.org/support/versioning/] |
| Maven Wrapper | Pin wrapper and Maven distribution compatible with selected Spring Boot version. | Repeatable local and CI builds | Avoids relying on a globally installed Maven; Maven was not found in the current environment audit. |

### Supporting

| Component | Version guidance | Purpose | When to use |
|---|---|---|---|
| Spring Data JPA / Hibernate via Boot dependency management | Let selected Boot BOM manage versions. | Relational persistence | Use for ordinary CMS entities and repository queries; avoid leaking entities as API responses. |
| Flyway or another single migration tool | Verify selected version, PostgreSQL support, and Boot integration before pinning. | Versioned schema changes | Use one migration mechanism; do not mix ad-hoc schema creation with migration scripts. |
| PostgreSQL JDBC driver | Boot-managed version; verify supported PostgreSQL major. | Java DB connectivity | Include only in backend runtime. |
| Docker Compose | Current Compose v2 plugin supported by installed Docker CLI; verify daemon and Compose version before execution. | Local orchestration | Run app + PostgreSQL with health gate and named local volume. |
| GitHub Actions | Hosted runner image and action SHAs should be reviewed/pinned when writing workflows. | PR checks | Build/test, migration integration checks, image build; deployment is deferred. |

### Alternatives Considered

| Instead of | Could use | Tradeoff |
|---|---|---|
| Session cookie in v1 | JWT/OIDC | Explicitly deferred; token lifecycle and provider integration add complexity without a current multi-user requirement. |
| PostgreSQL | File-based Markdown as primary CMS storage | Conflicts with the accepted relational CMS decision and concurrent owner editing needs. |
| Hosting configuration now | Add provider-specific deployment | Defers choice until backend local acceptance and whole-application quality/recovery evidence pass, preserving portability while the app is still being proven. |

**Version verification:** Do not copy a version from this research into build files blindly. At execution, verify the selected Spring Boot release's Java/build-tool matrix, its managed Spring Security and JDBC versions, PostgreSQL supported-major/current-minor status, migration tool support, and official container base compatibility. Record exact versions and the date in the implementation plan/build files.

## Package Legitimacy Audit

The application dependencies are JVM dependencies resolved through the official Spring Boot dependency-management BOM. OpenAPI linting uses the official Redocly CLI container, so this phase adds no npm/PyPI/crates package and does not invoke a package manager for validation.

| Tool | Distribution | Legitimacy status | Evidence / guard |
|---|---|---|---|
| Redocly CLI `redocly/cli:2.82.0` | Docker Hub official image | **VERIFIED** | Redocly's official install guide documents its Docker image and `lint` invocation; Docker Hub identifies `redocly` as publisher. Plan pins stable version 2.82.0, never `latest`. [CITED: https://redocly.com/docs/cli/installation] [CITED: https://hub.docker.com/r/redocly/cli/tags] |

Use Redocly's `lint` command with the checked-in `.redocly.yaml` rules. PowerShell and Bash scripts mount repository root at `/spec` and lint `/spec/contracts/openapi.yaml`; see `03-VALIDATION.md` for commands. [CITED: https://redocly.com/docs/cli/commands/lint]

## Architecture Patterns

### System Architecture Diagram

```text
Browser / React app
  ├─ anonymous GET /api/v1/... ──> Spring MVC controllers ──> public services ──> published-only PostgreSQL queries
  └─ owner login / CSRF / CMS writes + session cookie ──> Spring Security filter chain ──> admin controllers/services ──> PostgreSQL

Docker Compose ──> PostgreSQL health check ──> Spring Boot service
GitHub Actions PR workflow ──> Maven Wrapper build/tests ──> container build and local smoke validation
```

### Recommended Project Structure

Use the project-approved locations `infra/compose.yaml` for local Docker Compose configuration and `.github/workflows/ci.yml` for repository CI; do not place Compose under `backend/` or create a separate `backend-ci.yml` workflow.

```text
backend/
├── mvnw, mvnw.cmd, .mvn/                 # pinned Maven Wrapper
├── Dockerfile                            # multi-stage image, non-root runtime
└── src/
    ├── main/java/.../config/             # SecurityFilterChain, CORS, properties
    ├── main/java/.../api/                 # versioned controllers and request/response DTOs
    ├── main/java/.../content/              # domain services, entities, repositories
    ├── main/java/.../auth/                 # owner bootstrap and auth/session support
    ├── main/resources/db/migration/        # ordered schema migrations
    └── test/                               # unit, security, repository, and integration tests
infra/compose.yaml                          # local app + PostgreSQL only
.github/workflows/ci.yml
```

Treat these as suggested package responsibilities; retain the project's existing layout if code already establishes a consistent pattern.

### Pattern 1: Framework-owned servlet security chain

**What:** Define a `SecurityFilterChain` bean that explicitly allows only intended public routes, authenticates CMS routes, configures session behavior, and leaves CSRF enabled for cookie-authenticated writes. Use Spring Security's built-in form-login/authentication pieces with JSON success/failure handlers or explicit controller integration to match the API contract; avoid redirect behavior that is unsuitable for the JSON API. The standard form-login parameter names default to `username` and `password`, so map the API's email field deliberately. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html] [CITED: https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/form.html] [CITED: https://docs.spring.io/spring-security/reference/api/java/org/springframework/security/config/annotation/web/configurers/FormLoginConfigurer.html]

**When to use:** All v1 owner-only CMS/auth routes. Do not introduce a custom JWT/auth filter for this phase.

### Pattern 2: One-time owner initialization

**What:** Provide an explicit bootstrap operation for the first owner, disabled after an owner exists; acquire the credential from a local ignored environment file or an interactive setup path, hash it with Spring Security's `PasswordEncoder`, and never log or seed a reusable default password. Keep no public registration route. [CITED: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html]

**When to use:** First local environment setup and controlled recovery procedure. Document exactly how to rotate/reset credentials without exposing an unauthenticated production bootstrap.

### Pattern 3: Readiness and health-gated local startup

**What:** Compose waits for PostgreSQL's health check before starting the API. Use separate liveness and readiness semantics; liveness should not fail solely because PostgreSQL is temporarily unavailable. Expose only required health information. [CITED: https://docs.docker.com/compose/how-tos/startup-order/] [CITED: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html]

### Anti-Patterns to Avoid

- **Custom authentication filter for the session flow:** use Spring Security's standard chain and configuration points; custom filters create ordering and matcher risks. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html]
- **Disabling CSRF because the API is JSON:** browsers attach cookies automatically; keep CSRF protection for cookie-authenticated state changes and document token retrieval/refresh. [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html]
- **CORS as authorization:** CORS is a browser policy, not a route access-control mechanism; configure exact origins and enforce auth/authorization server-side. [CITED: https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html]
- **Returning persistence entities directly:** use request/response DTOs and explicit public/admin views to avoid accidental exposure of password hashes, drafts, or internal fields. [ASSUMED]
- **Mutable container tags or committed secrets:** pin image/action references appropriately and keep secrets outside repository, image layers, and logs. [CITED: https://docs.docker.com/build/building/best-practices/] [CITED: https://docs.github.com/en/actions/reference/security/secure-use]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Authentication filter chain and session fixation handling | Custom servlet auth filter / session system | Spring Security servlet configuration | Framework manages filter ordering, authentication context, and session protections. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html] |
| Password hashing | Plain SHA hashes or bespoke password hashing | Spring Security `PasswordEncoder` using a supported adaptive encoder; tune cost on target hardware | Adaptive functions are intentionally expensive and require a tuned work factor. [CITED: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html] |
| CSRF token generation/checking | Handwritten cookie/header comparison | Spring Security CSRF support with documented frontend token flow | Correct lifecycle and framework integration are security-sensitive. [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html] |
| Schema lifecycle | Runtime `ddl-auto=update` as the durable migration plan | Ordered versioned SQL migrations | Reviewable, repeatable schema evolution is needed for local reset and future deployment. Migration-tool choice/version still requires confirmation. [ASSUMED] |
| Container build | Single-stage image containing compiler/build cache | Multi-stage Docker build with minimal runtime and non-root user | Keeps build tooling out of runtime image. [CITED: https://docs.docker.com/build/building/multi-stage/] |
| Workflow security | Broad `write-all`, unpinned third-party action refs, secrets in PR builds | Least-privilege permissions, trusted action pins, no secrets for untrusted PRs | Reduces workflow token and supply-chain exposure. [CITED: https://docs.github.com/en/actions/reference/security/secure-use] |

**Key insight:** The difficult part is the boundary between browser cookies, CSRF lifecycle, public-vs-owner authorization, and published-vs-draft data. Keep each rule explicit in Spring Security and service/query code, and verify it through contract-driven security tests.

## Common Pitfalls

### Pitfall 1: CSRF token lifecycle is underspecified for the React client
**What goes wrong:** Login or logout succeeds, then the next write gets rejected because the previous token was cleared or not refreshed. **Why:** Spring Security clears the prior token on authentication/logout; SPA integrations need to fetch a fresh token. **How to avoid:** Include CSRF bootstrap/refresh behavior in the API contract and frontend consumption docs; test login → token refresh → write and logout. **Warning signs:** intermittent 403 after login or first write. [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html]

### Pitfall 2: Login contract conflicts with framework defaults
**What goes wrong:** email JSON body is not accepted, or successful login redirects to an HTML page. **Why:** form login defaults to `username`/`password` parameters and redirect-oriented handlers. **How to avoid:** explicitly configure email parameter and JSON success/failure behavior; align contract, implementation, and frontend tests. [CITED: https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/form.html]

### Pitfall 3: Draft content escapes through public routes
**What goes wrong:** unpublished blog/project/page becomes publicly readable through list, detail, slug, or related-content endpoints. **How to avoid:** centralize public query methods with `published=true` constraints and test every public route for draft omission; admin preview must be a separate authorized path. [ASSUMED]

### Pitfall 4: Compose starts the app before PostgreSQL is ready
**What goes wrong:** startup fails intermittently on a fresh or slow machine. **Why:** dependency ordering alone waits for a container to start, not become ready. **How to avoid:** healthcheck the database and use `depends_on: condition: service_healthy`; add bounded application connection retries if needed. [CITED: https://docs.docker.com/compose/how-tos/startup-order/]

### Pitfall 5: Health endpoint causes restart loops
**What goes wrong:** orchestration restarts a live process during database outage because liveness is coupled to dependency health. **How to avoid:** keep liveness independent of external systems; use readiness for ability to serve and expose only necessary actuator endpoints. [CITED: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html]

### Pitfall 6: Markdown becomes an XSS path
**What goes wrong:** owner-authored Markdown emits unsafe HTML/scripts to public pages. **How to avoid:** define a safe Markdown rendering policy in the frontend/API contract; sanitize rendered HTML with a maintained sanitizer and test malicious markup. This phase should store source content and avoid rendering trusted raw HTML by default. [ASSUMED]

### Pitfall 7: A local bootstrap credential becomes a shipped default
**What goes wrong:** repository, container, or logs expose a reusable owner credential. **How to avoid:** require an explicit local secret input, ignore local env files, fail closed when missing, never put credentials in Docker build args or source-controlled Compose defaults, and ensure bootstrap is unavailable after owner creation. [ASSUMED]

### Pitfall 8: CI workflow executes untrusted code with secrets or broad permissions
**What goes wrong:** fork PR code can read tokens/secrets or alter release assets. **How to avoid:** least privilege per workflow/job, no deploy secrets on pull-request validation, avoid unsafe interpolation of untrusted event fields, pin third-party actions to reviewed commit SHAs. [CITED: https://docs.github.com/en/actions/reference/security/secure-use]

## Code Examples

Examples are structural guidance; exact APIs vary with the selected Spring Boot/Security release and must be checked against its versioned docs.

### Compose health dependency (illustrative)

```yaml
services:
  db:
    image: postgres:<supported-major>-<pinned-minor>
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 5s
      timeout: 3s
      retries: 10
  backend:
    build: ./backend
    depends_on:
      db:
        condition: service_healthy
```

Compose waits for a healthy dependency when `service_healthy` is used; do not treat this illustrative version placeholder as a pin. [CITED: https://docs.docker.com/compose/how-tos/startup-order/]

### Multi-stage runtime image shape (illustrative)

```dockerfile
FROM eclipse-temurin:<verified-jdk>-jre AS runtime
WORKDIR /app
RUN useradd --system --uid 10001 app
COPY --from=build --chown=app:app /workspace/app.jar app.jar
USER app
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

Use a separate build stage and verify the selected base image and non-root commands against its official image documentation. [CITED: https://docs.docker.com/build/building/multi-stage/] [CITED: https://docs.docker.com/build/building/best-practices/]

## State of the Art

| Old approach | Current approach | Impact |
|---|---|---|
| Servlet security configured through legacy adapter subclasses | Bean-based `SecurityFilterChain` configuration | Explicit chain matching and composition; use the API supported by selected Spring Security version. [CITED: https://docs.spring.io/spring-security/reference/servlet/architecture.html] |
| Password hashes with a fixed fast digest | Adaptive password encoder with calibrated work factor | Slower verification reduces offline guessing throughput; benchmark on target hardware. [CITED: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html] |
| Compose dependency order assumed to mean readiness | Health check + `service_healthy` condition | Avoids fresh-start race against PostgreSQL readiness. [CITED: https://docs.docker.com/compose/how-tos/startup-order/] |
| GitHub workflows with broad implicit token access | Explicit least-privilege permissions and reviewed action refs | Reduces CI blast radius. [CITED: https://docs.github.com/en/actions/reference/security/secure-use] |

## Assumptions Log

| # | Claim | Section | Risk if wrong |
|---|---|---|---|
| A1 | A single migration tool such as Flyway is suitable for this backend; exact choice/version must be validated with selected Boot and PostgreSQL versions. | Standard Stack / Don't Hand-Roll | Migration support mismatch may delay build or require a tool decision. |
| A2 | Markdown rendering is performed by the frontend; API stores Markdown source and does not emit rendered HTML. | Pitfalls | Different ownership changes sanitization boundary and API response design. |
| A3 | Public content DTOs and owner editor DTOs can remain distinct while using shared domain entities. | Architecture | Combining shapes may expose private fields or complicate admin preview. |
| A4 | Local development can use environment variables backed by ignored local files for non-production credentials. | Pattern 2 | Bootstrap setup may need a different local secret workflow. |

## Open Questions (RESOLVED)

No questions remain open for planning. The following bounded implementation decisions are resolved; volatile patch versions and actual local origin remain guarded by the verification steps below.

| Decision | Recommendation / named plan task | Rationale and acceptance gate |
|---|---|---|
| Java, Spring Boot, PostgreSQL version pins **(RESOLVED)** | The implemented service is pinned to Java 21 and Spring Boot 3.4.3. Use PostgreSQL 18 (`postgres:18-alpine`) locally because it is the newest major installed on the owner's machine (PostgreSQL 17 remains installed but is not selected). | Keep this plan aligned with the implemented toolchain and the owner's local environment. PostgreSQL versions and upstream latest releases can change; review before a future major upgrade. [CITED: https://docs.spring.io/spring-boot/system-requirements.html] [CITED: https://www.postgresql.org/support/versioning/] |
| Local database identity **(RESOLVED)** | Create the local application database as `portfolio-sandeep`; Flyway creates all application tables after the database exists. | A dedicated database separates portfolio data from other local databases. An idempotent initializer handles existing named volumes without deleting the previous database. See ADR 0003 and Plan 03-01. |
| Migration tool **(RESOLVED)** | Use Flyway integrated through the selected Spring Boot BOM; verify Flyway/PostgreSQL compatibility before pinning. | Migrations apply from empty DB, a second startup is safe, and runtime schema auto-update remains disabled. [CITED: https://docs.spring.io/spring-boot/how-to/data-initialization.html] |
| Content model **(RESOLVED)** | Use one `content_entry` table with content-type discriminator and JSONB type payload validated through separate per-content DTOs; unique `(content_type, slug)` and constrained status. | Common lifecycle/query model fits the current portfolio types while DTO validation retains content-specific shape. |
| Owner bootstrap and recovery **(RESOLVED)** | Use one operator CLI with hidden password prompt; hash adaptively, insert only when no owner exists, refuse repeat bootstrap, and document controlled recovery. | Gate: no default credential; no secret in logs/image/Git; repeat bootstrap does not alter owner. [CITED: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html] |
| Test split **(RESOLVED)** | JUnit Jupiter/Spring Boot Test, Testcontainers PostgreSQL for migration/repository/security/API integration, then a separate local Compose smoke flow. | Acceptance coverage is mapped in `03-VALIDATION.md`; each test suite has a concrete Maven command. |
| Local frontend/backend origins **(RESOLVED)** | Use exact credentialed CORS origin from config; use `http://localhost:5173` only if frontend scaffold confirms Vite, otherwise verify and set its exact actual origin. | Browser login/session/CSRF succeeds from the configured origin and rejects an unlisted origin. [CITED: https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html] |
| OpenAPI validator **(RESOLVED)** | Use official Redocly CLI Docker image `redocly/cli:2.82.0`, `.redocly.yaml` with minimal rules, and repo scripts for PowerShell/Bash. | Exact commands are in `03-VALIDATION.md`; run without a Node/npm package manifest. [CITED: https://redocly.com/docs/cli/installation] [CITED: https://redocly.com/docs/cli/commands/lint] |

Hosting-provider selection remains in Phase 6 after Phase 3 local acceptance and whole-application quality/recovery evidence; do not introduce provider-specific infrastructure in Phase 03.

## Environment Availability

| Dependency | Required by | Available | Version / observation | Fallback |
|---|---|---|---|---|
| Docker CLI | Local containers | Yes | `Docker version 29.9.3, build 5457199` observed 2026-11-24 | None for required container workflow |
| Docker daemon | Compose execution | Unverified | `docker info` was not confirmed | Start Docker Desktop/service before local validation |
| Java | Backend build | Found | Executable found; version probe did not complete | Install/select the JDK required by chosen Boot version |
| Maven | Backend build | No | `mvn` not found | Commit Maven Wrapper and use `./mvnw` / `mvnw.cmd` |
| Git | Versioning | Found | Version unverified | None |
| Deno | Frontend client integration | Found | Version unverified | Install project-pinned Deno before frontend integration |
| Node.js | Potential tooling | Found | Version unverified | Use only if project tooling requires it |

## Validation Architecture

### Test and contract tools

| Property | Value |
|---|---|
| Test framework | JUnit Jupiter + Spring Boot Test via selected Boot BOM; PostgreSQL integration through Testcontainers. |
| Contract linter | Official Redocly CLI Docker image `redocly/cli:2.82.0`, `.redocly.yaml` with minimal rules. |
| PowerShell contract command | `./infra/scripts/validate-openapi.ps1` from repository root. |
| Bash/CI contract command | `./infra/scripts/validate-openapi.sh` from repository root. |
| Full Maven command | PowerShell: `cd backend; .\mvnw.cmd verify`; Bash: `cd backend && ./mvnw verify`. |
| Compose gate | `docker compose --env-file infra/.env -f infra/compose.yaml up --build --wait` after creating ignored `infra/.env` from the example. |
| Validation mapping | `.planning/phases/03-backend-service/03-VALIDATION.md` maps every Phase 3 acceptance criterion and requirement to an automated command and test coverage. |

### Sampling and phase gate

- **Per task:** run the focused JUnit/Testcontainers class and the OpenAPI script when contract files change.
- **Per wave:** run `mvnw verify` with Testcontainers PostgreSQL.
- **Phase gate:** complete the validation matrix from a clean local database; verify Compose health, migrations, owner bootstrap/session/CSRF, all contracted routes, draft isolation, content transitions, contact resource behavior, stop/restart persistence and reset. Reach the hosting checkpoint only after the evidence passes.

All planned validation gaps have corresponding execution tasks in 03-01 through 03-04; detailed acceptance-to-command coverage is in `03-VALIDATION.md`.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard control |
|---|---|---|
| V2 Authentication | Yes | Spring Security authentication + adaptive `PasswordEncoder`; one owner bootstrap; generic failures and abuse controls to specify. [CITED: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html] |
| V3 Session Management | Yes | Server-side session cookie, fixation protection, expiration/rotation policy, Secure/HttpOnly/SameSite in production, explicit logout invalidation. [CITED: https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html] |
| V4 Access Control | Yes | Deny-by-default route rules; CMS role/owner checks; public routes limited to published data. [CITED: https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html] |
| V5 Input Validation | Yes | Validate DTOs and bounded content fields; parameterized persistence queries; safe Markdown rendering boundary. [ASSUMED] |
| V6 Cryptography | Yes | Framework-supported adaptive password hashing; TLS at deployment boundary later; no bespoke crypto. [CITED: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html] |
| V13 API and Web Service | Yes | Versioned contract, explicit auth/CSRF semantics, generic errors, public/admin response separation. [ASSUMED] |

### Known Threat Patterns

| Pattern | STRIDE | Standard mitigation |
|---|---|---|
| Cross-site request forgery against owner session | Spoofing / Tampering | Keep CSRF enabled, require token for login/logout and state-changing requests, use exact origin CORS, test browser flow. [CITED: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html] |
| Session theft or fixation | Spoofing | Session fixation protection, secure cookie attributes in deployed TLS environment, rotate/invalidate sessions appropriately. [CITED: https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html] |
| Password database theft | Information disclosure | Adaptive salted password encoding; never store reversible/plaintext credentials; restrict DB access. [CITED: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html] |
| Draft/private content exposed through public query | Information disclosure | Enforce publication filter in service/repository and test list/detail/slug paths. [ASSUMED] |
| Malicious Markdown payload | Tampering / XSS | Store source, prohibit trusted raw HTML by default, sanitize rendered output at the rendering boundary. [ASSUMED] |
| CI token or secret exfiltration through untrusted PR | Elevation of privilege / Information disclosure | Least-privilege token, no deployment secrets in PR job, safe event handling, pin actions. [CITED: https://docs.github.com/en/actions/reference/security/secure-use] |

## Sources

### Primary official sources checked 2026-11-24

- Spring Boot system requirements: https://docs.spring.io/spring-boot/system-requirements.html — Boot/JDK/build tool compatibility; recheck before pinning.
- Spring Boot Dockerfiles and image packaging: https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html and https://docs.spring.io/spring-boot/reference/packaging/container-images/ — image build options and layered packaging.
- Spring Boot Actuator endpoints: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html — endpoint exposure and health groups.
- Spring Security servlet architecture: https://docs.spring.io/spring-security/reference/servlet/architecture.html — filter chain model.
- Spring Security password storage: https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html — adaptive encoding.
- Spring Security form login: https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/form.html — request parameter and handler behavior.
- Spring Security CSRF: https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html — token handling and SPA notes.
- Spring Security sessions: https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html — session controls.
- Spring Security CORS: https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html — integration behavior.
- Docker Compose startup order: https://docs.docker.com/compose/how-tos/startup-order/ — health-gated dependencies.
- Docker multi-stage builds: https://docs.docker.com/build/building/multi-stage/ — separate build and runtime stages.
- Docker build best practices: https://docs.docker.com/build/building/best-practices/ — image hygiene and non-root runtime guidance.
- PostgreSQL versioning policy: https://www.postgresql.org/support/versioning/ — five-year support and current supported minors.
- PostgreSQL pg_dump: https://www.postgresql.org/docs/current/app-pgdump.html — logical dump scope and limitations; production backup policy needs a separate decision.
- GitHub Actions secure use: https://docs.github.com/en/actions/reference/security/secure-use — least privilege and workflow threats.
- GitHub Actions environments: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments — environment protection for later deployment work.
- GitHub Actions OIDC: https://docs.github.com/en/actions/reference/security/oidc — short-lived cloud identity integration if a future host supports it.
- Redocly CLI installation: https://redocly.com/docs/cli/installation — official Docker distribution and pinned release options.
- Redocly CLI lint: https://redocly.com/docs/cli/commands/lint — `lint` command and configuration flags for OpenAPI descriptions.
- Redocly CLI Docker image: https://hub.docker.com/r/redocly/cli/tags — publisher identity and versioned image tags; verify selected digest when pinning CI image.

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM — official compatibility/support docs checked; exact implementation versions intentionally remain deferred.
- Architecture: MEDIUM — framework and Docker behaviors cited to primary docs; details of current repo architecture are reflected from project docs and must remain aligned with them.
- Pitfalls: MEDIUM — security/session/container workflow behavior cited; content-specific draft and Markdown controls include explicit assumptions.

**Research date:** 2026-11-24
**Valid until:** Recheck version and support tables at implementation; security and framework details should be revisited within 30 days or whenever dependency selection changes.

**Project path alignment:** Store local orchestration in `infra/compose.yaml` and CI in `.github/workflows/ci.yml`. Invoke local Compose with `docker compose -f infra/compose.yaml ...`. Keep hosting vendor selection deferred until Phase 3 local acceptance and Phase 6 quality/recovery evidence pass.
