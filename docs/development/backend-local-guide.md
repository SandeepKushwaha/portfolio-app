# Backend Local Development Guide

> [!TIP]
> For the quickest 1-minute start methods across Docker, IntelliJ IDEA, and Terminal, see the **[Local Run Guide](local-run-guide.md)**.

This guide walks you through opening, configuring, and running the `portfolio-app` Spring Boot backend locally, either through **IntelliJ IDEA** or via the **Command Line (Terminal)**.

---

## 1. Prerequisites

- **Java JDK:** Java 21 LTS (e.g., Amazon Corretto 21 or Eclipse Adoptium Temurin 21).
- **PostgreSQL Database:** PostgreSQL 16 or 17 (either locally installed or via Docker Compose).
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

### Option 1: Native Local PostgreSQL (Port 5432 / 5433)
You already have local PostgreSQL services running on your machine (`postgresql-x64-17` on port 5432 and `postgresql-x64-18` on port 5433).

1. Connect to PostgreSQL using `psql` or pgAdmin / DBeaver:
   ```powershell
   & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -p 5432
   ```
2. Create the portfolio database and user matching default configuration:
   ```sql
   CREATE DATABASE portfolio;
   CREATE USER portfolio_user WITH ENCRYPTED PASSWORD 'portfolio_secret';
   GRANT ALL PRIVILEGES ON DATABASE portfolio TO portfolio_user;
   ALTER DATABASE portfolio OWNER TO portfolio_user;
   ```
   *(Or if using your existing `postgres` user, pass environment variables as shown in Section 4).*

---

### Option 2: Using Docker Compose
If Docker Desktop is running, start the pre-configured database container with one command:
```powershell
# Copy environment template if not already present
Copy-Item infra/.env.example infra/.env

# Start only the PostgreSQL database container in the background
docker compose --env-file infra/.env -f infra/compose.yaml up -d db
```

To stop the database container when finished:
```powershell
docker compose -f infra/compose.yaml stop db
```

---

## 4. Starting the Application

### Option A: From IntelliJ IDEA (Recommended for Debugging)
1. In the Project Explorer, expand `backend/src/main/java/com/portfolio/app`.
2. Locate [PortfolioApplication.java](file:///c:/Users/sande/OneDrive/Projects/MyProjects/portfolio-app/backend/src/main/java/com/portfolio/app/PortfolioApplication.java).
3. Right-click anywhere in the file and click **Run 'PortfolioApplication'** (or press `Shift + F10`).
4. **Custom Database Credentials (Optional):**
   If your local PostgreSQL has a custom password, edit the Run Configuration:
   - Click **Run -> Edit Configurations...**
   - Under **Environment variables**, add:
     ```
     SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/portfolio;SPRING_DATASOURCE_USERNAME=postgres;SPRING_DATASOURCE_PASSWORD=your_password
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
