# Developer Getting Started & Team Onboarding Guide

Welcome to the **Personal Portfolio & CMS** project repository! This guide provides everything a new team member needs to configure their local environment, run the backend and database, execute tests, and follow our team development practices.

---

## 1. Project Architecture Overview

This monorepo contains:
- **`backend/`**: Spring Boot 3.4 REST API & Content Management Service (Java 21 LTS, JPA, Flyway, Testcontainers).
- **`frontend/`**: React application running with the Deno runtime (SSR and interactive client).
- **`contracts/`**: Authoritative OpenAPI contract ([openapi.yaml](../../contracts/openapi.yaml)) shared between frontend and backend.
- **`infra/`**: Docker Compose configuration, health-gated multi-service setup, and local environment templates.
- **`docs/`**: Architecture, Git workflows, deployment specifications, and developer guides.
- **`.planning/`**: Product roadmap, phase execution plans, and architectural decision records (ADRs).

---

## 2. Prerequisites

Install the following tools on your development workstation:

| Tool | Recommended Version | Verification Command | Notes |
|---|---|---|---|
| **Java JDK** | Java 21 LTS (Amazon Corretto or Eclipse Temurin) | `java -version` | Required for backend development |
| **Docker Engine / Desktop** | Latest with Compose v2 | `docker compose version` | For running PostgreSQL and containerized services |
| **Deno** | Latest (v2.x) | `deno --version` | For running and testing the frontend |
| **Git** | 2.40+ | `git --version` | Configured with your name and email |
| **IDE** | IntelliJ IDEA (Community or Ultimate) or VS Code | — | Recommended for Java and Spring Boot debugging |

---

## 3. First-Time Setup (Step-by-Step)

```mermaid
flowchart TD
    START["Developer Onboarding"] --> CLONE["Clone Repo & git switch to Active Branch"]
    CLONE --> ENV["Configure infra/.env\n(Copy-Item infra/.env.example infra/.env)"]
    ENV --> WORKFLOW{"Choose Local Run Workflow"}

    WORKFLOW -->|Workflow A: Full Stack| DOCKER["Docker Compose Stack\n(./infra/scripts/initialize-local-database.ps1)"]
    WORKFLOW -->|Workflow B: IDE Debugging| INTEL["IntelliJ IDEA Native Run\n(PortfolioApplication.java)"]
    WORKFLOW -->|Workflow C: Terminal CLI| MAVEN["Maven CLI Run\n(cd backend; .\\mvnw.cmd spring-boot:run)"]

    DOCKER --> HEALTH["Verify Health Probes\nGET /api/v1/health & /ready"]
    INTEL --> HEALTH
    MAVEN --> HEALTH

    HEALTH --> BOOTSTRAP{"Owner Provisioned?"}
    BOOTSTRAP -->|No| RUN_BOOT["Bootstrap Owner\nPOST /api/v1/auth/bootstrap"]
    BOOTSTRAP -->|Yes| LOGIN["Login & Obtain CSRF\nPOST /api/v1/auth/login"]
    RUN_BOOT --> LOGIN
    LOGIN --> CMS["Admin CMS Operations & Public Reads"]
```

### Step 1: Clone and Inspect Branch
```powershell
# Clone the repository
git clone <repo-url> portfolio-app
cd portfolio-app

# Switch to the active development branch (e.g. Phase 3 backend service)
git switch codex/phase-03-backend-service
```
*(Always use `git switch` and `git switch -c`; do not use legacy `git checkout` per project rules).*

---

### Step 2: Configure Local Environment (`infra/.env`)
Copy the sanitized environment template to create your local `.env`:

```powershell
Copy-Item infra/.env.example infra/.env
```

Your `infra/.env` contains specialized configuration for PostgreSQL 18:
```env
# Database Engine & Version
POSTGRES_VERSION=18
POSTGRES_IMAGE=postgres:18-alpine

# Ports & Network
POSTGRES_HOST=localhost
POSTGRES_PORT=5433
POSTGRES_HOST_PORT=5438

# Authentication & Database Identity
POSTGRES_DB=portfolio-sandeep
POSTGRES_USER=portfolio_user
POSTGRES_PASSWORD=<set-a-local-only-password>

# Spring JDBC URL & Connection URI
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5433/portfolio-sandeep
DATABASE_URL=postgresql://portfolio_user:<url-encoded-local-password>@localhost:5433/portfolio-sandeep?sslmode=disable

# Application HTTP Port
SERVER_PORT=8080
```

> [!NOTE]
> The backend includes a custom `DotenvEnvironmentPostProcessor` that automatically discovers `infra/.env`. Native runs need an existing `portfolio-sandeep` database and a matching database suffix in `SPRING_DATASOURCE_URL`. Compose uses the same database name; the initializer handles volumes created before this database was added.

---

## 4. Running the Application Locally

You can run the backend using any of the following three workflows:

### Workflow A: Full Docker Compose Stack (Easiest)
Starts both PostgreSQL 18 and the Spring Boot backend inside Docker:
```powershell
# Create portfolio-sandeep if needed, start the backend, and apply Flyway migrations
./infra/scripts/initialize-local-database.ps1

# Check service health status
docker compose --env-file infra/.env -f infra/compose.yaml ps

# Stream backend application logs
docker compose --env-file infra/.env -f infra/compose.yaml logs -f backend
```
To stop the stack:
```powershell
docker compose -f infra/compose.yaml stop
```

---

### Workflow B: In IntelliJ IDEA (Recommended for Debugging)
Create `portfolio-sandeep` first using the native PostgreSQL or `-DatabaseOnly` Compose instructions in the backend local guide. Flyway creates/evolves `owner_account` and `content_entry` on startup; future tables are added through migrations.
1. Launch IntelliJ IDEA and open the `backend/` directory as a Maven project (or select `backend/pom.xml`).
2. Verify SDK: Go to **File -> Project Structure** (<kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>) and select **Java 21**.
3. Locate `src/main/java/dev/kushwaha/sandeep/portfolio/app/PortfolioApplication.java`.
4. Right-click the `main` method and click **Run 'PortfolioApplication'** (<kbd>Shift</kbd> + <kbd>F10</kbd>).
5. The application will automatically detect `infra/.env`, run Flyway migrations against your PostgreSQL instance, and bind to `http://localhost:8080`.

---

### Workflow C: From Terminal using Maven Wrapper
```powershell
cd backend

# Run the Spring Boot application
.\mvnw.cmd spring-boot:run

# Or run tests
.\mvnw.cmd test
```

---

## 5. Verifying the Running Application

### SQL logging profiles

The default Spring profile keeps Hibernate SQL and bind values out of routine logs. The local Docker Compose backend uses the `development` profile by default, which enables formatted SQL statements and bind-value logging (`org.hibernate.SQL=DEBUG`, `org.hibernate.orm.jdbc.bind=TRACE`). Maven tests use the `test` profile, which enables the same diagnostics. For native local runs, activate development logging with `--spring.profiles.active=development` or `SPRING_PROFILES_ACTIVE=development`. Do not enable these profiles in UAT or production because bind values may contain sensitive application data.

### Build and deploy the local containers

After configuring `infra/.env`, build and start the full local stack:

```powershell
docker compose --env-file infra/.env -f infra/compose.yaml up --build --wait
docker compose --env-file infra/.env -f infra/compose.yaml ps
```

The site is available at `http://localhost:3000` and the API at `http://localhost:8080`. This is a local Docker deployment; production deployment remains gated by Phase 6 planning and owner hosting selection. To stop without deleting data, run `docker compose --env-file infra/.env -f infra/compose.yaml down` (do not add `-v`).

Once started, test the service endpoints using PowerShell or curl:

1. **Liveness Probe (Verifies HTTP web server is alive):**
   ```powershell
   curl http://localhost:8080/api/v1/health
   # Response: {"status":"UP","service":"portfolio-backend"}
   ```

2. **Readiness Probe (Verifies PostgreSQL database connection and Flyway migrations):**
   ```powershell
   curl http://localhost:8080/api/v1/health/ready
   # Response: {"status":"UP","database":"UP"}
   ```

3. **Spring Boot Actuator Health:**
   Visit: [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)

---

## 6. One-Time Owner Account Bootstrap

When running on a fresh database without any owner account:

```bash
# Verify bootstrap is required:
curl -s http://localhost:8080/api/v1/auth/session

# Bootstrap the single owner account:
curl -s -X POST http://localhost:8080/api/v1/auth/bootstrap \
  -H "Content-Type: application/json" \
  -d '{"username":"owner","displayName":"Sandeep Kushwaha","password":"AStrongPassword123!","confirmPassword":"AStrongPassword123!"}'
```

---

## 7. Authentication, CSRF, Session, and Logout Flow

```bash
# 1. Fetch CSRF token:
curl -s -c cookies.txt http://localhost:8080/api/v1/auth/csrf

# 2. Login:
curl -s -b cookies.txt -c cookies.txt -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "X-CSRF-TOKEN: <csrf-token>" \
  -d '{"username":"owner","password":"AStrongPassword123!"}'

# 3. Verify Session:
curl -s -b cookies.txt http://localhost:8080/api/v1/auth/session

# 4. Logout:
curl -s -b cookies.txt -c cookies.txt -X POST http://localhost:8080/api/v1/auth/logout \
  -H "X-CSRF-TOKEN: <csrf-token>"
```

---

## 8. Public Content Reads & Admin CMS Lifecycle

- **Public Reads (No auth required):**
  - `GET /api/v1/public/profile`
  - `GET /api/v1/public/contact` *(Read-only contact details from YAML; no public form submission endpoint)*
  - `GET /api/v1/public/articles` *(Paginated)*
  - `GET /api/v1/public/articles/{slug}`
  - `GET /api/v1/public/projects` *(Paginated)*
  - `GET /api/v1/public/journey`
  - `GET /api/v1/public/pages/{slug}`

- **Admin CMS Lifecycle (Owner auth + CSRF required):**
  - `POST /api/v1/admin/articles` *(Create draft)*
  - `PUT /api/v1/admin/articles/{id}` *(Update content)*
  - `POST /api/v1/admin/articles/{id}/publish` *(Publish content)*
  - `POST /api/v1/admin/articles/{id}/unpublish` *(Revert to draft)*
  - `POST /api/v1/admin/articles/{id}/archive` *(Archive)*

---

## 8b. Frontend Owner Authentication & CORS Security (Plan 04-04)

The application enforces strict origin and credential boundaries between the React/Deno frontend (`http://localhost:5173`) and Spring Boot API (`http://localhost:8080`):

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Owner Browser (http://localhost:5173)
    participant Spring as Spring Security (http://localhost:8080)
    participant DB as PostgreSQL 18

    Browser->>Spring: GET /api/v1/auth/csrf (credentials: include)
    Spring-->>Browser: 200 OK { headerName: "X-CSRF-TOKEN", token: "uuid" } + CSRF Cookie
    Browser->>Spring: POST /api/v1/auth/login (application/x-www-form-urlencoded + X-CSRF-TOKEN)
    Spring->>DB: Query owner by email & verify BCrypt hash
    Spring-->>Browser: 204 No Content (Set-Cookie: SESSION=...; HttpOnly; SameSite=Lax)
    Browser->>Spring: GET /api/v1/auth/session (credentials: include)
    Spring-->>Browser: 200 OK { authenticated: true, email: "...", roles: ["OWNER"] }
    Browser->>Spring: POST /api/v1/admin/articles (X-CSRF-TOKEN + SESSION cookie)
    Spring-->>Browser: 201 Created { id: "...", status: "DRAFT" }
```

### Security & CORS Boundaries:
1. **Exact Local Origin:** Spring Security CORS policy allows only the exact frontend origin `http://localhost:5173` with credentials (`allowCredentials: true`). Wildcards (`*`) are prohibited.
2. **Session Persistence:** Credentials and tokens are **never stored** in `localStorage`, `sessionStorage`, or client-writable cookies. Sessions rely exclusively on Spring's server-managed `HttpOnly` cookie.
3. **CSRF Enforcement:** All mutating HTTP operations (`POST`, `PUT`, `DELETE`, `PATCH`) require the matching CSRF token obtained via `GET /api/v1/auth/csrf`.
4. **SSR Neutrality:** SSR renders a neutral shell for admin routes and never forwards browser session cookies or fetches owner data server-side.

### Browser Verification Sequence:
1. Start the stack: `docker compose -f infra/compose.yaml up -d`
2. Start the frontend: `cd frontend && deno task dev`
3. Visit `http://localhost:5173/login` in your browser.
4. Open DevTools Network tab and verify:
   - `GET /api/v1/auth/csrf` returns 200 with `X-CSRF-TOKEN`.
   - `POST /api/v1/auth/login` sends `application/x-www-form-urlencoded` credentials and includes the CSRF header.
   - Successful login returns 204 and sets the `SESSION` cookie.
   - Refreshing `http://localhost:5173/admin` revalidates `/api/v1/auth/session` without prompting for credentials again.
   - Clicking **Sign Out** calls `POST /api/v1/auth/logout` with the CSRF header and redirects to `/login`.

---

## 9. Local Backup and Recovery (`pg_dump` and `pg_restore`)

For local disaster recovery and database snapshot verification:

```powershell
# 1. Logical export using pg_dump from Docker container:
docker exec -i infra-db-1 pg_dump -U portfolio_user -d portfolio-sandeep -F c -b -v -f /tmp/portfolio-sandeep.dump
docker cp infra-db-1:/tmp/portfolio-sandeep.dump ./portfolio-sandeep.dump

# 2. Logical restore using pg_restore to Docker container:
docker cp ./portfolio-sandeep.dump infra-db-1:/tmp/portfolio-sandeep.dump
docker exec -i infra-db-1 pg_restore -U portfolio_user -d portfolio-sandeep -v --clean --if-exists /tmp/portfolio-sandeep.dump
```

> [!NOTE]
> Production backup frequency, retention schedules, and automated recovery targets remain deferred to Phase 6 hosting selection.

---

## 10. Destructive Reset

To completely wipe the local database volume and re-initialize from scratch:

```powershell
# Stop containers and remove volumes
docker compose --env-file infra/.env -f infra/compose.yaml down -v

# Re-run initialization
./infra/scripts/initialize-local-database.ps1
```

---

## 11. Team Development Agreements & Git Workflow

All contributors and coding agents must follow these agreements:

1. **Branching Rules:**
   - Always use `git switch` and `git switch -c <branch-name>`.
   - Feature branches: `codex/phase-<nn>-<scope>`.
   - Task branches: `codex/phase-<nn>/plan-<nn>-<scope>`.
   - Fix branches: `codex/fix/<area>-<scope>`.
2. **Merging Policy:**
   - Always integrate phase branches into `main` using `git merge --no-ff` as documented in [git-workflow.md](development/git-workflow.md).
3. **Secrets & Credentials:**
   - Never commit passwords, `.env` files, or API keys to Git.
   - `infra/.env` is ignored by `.gitignore`.
4. **Contract-First API:**
   - Keep `contracts/openapi.yaml` in sync whenever API routes or payloads change.
5. **State Tracking:**
   - Update `.planning/STATE.md` when completing major tasks so any team member or agent can seamlessly resume work.

---

## 12. Relevant Documentation Links

- **Deployment to UAT & Prod:** [docs/deployment/uat-prod-deployment-guide.md](deployment/uat-prod-deployment-guide.md)
- **Monorepo Delivery Architecture:** [docs/deployment/application-delivery.md](deployment/application-delivery.md)
- **Git Branching & Release Workflow:** [docs/development/git-workflow.md](development/git-workflow.md)
- **Backend Architecture & Security:** [docs/architecture/backend.md](architecture/backend.md)
- **Figma Design System:** [docs/design/design-system-and-agent-access.md](design/design-system-and-agent-access.md)
