# Local Run Guide: Starting the Application

This guide provides the quickest, most reliable ways to run the **personal portfolio backend and PostgreSQL 18 database** on your local machine.

---

## ⚡ Quick Start Cheat Sheet

| I want to... | Best Method | Command / Action |
|---|---|---|
| **Initialize and start the stack** | PowerShell + Docker Compose | `./infra/scripts/initialize-local-database.ps1` |
| **Develop / Debug in IDE** | IntelliJ IDEA | Open `backend/src/main/java/dev/kushwaha/sandeep/portfolio/app/PortfolioApplication.java` and click **Run (▶)** |
| **Run from PowerShell / Terminal** | Maven Wrapper | `cd backend; .\mvnw.cmd spring-boot:run` |
| **Check service health** | cURL / Browser | Visit [http://localhost:8080/api/v1/health/ready](http://localhost:8080/api/v1/health/ready) |
| **Stop the services** | Docker Compose | `docker compose -f infra/compose.yaml stop` |

```mermaid
flowchart TD
    GOAL{"What is your development goal?"}

    GOAL -->|Run Full Stack Locally| DOCKER_STACK["Method 1: Docker Compose Stack\n`./infra/scripts/initialize-local-database.ps1`\n- Auto-creates DB 'portfolio-sandeep'\n- Applies Flyway migrations\n- Starts PostgreSQL (5438) & Backend (8080)"]

    GOAL -->|Code / Debug with Breakpoints| IDE_RUN["Method 2: IntelliJ IDEA Native Run\n1. Ensure DB running (Native or -DatabaseOnly)\n2. Open PortfolioApplication.java\n3. Click Run (Shift + F10)\n- Auto-loads infra/.env via PostProcessor\n- Instant breakpoints & hot swap"]

    GOAL -->|Terminal CLI / Test Suites| CLI_RUN["Method 3: Maven Terminal Run\n`cd backend; .\\mvnw.cmd spring-boot:run`\nOr test suite:\n`cd backend; .\\mvnw.cmd test`"]

    DOCKER_STACK --> VERIFY["Verify Health Probes:\nGET http://localhost:8080/api/v1/health/ready\n(Should return status: UP, database: UP)"]
    IDE_RUN --> VERIFY
    CLI_RUN --> VERIFY
```

---

## Prerequisites Check

Ensure you have the following installed:
1. **Docker Desktop:** Running with WSL2 / Linux engine enabled.
2. **Java 21 LTS:** (`java -version` should show Java 21, e.g. Amazon Corretto 21 or Eclipse Temurin 21).
3. **Local Environment File:** `infra/.env` must exist. (If missing, run `Copy-Item infra/.env.example infra/.env`).

---

## Method 1: Docker Compose (The Complete Stack)

This method starts both **PostgreSQL 18** and the **Spring Boot backend** inside isolated containers with automated health checks.

### 1. Start the stack
Open PowerShell in the project root:
```powershell
./infra/scripts/initialize-local-database.ps1
```

### 2. Verify container health
```powershell
docker compose --env-file infra/.env -f infra/compose.yaml ps
```
The script creates `portfolio-sandeep` if it does not already exist, starts the backend, and Flyway applies the planned tables. Both containers should report `(healthy)`:
- `infra-db-1`: PostgreSQL 18 on internal network + port `5438` on host.
- `infra-backend-1`: Spring Boot API on port `8080`.

### 3. Stream backend logs
```powershell
docker compose --env-file infra/.env -f infra/compose.yaml logs -f backend
```

### 4. Stop the stack
```powershell
# Stop containers (preserves database data)
docker compose -f infra/compose.yaml stop

# Or stop and remove containers (data remains safe in named volume)
docker compose -f infra/compose.yaml down
```

---

## Method 2: In IntelliJ IDEA (For Code Development & Debugging)

This method runs the Spring Boot application natively on your workstation for instant code reload, breakpoint debugging, and fast tests.

### 1. Database Connection
Ensure PostgreSQL 18 is running and `portfolio-sandeep` exists. Flyway creates application tables when Spring Boot starts. You have two options:
- **Option A (Local Windows Service):** Your native `postgresql-x64-18` service on port `5433` is already configured in `infra/.env`.
- **Option B (Docker DB Container):** Start only the database container:
  ```powershell
  ./infra/scripts/initialize-local-database.ps1 -DatabaseOnly
  ```

### 2. Open and Run in IntelliJ IDEA
1. Open the project in IntelliJ IDEA (pointing to the root or `backend/pom.xml`).
2. Verify SDK is set to **Java 21**:
   - Press <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd> ➔ **Project Settings** ➔ **Project** ➔ SDK: **Java 21**.
3. In the Project Explorer, open:
   `backend/src/main/java/dev/kushwaha/sandeep/portfolio/app/PortfolioApplication.java`
4. Click the **green Play button (▶)** in the left gutter next to `public static void main` (or press <kbd>Shift</kbd> + <kbd>F10</kbd>).

> [!TIP]
> **Zero Manual Config Needed:** The application automatically reads `infra/.env` on startup via `DotenvEnvironmentPostProcessor`. You do not need to copy environment variables into IntelliJ Run Configurations!

---

## Method 3: Terminal Run (Maven Wrapper)

Run natively without IDE using the bundled Maven wrapper:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

To run all automated unit and integration tests:
```powershell
cd backend
.\mvnw.cmd test
```

---

## Verification & API Endpoints

Once the application starts, test the health probes in PowerShell or your browser:

### 1. Liveness Probe (HTTP service check)
```powershell
curl http://localhost:8080/api/v1/health
```
**Expected Response (HTTP 200):**
```json
{
  "status": "UP",
  "service": "portfolio-backend"
}
```

### 2. Readiness Probe (PostgreSQL connectivity & Flyway schema check)
```powershell
curl http://localhost:8080/api/v1/health/ready
```
**Expected Response (HTTP 200):**
```json
{
  "status": "UP",
  "database": "UP"
}
```

### 3. Spring Boot Actuator
Visit in your browser: [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)

---

## Troubleshooting

### 1. Port 8080 is already in use
If another process or a previous Docker container is using port 8080:
```powershell
# Check what is listening on port 8080
Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue

# If running in Docker, stop existing containers:
docker compose -f infra/compose.yaml down
```
Or change `SERVER_PORT=8090` in `infra/.env` — both Spring Boot and Docker Compose will automatically pick up the new port!

### 2. Stale database volume / Upgrade conflict
If you ever switch PostgreSQL major versions and see an initialization error:
```powershell
# Reset containers and named volume cleanly
docker compose -f infra/compose.yaml down -v

# Start fresh
docker compose --env-file infra/.env -f infra/compose.yaml up -d
```

### 3. Database connection refused
- Check if Docker is running: `docker info`
- Check if container is healthy: `docker compose -f infra/compose.yaml ps`
- Inspect database logs: `docker compose -f infra/compose.yaml logs db`
