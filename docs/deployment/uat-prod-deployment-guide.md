# UAT and Production Deployment Guide

This guide details the deployment architecture, configuration, CI/CD promotion pipeline, and operational procedures for deploying the **portfolio-app** to **UAT (Staging)** and **Production (PROD)** environments.

---

## 1. Environment Architecture & Topology

Both UAT and Production use identical containerized deployment topologies to eliminate staging-to-production discrepancies:

```
                  ┌────────────────────────────────────────┐
                  │   Internet / Edge (Cloudflare / TLS)   │
                  └──────────────────┬─────────────────────┘
                                     │ HTTPS (Port 443)
                                     ▼
                  ┌────────────────────────────────────────┐
                  │    Ingress / Reverse Proxy (Nginx)     │
                  └──────────┬──────────────────┬──────────┘
                             │                  │
               /api/*        │                  │  /*
               (REST API)    │                  │  (Pages / SSR)
                             ▼                  ▼
     ┌─────────────────────────────┐      ┌─────────────────────────────┐
     │       Backend Service       │      │      Frontend Service       │
     │   Spring Boot 3.4 (Java 21) │      │       React + Deno SSR      │
     │     (Non-root container)    │      │     (Non-root container)    │
     └──────────────┬──────────────┘      └─────────────────────────────┘
                    │ Private Network
                    ▼
     ┌─────────────────────────────┐
     │     PostgreSQL Database     │
     │  (UAT: Staging Managed DB)  │
     │  (PROD: Multi-AZ HA + WAL)  │
     └─────────────────────────────┘
```

### Key Architectural Principles
1. **Single Origin / Reverse Proxy:** Route `/api/` to the Spring Boot service and `/*` to the Deno frontend. This preserves first-party cookie semantics (`SameSite=Strict` or `Lax`), avoids third-party cookie blocking, and simplifies CSRF token protection.
2. **Stateless Application Containers:** Both backend and frontend containers are stateless, non-root, and discardable. All persistent state lives in PostgreSQL.
3. **Database Isolation:** PostgreSQL is hosted in a private VPC/network with strictly no public ingress. Only authorized backend instances can connect.

---

## 2. Environment Matrix: UAT vs. PROD

| Dimension | UAT (Staging / Pre-release) | Production (PROD) |
|---|---|---|
| **Purpose** | Integration verification, smoke testing, release qualification | Public portfolio & CMS owner production service |
| **Domain Example** | `https://uat.example.com` | `https://example.com` |
| **Database** | Managed PostgreSQL 17/18 (Single instance) | Managed PostgreSQL 17/18 (Multi-AZ HA, read replica optional) |
| **Backup Frequency** | Daily snapshot (7-day retention) | Automated continuous WAL archiving + daily snapshot (30-day retention) |
| **Spring Profile** | `SPRING_PROFILES_ACTIVE=uat` | `SPRING_PROFILES_ACTIVE=prod` |
| **Datasource Pool** | `hikari.maximum-pool-size=5`, `minimum-idle=2` | `hikari.maximum-pool-size=15`, `minimum-idle=5` |
| **Flyway Strategy** | Automatic migration on startup (`validate-on-migrate: true`) | Pre-deployment migration job or startup migration with pre-flight snapshot |
| **Health Checks** | Liveness `/api/v1/health`, Readiness `/api/v1/health/ready` | Liveness `/api/v1/health`, Readiness `/api/v1/health/ready` |
| **Alerting** | Slack/Webhook notifications on failure | PagerDuty / Email / SMS on downtime or high error rates |

---

## 3. Configuration & Secrets Management

> [!CAUTION]
> Never commit real secrets, private keys, or passwords to Git. Do not build secrets into Docker image layers.

### Environment Variable Standards

| Variable | Description | UAT Example | Production Example |
|---|---|---|---|
| `SERVER_PORT` | HTTP port inside container | `8080` | `8080` |
| `SPRING_PROFILES_ACTIVE` | Active Spring profile | `uat` | `prod` |
| `SPRING_DATASOURCE_URL` | JDBC Connection String | `jdbc:postgresql://db-uat.internal:5432/portfolio_uat` | `jdbc:postgresql://db-prod.internal:5432/portfolio_prod?ssl=true` |
| `SPRING_DATASOURCE_USERNAME` | Database Application Role | `portfolio_uat_app` | `portfolio_prod_app` |
| `SPRING_DATASOURCE_PASSWORD` | Database Password | *(From Secret Manager)* | *(From Secret Manager)* |
| `APP_CORS_ALLOWED_ORIGINS` | Permitted Frontend Origins | `https://uat.example.com` | `https://example.com` |
| `APP_SESSION_SECURE_COOKIE` | Require HTTPS for Cookies | `true` | `true` |

### Secrets Injection Strategy
- **Kubernetes / Nomad:** Inject credentials via Kubernetes Secrets (`envFrom: secretRef`) or Vault agent.
- **Docker Swarm / Cloud Run / ECS:** Inject via Cloud Secret Manager (AWS Secrets Manager, GCP Secret Manager, or Azure Key Vault).
- **GitHub Actions CI/CD:** Stored in GitHub Protected Environments (`UAT` and `PROD`) with scoped access policies.

---

## 4. CI/CD Release & Promotion Pipeline

We follow the **"Build Once, Promote Everywhere"** release model. The exact tested container image digest is promoted from UAT to Production without rebuilding.

```mermaid
flowchart TD
    Commit["Git Push to main"] --> CI["GitHub Actions CI<br/>(Unit, Lint, Contract Tests)"]
    CI --> Build["Build OCI Images & Sign<br/>(backend:sha, frontend:sha)"]
    Build --> DeployUAT["Deploy to UAT Environment"]
    DeployUAT --> SmokeUAT["Run Automated UAT Smoke & Readiness"]
    SmokeUAT --> Gate{"Quality & Owner Gate Approved?"}
    Gate -- No --> Halt["Halt Release / Fix"]
    Gate -- Yes --> DeployProd["Promote Exact Digest to PROD<br/>(Rolling Zero-Downtime)"]
    DeployProd --> SmokeProd["Automated Production Smoke Check"]
    SmokeProd --> Active["Release Active in Production"]
```

### Step 1: CI Verification on Merge
On merge of a reviewed pull request into `main`:
1. Run backend tests (`mvnw verify`) with Flyway schema and constraint validation.
2. Run frontend checks (`deno fmt:check`, `deno lint`, `deno test`).
3. Validate OpenAPI contract backwards compatibility.

### Step 2: Build & Push Immutable Artifacts
1. Build `backend` image using [backend/Dockerfile](file:///c:/Users/sande/OneDrive/Projects/MyProjects/portfolio-app/backend/Dockerfile).
2. Build `frontend` image using `frontend/Dockerfile`.
3. Tag images with the immutable Git commit SHA:
   - `ghcr.io/owner/portfolio-backend:<git-sha>`
   - `ghcr.io/owner/portfolio-frontend:<git-sha>`
4. Generate SBOM and scan for container vulnerabilities using Trivy / Docker Scout.

### Step 3: Deployment to UAT
1. Trigger deployment to the protected **UAT** GitHub environment.
2. Update UAT service definitions with the new `<git-sha>` image tag.
3. Database migration runs via Flyway.
4. Execute automated UAT verification tests:
   - Check `/api/v1/health` (HTTP 200).
   - Check `/api/v1/health/ready` (HTTP 200, database connected).
   - Verify public published content endpoints.
   - Test owner authentication and CSRF cookie issuance.

### Step 4: Promotion to Production
1. Following successful UAT smoke tests and team review, the release owner approves deployment in GitHub Environment **PROD**.
2. Deploy the **identical image digest** to the production cluster.
3. Perform a zero-downtime rolling update:
   - New container boots, passes liveness probe.
   - New container connects to PostgreSQL, validates Flyway schema, passes readiness probe.
   - Ingress router begins directing traffic to the new container.
   - Old container drains existing connections and terminates gracefully (`server.shutdown: graceful`).

---

## 5. Database Migration & Rollback Strategy

### Migration Principles
1. **Expand and Contract:** Database migrations must always be backwards-compatible with the currently running application version. Never introduce breaking column drops or renames in the same release that updates code.
2. **Pre-Deployment Backup:** Always trigger an automated database snapshot immediately before deploying schema updates to Production.
3. **Automated Flyway Validation:** Flyway validates checksums of all prior migrations before executing pending migrations.

### Emergency Rollback Procedure
If a production issue occurs after deployment:
1. **Application Rollback (Immediate):**
   Re-deploy the previous known-good container image digest:
   ```bash
   # Example rolling back service to prior digest
   kubectl set image deployment/portfolio-backend backend=ghcr.io/owner/portfolio-backend:<previous-sha>
   ```
2. **Database Rollback:**
   - Because migrations follow the backwards-compatible expand-and-contract pattern, code rollbacks do not require an immediate database rollback.
   - If destructive data corruption occurs, initiate point-in-time recovery (PITR) to the snapshot taken prior to deployment.

---

## 6. Health Monitoring & Observability

### Endpoint Specifications

| Path | Probe Type | Failure Action | Expected Response |
|---|---|---|---|
| `/api/v1/health` | **Liveness** | Container restarted by orchestrator | `{"status": "UP", "service": "portfolio-backend"}` (HTTP 200) |
| `/api/v1/health/ready` | **Readiness** | Traffic routed away from container | `{"status": "UP", "database": "UP"}` (HTTP 200) or HTTP 503 |
| `/actuator/health` | **Spring Actuator** | Operational monitoring | Full component health breakdown |

### Log Formatting
Production and UAT containers output structured JSON logs to `stdout`/`stderr` adhering to 12-factor application standards. Do not write log files inside containers.
