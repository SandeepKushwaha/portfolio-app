# Backend Service

The `backend/` service provides the REST API and Content Management Service (CMS) for the personal portfolio application.

- **Framework:** Spring Boot 3.4.3 (Java 21 LTS)
- **Database:** PostgreSQL 18 with Flyway database migrations
- **Build Tool:** Apache Maven Wrapper (`mvnw` / `mvnw.cmd`)
- **Containerization:** Multi-stage non-root OCI image (`backend/Dockerfile`, runs as UID/GID `10001:10001`)

```mermaid
flowchart TD
    subgraph Ingress["Web & Filter Layer"]
        CTRL["Spring Controllers\n(Public, Admin CMS, Auth, Health, Csrf)"]
        FILTER["Spring Security Chain\n(BCrypt, Session Fixation, SPA CSRF)"]
    end

    subgraph ServiceLayer["Service Layer (service / service.impl)"]
        SVC["ContentService & AuthService\n(CMS Lifecycle & Published Projections)"]
    end

    subgraph Persistence["Persistence & Storage"]
        REPO["ContentEntryRepository & OwnerAccountRepository\n(Spring Data JPA)"]
        DB[("PostgreSQL 18 Database\n'portfolio-sandeep'\nUUID Keys & JSONB Payloads")]
        YAML["contact/contact.yaml\n(Version-Controlled Read-Only Contact)"]
    end

    CTRL --> FILTER
    FILTER --> SVC
    SVC --> REPO
    REPO --> DB
    SVC --> YAML
```

---

## 1. Environment Preparation

Before running or testing the application, configure your local environment:

```powershell
# Copy the sanitized template to infra/.env
Copy-Item ../infra/.env.example ../infra/.env
```

*(On Linux / macOS / Bash: `cp ../infra/.env.example ../infra/.env`)*

Configure your local database password in `infra/.env`. The backend automatically loads `infra/.env` through `DotenvEnvironmentPostProcessor`.

---

## 2. Build, Test, and Verify Commands

Using the Maven Wrapper from `backend/`:

```powershell
# Compile and run all unit and integration tests
.\mvnw.cmd test

# Full package and verification
.\mvnw.cmd verify

# Run Spring Boot locally against PostgreSQL
.\mvnw.cmd spring-boot:run
```

*(On Linux / macOS / Bash, substitute `.\mvnw.cmd` with `./mvnw`)*

---

## 3. Database Migrations (Flyway)

Flyway migrations execute automatically when the Spring Boot application initializes:
- `V1__init_owner_and_content.sql`: Sets up `owner_account` and `content_entry` tables with UUID primary keys (`gen_random_uuid()`), JSONB payloads, and check constraints (`DRAFT`, `PUBLISHED`, `ARCHIVED`).
- To run migrations standalone against your local PostgreSQL 18:
  ```powershell
  .\mvnw.cmd flyway:migrate
  ```

---

## 4. One-Time Owner Account Bootstrap

When the system has no registered owner account, bootstrap the credentials via the secure bootstrap endpoint (or hidden terminal prompt):

```bash
# Check if bootstrap is required:
curl -s http://localhost:8080/api/v1/auth/session
# Response: {"authenticated":false,"bootstrapRequired":true}

# Bootstrap the single owner account:
curl -s -X POST http://localhost:8080/api/v1/auth/bootstrap \
  -H "Content-Type: application/json" \
  -d '{"username":"owner","displayName":"Sandeep Kushwaha","password":"AStrongPassword123!","confirmPassword":"AStrongPassword123!"}'
# Response: {"authenticated":true,"username":"owner","displayName":"Sandeep Kushwaha","bootstrapRequired":false}
```

Once provisioned, further bootstrap attempts are permanently locked (`403 Forbidden`).

---

## 5. Authentication, CSRF, Session, and Logout Flow

All state-changing operations require session authentication and a valid CSRF token:

```bash
# 1. Fetch CSRF token and cookie:
curl -s -c cookies.txt http://localhost:8080/api/v1/auth/csrf
# Response: {"token":"<csrf-token>","headerName":"X-CSRF-TOKEN","parameterName":"_csrf"}

# 2. Login as Owner:
curl -s -b cookies.txt -c cookies.txt -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "X-CSRF-TOKEN: <csrf-token>" \
  -d '{"username":"owner","password":"AStrongPassword123!"}'

# 3. Check Session Status:
curl -s -b cookies.txt http://localhost:8080/api/v1/auth/session

# 4. Logout:
curl -s -b cookies.txt -c cookies.txt -X POST http://localhost:8080/api/v1/auth/logout \
  -H "X-CSRF-TOKEN: <csrf-token>"
```

---

## 6. Public Content Reads & Admin CMS Lifecycle

### Public Endpoints (Read-Only, Published Content Only)
Unauthenticated clients can access public published content:
- **Profile:** `GET /api/v1/public/profile`
- **Contact:** `GET /api/v1/public/contact` *(Read-only contact channels from YAML; no public form submission endpoint)*
- **Articles:** `GET /api/v1/public/articles` *(Paginated)*
- **Article Detail:** `GET /api/v1/public/articles/{slug}`
- **Projects:** `GET /api/v1/public/projects` *(Paginated)*
- **Journey / Timeline:** `GET /api/v1/public/journey`
- **Custom Pages:** `GET /api/v1/public/pages/{slug}`

### Admin CMS Endpoints (Owner Only)
Authenticated owner manages draft, publication, and archival lifecycles:
- **Create Draft:** `POST /api/v1/admin/articles` (or `/admin/projects`, `/admin/journey`, `/admin/pages`)
- **Update Content:** `PUT /api/v1/admin/articles/{id}`
- **Publish Content:** `POST /api/v1/admin/articles/{id}/publish`
- **Unpublish to Draft:** `POST /api/v1/admin/articles/{id}/unpublish`
- **Archive Content:** `POST /api/v1/admin/articles/{id}/archive`

---

## 7. Health Probes, Actuator & Logging

- **Liveness Probe:** `GET /api/v1/health` ➔ `{"status":"UP","service":"portfolio-backend"}`
- **Readiness Probe:** `GET /api/v1/health/ready` ➔ `{"status":"UP","database":"UP"}`
- **Spring Actuator:** `GET /actuator/health`
- **Logs Inspection:**
  ```powershell
  docker compose --env-file ../infra/.env -f ../infra/compose.yaml logs -f backend
  ```
- Hibernate SQL logging is profile-based: default/UAT/production keep it disabled; `development` and `test` enable formatted statements and JDBC bind values for diagnosis. Compose selects `development` unless `SPRING_PROFILES_ACTIVE` overrides it. Avoid bind-value logging with real or sensitive data.

---

## 8. Service Lifecycle: Stop, Restart, and Data Persistence

Stop or restart containers without losing database state:

```powershell
# Stop services (preserves named volume and data)
docker compose --env-file ../infra/.env -f ../infra/compose.yaml stop

# Restart services
docker compose --env-file ../infra/.env -f ../infra/compose.yaml start
```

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
docker compose --env-file ../infra/.env -f ../infra/compose.yaml down -v

# Re-run initialization
..\infra\scripts\initialize-local-database.ps1
```
