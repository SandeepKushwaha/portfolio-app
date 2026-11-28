# Local Run Guide: Starting the Application

This guide provides the quickest, most reliable ways to run the **personal portfolio backend and PostgreSQL 18 database** on your local machine.

---

## ⚡ Quick Start Cheat Sheet

| I want to... | Best Method | Command / Action |
|---|---|---|
| **Initialize & run full stack (DB + API + Frontend)** | Docker Compose | `docker compose -f infra/compose.yaml up -d --build` |
| **Initialize backend & database only** | PowerShell script | `./infra/scripts/initialize-local-database.ps1` |
| **Run frontend container standalone** | Docker CLI | `docker build -t portfolio-frontend ./frontend; docker run -d -p 3000:3000 portfolio-frontend` |
| **Develop frontend with HMR (native)** | Deno Task | `cd frontend; deno task dev` |
| **Develop backend in IDE (native)** | IntelliJ IDEA | Open `backend/.../PortfolioApplication.java` and click **Run (▶)** |
| **Run backend via Maven** | Maven Wrapper | `cd backend; .\mvnw.cmd spring-boot:run` |
| **Check frontend health** | cURL / Browser | Visit [http://localhost:3000/](http://localhost:3000/) |
| **Check backend health** | cURL / Browser | Visit [http://localhost:8080/api/v1/health/ready](http://localhost:8080/api/v1/health/ready) |
| **Stop all services** | Docker Compose | `docker compose -f infra/compose.yaml down` |

```mermaid
flowchart TD
    GOAL{"What is your development goal?"}

    GOAL -->|Run Complete 3-Tier Stack| FULL_DOCKER["Method 1: Full Docker Compose Stack\n`docker compose -f infra/compose.yaml up -d`\n- Starts PostgreSQL 18 (5438)\n- Starts Spring Boot API (8080)\n- Starts React 19 / Deno 2 SSR (3000)"]

    GOAL -->|Run Frontend in Docker Only| FRONTEND_DOCKER["Method 2: Standalone Frontend Container\n`docker build -t portfolio-frontend ./frontend`\n`docker run -d -p 3000:3000 portfolio-frontend`\n- Multi-stage Alpine container (denoland/deno:alpine)\n- Non-root user execution (UID 1000)"]

    GOAL -->|Develop Frontend with HMR| FRONTEND_DEV["Method 3: Native Deno Dev Server\n`cd frontend; deno task dev`\n- Live TypeScript recompilation\n- Instant browser hot-module reloading"]

    GOAL -->|Code / Debug Backend in IDE| IDE_RUN["Method 4: IntelliJ IDEA Native Run\n1. Ensure DB running (Native or Compose)\n2. Open PortfolioApplication.java\n3. Click Run (Shift + F10)\n- Auto-loads infra/.env\n- Instant breakpoints & hot swap"]

    FULL_DOCKER --> VERIFY["Verify Health Probes:\n- Frontend: GET http://localhost:3000/\n- Backend: GET http://localhost:8080/api/v1/health/ready"]
    FRONTEND_DOCKER --> VERIFY
    FRONTEND_DEV --> VERIFY
    IDE_RUN --> VERIFY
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
The compose stack manages all three tiers. All containers should report `(healthy)`:
- `infra-db-1`: PostgreSQL 18 on internal network + port `5438` on host.
- `infra-backend-1`: Spring Boot API on port `8080`.
- `infra-frontend-1`: React 19 / Deno 2 SSR on port `3000`.

### 3. Stream service logs
```powershell
# Stream frontend logs
docker compose --env-file infra/.env -f infra/compose.yaml logs -f frontend

# Stream backend logs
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

## 🐳 Docker Architecture & Frontend Service Configuration

### 1. Multi-Stage Docker Build Architecture

The frontend uses a hardened, multi-stage Docker build based on `denoland/deno:alpine` to optimize layer caching, isolate build dependencies, and enforce non-root security.

```mermaid
flowchart TD
    subgraph Host["Host Workspace (frontend/)"]
        SRC["Application Source\n- deno.json & deno.lock\n- vite.config.ts\n- react-router.config.ts\n- app/ (React 19 routes)"]
    end

    subgraph Stage1["Stage 1: Builder (denoland/deno:alpine)"]
        B_CONFIG["COPY config & manifests"] --> B_INSTALL["RUN deno install & cache\n(caching @react-router/serve)"]
        B_INSTALL --> B_SRC["COPY app/ source"]
        B_SRC --> B_BUILD["RUN deno task build\n- Client bundle: build/client/\n- SSR bundle: build/server/index.js"]
    end

    subgraph Stage2["Stage 2: Runner (denoland/deno:alpine)"]
        R_USER["Non-root user: deno (UID 1000)"]
        R_CACHE["COPY --from=builder /deno-dir"]
        R_ASSETS["COPY --from=builder /app/build\nCOPY --from=builder /app/node_modules"]
        R_PORT["EXPOSE 3000\nENV PORT=3000"]
        R_HEALTH["HEALTHCHECK\nwget -spider http://localhost:3000/"]
        R_START["CMD: deno task start\n(react-router-serve ./build/server/index.js)"]
    end

    SRC --> Stage1
    B_BUILD --> Stage2
```

### 2. Full 3-Tier Docker Compose Network Flow

```mermaid
flowchart LR
    subgraph Clients["User Ingress"]
        Visitor["Visitor / Browser\nhttp://localhost:3000"]
        Owner["Owner Admin\nhttp://localhost:3000/admin"]
    end

    subgraph ComposeNetwork["Docker Bridge Network (backend_network)"]
        direction TB
        FrontendContainer["infra-frontend-1\n(React 19 + Deno 2 SSR)\nPort: 3000\nAPI_BASE_URL: http://backend:8080"]
        BackendContainer["infra-backend-1\n(Spring Boot 3.4.3 + Java 21)\nPort: 8080\nReadiness: /api/v1/health/ready"]
        DBContainer["infra-db-1\n(PostgreSQL 18 Alpine)\nInternal Port: 5432\nVolume: postgres_data"]

        FrontendContainer -->|SSR data loading & API calls| BackendContainer
        BackendContainer -->|JPA / JDBC Flyway| DBContainer
    end

    subgraph HostPorts["Host Port Bindings"]
        HostFE["localhost:3000"]
        HostBE["localhost:8080"]
        HostDB["127.0.0.1:5438"]
    end

    Visitor --> HostFE
    Owner --> HostFE
    HostFE --> FrontendContainer
    HostBE --> BackendContainer
    HostDB --> DBContainer
```

### 3. Step-by-Step: Starting the Frontend Service with Docker

#### Option A: Start the Full Multi-Service Stack (Recommended)
```powershell
# Build and start DB, Backend, and Frontend in the background:
docker compose -f infra/compose.yaml up -d --build

# Verify all services report healthy:
docker compose -f infra/compose.yaml ps
```

#### Option B: Start Only the Frontend Container in Docker Compose
```powershell
# Ensure backend and DB are running:
docker compose -f infra/compose.yaml up -d db backend

# Build and start only frontend:
docker compose -f infra/compose.yaml up -d --build frontend
```

#### Option C: Build & Run the Frontend Standalone Container
```powershell
# 1. Build the frontend image:
docker build -t portfolio-frontend:latest ./frontend

# 2. Run the container bound to port 3000:
docker run -d `
  --name portfolio-frontend `
  -p 3000:3000 `
  -e PORT=3000 `
  -e API_BASE_URL=http://localhost:8080 `
  portfolio-frontend:latest

# 3. View container status & logs:
docker ps --filter "name=portfolio-frontend"
docker logs -f portfolio-frontend

# 4. Clean up standalone container:
docker rm -f portfolio-frontend
```

#### Option D: Verify Service Execution
```powershell
# Test frontend server-rendered HTML response (HTTP 200):
curl.exe -i http://localhost:3000/

# Test backend health probe (HTTP 200):
curl.exe -i http://localhost:8080/api/v1/health
```

### 4. Unified Full-Stack Container (Frontend + Backend + Core Services in One Container)

For single-container deployments (such as Google Cloud Run, Azure Container Apps, lightweight VM deployments, or demo environments), `infra/Dockerfile.unified` packages the **Spring Boot backend (Java 21)** and **React 19 / Deno 2 SSR frontend** into one Alpine Linux container supervised by `infra/entrypoint-unified.sh`.

```mermaid
flowchart TD
    subgraph UnifiedContainer["Unified Docker Container (portfolio-unified:latest)"]
        direction TB
        SUPERVISOR["Core Initialization Supervisor (/entrypoint.sh)\n- Traps SIGINT/SIGTERM for graceful shutdown\n- Checks PostgreSQL connectivity\n- Coordinates process lifecycle"]

        subgraph BackendProcess["Spring Boot Backend Service"]
            BE_INIT["Wait for DB readiness"] --> BE_MIGRATE["Flyway DB Migration"]
            BE_MIGRATE --> BE_RUN["Spring Boot API (port 8080)"]
            BE_RUN --> BE_PROBE["Wait for /api/v1/health probe"]
            BE_PROBE --> BE_BOOTSTRAP["Optional: Owner Account Bootstrap"]
        end

        subgraph FrontendProcess["React 19 / Deno 2 SSR Service"]
            FE_START["deno task start (port 3000)"]
            FE_SSR["Server-Side Rendering"]
        end

        SUPERVISOR --> BackendProcess
        BE_PROBE --> FrontendProcess
        FE_SSR -->|Local loopback API calls http://127.0.0.1:8080| BE_RUN
    end

    DB[("PostgreSQL 18 DB")] <-->|JDBC Flyway & Data| BackendProcess

    Browser["Visitor / Browser"] -->|Port 3000: Web SSR UI| FrontendProcess
    Browser -->|Port 8080: REST API & Auth| BE_RUN
```

#### Run the Unified Container via Docker Compose
Use the dedicated unified compose configuration:
```powershell
# Start PostgreSQL and the Unified App Container:
docker compose -f infra/compose.unified.yaml up -d --build

# Verify container health:
docker compose -f infra/compose.unified.yaml ps
```

#### Build & Run the Unified Container via Docker CLI
```powershell
# 1. Build the unified image from project root:
docker build -f infra/Dockerfile.unified -t portfolio-unified:latest .

# 2. Run the unified container connected to your database:
docker run -d `
  --name portfolio-unified `
  -p 3000:3000 `
  -p 8080:8080 `
  -e POSTGRES_HOST=host.docker.internal `
  -e POSTGRES_PORT=5438 `
  -e WAIT_FOR_DB=true `
  -e SPRING_DATASOURCE_URL="jdbc:postgresql://host.docker.internal:5438/portfolio-sandeep" `
  -e SPRING_DATASOURCE_USERNAME=portfolio_user `
  -e SPRING_DATASOURCE_PASSWORD="replace_with_secure_password" `
  portfolio-unified:latest

# 3. View unified startup logs:
docker logs -f portfolio-unified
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
