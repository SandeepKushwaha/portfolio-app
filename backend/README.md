# Backend Service

The `backend/` service provides the REST API and Content Management Service for the personal portfolio application.

- **Framework:** Spring Boot 3.4.3 (Java 21 LTS)
- **Database:** PostgreSQL 18 with Flyway database migrations
- **Build Tool:** Apache Maven Wrapper (`mvnw` / `mvnw.cmd`)
- **Containerization:** Multi-stage non-root OCI image (`backend/Dockerfile`)

---

## Quick Start for Developers

1. **Configure Environment:**
   Ensure `infra/.env` is configured (see [Developer Getting Started Guide](../docs/development-setup.md)):
   ```powershell
   Copy-Item ../infra/.env.example ../infra/.env
   ```
   *(The backend automatically loads `infra/.env` through `DotenvEnvironmentPostProcessor`).*

2. **Run Application:**
   - **From IntelliJ IDEA:** Open `src/main/java/com/portfolio/app/PortfolioApplication.java` and click **Run** (`Shift + F10`).
   - **From Terminal:**
     ```powershell
     .\mvnw.cmd spring-boot:run
     ```
   - **From Docker Compose (Full Stack):**
     ```powershell
     docker compose --env-file ../infra/.env -f ../infra/compose.yaml up -d
     ```

3. **Run Tests:**
   ```powershell
   .\mvnw.cmd test
   ```

4. **Verify Health:**
   - Liveness: `curl http://localhost:8080/api/v1/health`
   - Readiness: `curl http://localhost:8080/api/v1/health/ready`
   - Actuator: `http://localhost:8080/actuator/health`

---

## Documentation Links

- [Local Run Guide (Quick Start)](../docs/development/local-run-guide.md)
- [Developer Getting Started Guide](../docs/development-setup.md)
- [Backend Local Development Guide](../docs/development/backend-local-guide.md)
- [UAT & Production Deployment Guide](../docs/deployment/uat-prod-deployment-guide.md)
- [Backend Architecture](../docs/architecture/backend.md)
- [Backend API Conventions](../docs/api/backend-conventions.md)
