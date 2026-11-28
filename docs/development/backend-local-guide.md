# Backend Local Development Guide

> [!TIP]
> For the quickest 1-minute start methods across Docker, IntelliJ IDEA, and Terminal, see the **[Local Run Guide](local-run-guide.md)**.

This guide walks you through opening, configuring, and running the `portfolio-app` Spring Boot backend locally, either through **IntelliJ IDEA** or via the **Command Line (Terminal)**.

---

## 1. Prerequisites

- **Java JDK:** Java 21 LTS (e.g., Amazon Corretto 21 or Eclipse Adoptium Temurin 21).
- **PostgreSQL Database:** PostgreSQL 18 via Docker Compose (`postgres:18-alpine`).
- **IDE:** IntelliJ IDEA Community or Ultimate Edition.

---

## 2. Opening the Backend in IntelliJ IDEA

### Method A: Automated Command (Already Run)
IntelliJ IDEA can be launched directly pointing to the `backend/` directory:
```powershell
Start-Process "C:\Users\sande\AppData\Local\Programs\IntelliJ IDEA Community Edition\bin\idea64.exe" -ArgumentList "$PWD\backend"
```

### Method B: Manual Open
1. Open IntelliJ IDEA.
2. Select **File -> Open...** (or click **Open** on the Welcome screen).
3. Navigate to `portfolio-app/backend` and select `pom.xml` (choose **Open as Project**).
4. Verify the Project SDK:
   - Go to **File -> Project Structure** (`Ctrl + Alt + Shift + S`).
   - Under **Project Settings -> Project**, ensure **SDK** is set to **Java 21**.
5. IntelliJ will automatically detect Maven and sync dependencies.

---

## 3. Database Configuration (PostgreSQL)

The application requires PostgreSQL for Flyway migrations and schema validation. You have two options:

### Option 1: Native Local PostgreSQL 18 (Port 5433)
PostgreSQL 17 and 18 are installed locally. Use PostgreSQL 18, the newest installed version, for this project.

1. Connect to PostgreSQL using `psql` or pgAdmin / DBeaver:
   ```powershell
   & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -p 5433 -d postgres
   ```
2. Create the project role/database if missing, set its local password when prompted, then make it database owner:
   ```sql
   SELECT 'CREATE ROLE portfolio_user LOGIN' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'portfolio_user') \gexec
   SELECT format('CREATE DATABASE %I OWNER %I', 'portfolio-sandeep', 'portfolio_user') WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'portfolio-sandeep') \gexec
   ALTER DATABASE "portfolio-sandeep" OWNER TO portfolio_user;
   \password portfolio_user
   ```
   Flyway creates and evolves the application tables when the backend starts. Do not create those tables manually.

---

### Option 2: Using Docker Compose
If Docker Desktop is running, start the pre-configured database container with one command:
```powershell
# Copy environment template if not already present
Copy-Item infra/.env.example infra/.env

# Ensure PostgreSQL and the app database exist without starting the backend container
./infra/scripts/initialize-local-database.ps1 -DatabaseOnly
```
For a natively running Spring Boot process using the Docker database, set `POSTGRES_PORT=5438` and `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5438/portfolio-sandeep` in `infra/.env`; Compose publishes the database on host port 5438.

To stop the database container when finished:
```powershell
docker compose -f infra/compose.yaml stop db
```

---

## 4. Starting the Application

Set `POSTGRES_DB=portfolio-sandeep` and update the database suffix in `SPRING_DATASOURCE_URL` in your ignored `infra/.env` before running natively. Keep the password local and out of Git.

### Option A: From IntelliJ IDEA (Recommended for Debugging)
1. In the Project Explorer, expand `backend/src/main/java/dev/kushwaha/sandeep/portfolio/app`.
2. Locate `PortfolioApplication.java` in that package.
3. Right-click anywhere in the file and click **Run 'PortfolioApplication'** (or press `Shift + F10`).
4. **Custom Database Credentials (Optional):**
   If your local PostgreSQL has a custom password, edit the Run Configuration:
   - Click **Run -> Edit Configurations...**
   - Under **Environment variables**, add:
     ```
     SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5433/portfolio-sandeep;SPRING_DATASOURCE_USERNAME=portfolio_user;SPRING_DATASOURCE_PASSWORD=<your-local-password>
     ```
   - Click **Apply** and re-run.

---

### Option B: From the Terminal / PowerShell
From the `backend` directory, run the Maven wrapper:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

With custom database environment variables:
```powershell
cd backend
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/portfolio"
$env:SPRING_DATASOURCE_USERNAME="postgres"
$env:SPRING_DATASOURCE_PASSWORD="your_password"
.\mvnw.cmd spring-boot:run
```

---

## 5. Verifying the Application

Once started, Spring Boot will bind to port `8080` and run Flyway migrations automatically.

### Test Endpoints:
1. **Liveness Probe (Verifies service is up):**
   ```powershell
   curl http://localhost:8080/api/v1/health
   ```
   Expected response:
   ```json
   {
     "status": "UP",
     "service": "portfolio-backend"
   }
   ```

2. **Readiness Probe (Verifies PostgreSQL connectivity):**
   ```powershell
   curl http://localhost:8080/api/v1/health/ready
   ```
   Expected response:
   ```json
   {
     "status": "UP",
     "database": "UP"
   }
   ```

3. **Spring Actuator:**
   Visit in your browser: `http://localhost:8080/actuator/health`

---

## 6. Running Tests

To run the automated unit and integration tests:
```powershell
cd backend
.\mvnw.cmd test
```
