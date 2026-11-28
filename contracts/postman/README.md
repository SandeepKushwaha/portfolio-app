# Portfolio Backend API Postman Collection

This directory contains the automated Postman Collection for the Portfolio Application backend service, generated directly from the authoritative OpenAPI 3.1 contract (`contracts/openapi.yaml`).

## Files

- `portfolio-backend.postman_collection.json`: The complete, version-controlled Postman collection.
- `README.md`: Usage guide, environment variable definitions, CSRF flow, and synchronization workflows.

---

## Architecture & Sync Workflow

The OpenAPI contract serves as the single source of truth across Spring Boot backend controllers, React/Deno frontend client types, and Postman API testing collections.

```mermaid
flowchart TD
    subgraph Contract["Authoritative Contract"]
        OAS["contracts/openapi.yaml<br/>(OpenAPI 3.1)"]
    end

    subgraph Automation["Generation & Sync Scripts"]
        SyncScript["scripts/sync-postman.ts<br/>(openapi-to-postmanv2)"]
        FESync["frontend: deno task openapi:generate"]
    end

    subgraph Targets["Generated Artifacts"]
        PostmanCol["contracts/postman/<br/>portfolio-backend.postman_collection.json"]
        TSContract["frontend/app/api/openapi.d.ts"]
    end

    subgraph CI["Continuous Integration (GitHub Actions)"]
        Linter["Redocly CLI Lint"]
        DiffCheck["git diff --exit-code contracts/postman/"]
    end

    OAS -->|npm:openapi-to-postmanv2| SyncScript
    SyncScript --> PostmanCol
    OAS -->|npm:openapi-typescript| FESync
    FESync --> TSContract

    OAS --> Linter
    PostmanCol --> DiffCheck
```

---

## Quick Start & Import

### 1. Import into Postman
1. Open **Postman** (Desktop application or Web client).
2. Click **Import** (top left).
3. Drag & drop or browse to `contracts/postman/portfolio-backend.postman_collection.json`.
4. Click **Import**. The collection `Portfolio Backend API` will appear in your workspace.

### 2. Collection Variables

The collection comes pre-configured with the following collection variables:

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `baseUrl` | `http://localhost:8080` | Root URL of the backend service (or `http://localhost:8080` in local Docker compose) |
| `csrfToken` | *(Dynamic)* | Captured automatically by `GET /api/v1/auth/csrf` |
| `csrfHeaderName` | `X-CSRF-TOKEN` | Standard Spring Security CSRF header name |
| `ownerEmail` | `owner@example.com` | Default admin email for `/api/v1/auth/login` |
| `ownerPassword` | `ChangeMe123!` | Default admin password for `/api/v1/auth/login` |

You may override these in a Postman Environment if running against staging or production environments.

---

## Authentication & CSRF Workflow

The backend uses cookie-based session authentication with Spring Security and Cookie-to-Header CSRF protection.

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Postman / Client
    participant API as Portfolio Backend (/api/v1)

    Note over Dev,API: Step 1: Obtain CSRF Token
    Dev->>API: GET /api/v1/auth/csrf
    API-->>Dev: 200 OK { "token": "...", "headerName": "X-CSRF-TOKEN" }
    Note over Dev: Postman Test Script automatically executes:<br/>pm.collectionVariables.set('csrfToken', data.token)

    Note over Dev,API: Step 2: Authenticate (Login)
    Dev->>API: POST /api/v1/auth/login<br/>Header: X-CSRF-TOKEN: {{csrfToken}}<br/>Body: { "email": "{{ownerEmail}}", "password": "{{ownerPassword}}" }
    API-->>Dev: 200 OK (Set-Cookie: JSESSIONID=...)

    Note over Dev,API: Step 3: Call Protected CMS Endpoints
    Dev->>API: POST /api/v1/cms/projects<br/>Header: X-CSRF-TOKEN: {{csrfToken}}<br/>Cookie: JSESSIONID=...<br/>Body: { "title": "New Project", ... }
    API-->>Dev: 201 Created
```

### Automated CSRF Capture in Postman
- Endpoint `GET /api/v1/auth/csrf` includes an automated Tests script:
  ```javascript
  const data = pm.response.json();
  if (data && data.token) {
      pm.collectionVariables.set('csrfToken', data.token);
      console.log('CSRF Token updated:', data.token);
  }
  ```
- Every mutating request (`POST`, `PUT`, `DELETE`, `PATCH`) in the collection is pre-configured with the header:
  ```
  X-CSRF-TOKEN: {{csrfToken}}
  ```

---

## Endpoints Overview

The collection is organized into four tag-based folders:

1. **Health (`/api/v1/health`)**:
   - `GET /api/v1/health`: Liveness probe.
   - `GET /api/v1/health/ready`: Readiness probe (verifies database connectivity).
2. **Public (`/api/v1/public`)**:
   - `GET /api/v1/public/profile`: Author information, bio, contact links.
   - `GET /api/v1/public/projects`: List public featured projects.
   - `GET /api/v1/public/projects/:slug`: Detailed project info and architecture details.
   - `GET /api/v1/public/skills`: Public skill matrix and categories.
   - `GET /api/v1/public/experience`: Timeline and work history.
   - `POST /api/v1/public/contact`: Submit contact inquiry.
3. **Authentication (`/api/v1/auth`)**:
   - `GET /api/v1/auth/csrf`: CSRF token lookup.
   - `POST /api/v1/auth/login`: Admin login.
   - `POST /api/v1/auth/logout`: Admin logout.
   - `GET /api/v1/auth/me`: Current session profile check.
4. **CMS (`/api/v1/cms`)**:
   - Profile management (`GET`, `PUT /api/v1/cms/profile`).
   - Project administration (`GET`, `POST /api/v1/cms/projects`, `PUT`, `DELETE /api/v1/cms/projects/:id`).
   - Experience administration (`GET`, `POST /api/v1/cms/experience`, `PUT`, `DELETE /api/v1/cms/experience/:id`).
   - Skills administration (`GET`, `POST /api/v1/cms/skills`, `PUT`, `DELETE /api/v1/cms/skills/:id`).

---

## Developer & Agent Workflow: Synchronizing Changes

Whenever any backend API route is added, updated, or removed:

1. **Update the contract**: Edit `contracts/openapi.yaml`.
2. **Run the synchronization script**:
   - From repo root:
     ```bash
     deno run -A scripts/sync-postman.ts
     ```
     Or use the helper scripts:
     - PowerShell: `.\scripts\sync-postman.ps1`
     - Bash: `./scripts/sync-postman.sh`
   - Or from `frontend/`:
     ```bash
     deno task postman:sync
     ```
3. **Continuous Integration**:
   GitHub Actions workflow `.github/workflows/ci.yml` validates contract integrity on every PR and push:
   ```yaml
   - name: Verify Postman Collection Sync
     run: |
       deno run -A scripts/sync-postman.ts
       git diff --exit-code contracts/postman/
   ```
   If changes to `contracts/openapi.yaml` are committed without running the sync script, the CI build will fail with a diff alert.
