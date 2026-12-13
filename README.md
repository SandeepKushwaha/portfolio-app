# Personal Portfolio & Content Management System

A production-ready personal portfolio application presenting journey, selected work, technical writing, career milestones, and read-only contact channels. Built with an enterprise-grade Spring Boot 3.4 REST API & CMS backend, PostgreSQL 18, and an upcoming React 19 / Deno 2 Server-Side Rendered (SSR) frontend.

---

## 1. System Architecture Overview

```mermaid
flowchart TD
    subgraph Clients["Clients & Visitors"]
        V["Public Visitor Browser"]
        O["Owner Admin Browser"]
    end

    subgraph Ingress["Edge & Routing Layer"]
        EDGE["Edge / Ingress Reverse Proxy\n(Port 443 / Port 8080)"]
    end

    subgraph FrontendApp["Frontend Service (frontend/)"]
        DENO["Deno 2 Runtime"]
        SSR["React 19 SSR Engine"]
        API_CLIENT["OpenAPI Typed Client"]
        DENO --> SSR --> API_CLIENT
    end

    subgraph BackendApp["Backend Service (backend/)"]
        SPRING["Spring Boot 3.4.3 (Java 21 LTS)\nPackage: dev.kushwaha.sandeep.portfolio.app"]
        SEC["Spring Security Filter Chain\n(BCrypt, Session Fixation, SPA CSRF)"]
        PUB_CTRL["Public Content Controller\n(/api/v1/public/**)"]
        ADM_CTRL["Admin CMS Controller\n(/api/v1/admin/**)"]
        AUTH_CTRL["Auth Controller\n(/api/v1/auth/**)"]
        SVC["ContentService & AuthService"]
        FLYWAY["Flyway Schema Migrations\n(V1 Schema, V2 UUID Migration)"]

        SPRING --> SEC
        SEC --> PUB_CTRL
        SEC --> ADM_CTRL
        SEC --> AUTH_CTRL
        PUB_CTRL --> SVC
        ADM_CTRL --> SVC
        AUTH_CTRL --> SVC
        SPRING --> FLYWAY
    end

    subgraph Database["Persistence Layer (infra/)"]
        PG[("PostgreSQL 18 Database\n'portfolio-sandeep'\nUUID Keys & JSONB Payloads")]
        YAML_RES["contact/contact.yaml\n(Version-Controlled Read-Only Contact)"]
    end

    subgraph Contracts["Authoritative Contract"]
        OAS["contracts/openapi.yaml\n(OpenAPI 3.1 Contract Linted with Redocly)"]
    end

    subgraph Tooling["Multi-Agent Workspace & CI"]
        GHA["GitHub Actions CI (.github/workflows/ci.yml)"]
        AGENTS["Coding Agents (Antigravity, Codex, GSD Planner)"]
    end

    V -->|GET / | EDGE
    O -->|GET /admin | EDGE
    EDGE -->|/*| FrontendApp
    EDGE -->|/api/*| BackendApp
    API_CLIENT -.->|Conforms to| OAS
    BackendApp -.->|Implements| OAS
    SVC --> PG
    SVC --> YAML_RES
    FLYWAY --> PG
    GHA --> BackendApp
    GHA --> OAS
    AGENTS <--> BackendApp
```

---

## 2. Project Roadmap & Milestone Progress

```mermaid
flowchart LR
    classDef done fill:#d4edda,stroke:#28a745,stroke-width:2px;
    classDef current fill:#cce5ff,stroke:#004085,stroke-width:3px;
    classDef future fill:#f8f9fa,stroke:#6c757d,stroke-width:1px,stroke-dasharray: 5 5;

    P1["Phase 01\nFoundation\n[COMPLETE]"]:::done --> P2["Phase 02\nPlatform & Decisions\n[COMPLETE]"]:::done
    P2 --> P3["Phase 03\nBackend Service\n[COMPLETE]"]:::done
    P3 --> P4["Phase 04\nFrontend Integration\n[COMPLETE]"]:::done
    P4 --> P5["Phase 05\nPortfolio Experience\n[ACTIVE]"]:::current
    P5 --> P6["Phase 06\nQuality & Launch\n[PLANNED]"]:::future
```

| Phase | Description | Status | Milestone Tag |
|---|---|---|---|
| **Phase 01: Foundation** | Monorepo layout, requirements, technology boundaries, GSD working agreements. | **COMPLETE** | `phase-01-foundation-complete` |
| **Phase 02: Platform & Decisions** | Architecture decisions, OpenAPI 3.1 contract, threat model, PostgreSQL schema design. | **COMPLETE** | `phase-02-backend-platform-complete` |
| **Phase 03: Backend Service** | Spring Boot 3.4.3 backend, PostgreSQL 18 with UUID primary keys (`dev.kushwaha.sandeep.portfolio.app`), Spring Security session/CSRF, public read APIs, admin CMS lifecycle, multi-stage non-root container (UID 10001), local recovery (`pg_dump`/`pg_restore`), and GitHub Actions CI. | **COMPLETE** | `phase-03-backend-service-complete` |
| **Phase 04: Frontend Integration** | React 19 + Deno 2 SSR application, OpenAPI typed client, public routes, owner CMS dashboard. | **COMPLETE** | `phase-04-frontend-integration-complete` |
| **Phase 05: Portfolio Experience** | Responsive UI, Tailwind CSS v4, multi-theme tokens, Three.js 3D backdrop, Motion primitives, shared composites, journey/timeline, project showcases, markdown articles. | **ACTIVE** (Plans `05-01`, `05-02` Complete) | `phase-05-portfolio-experience-complete` |
| **Phase 06: Quality & Launch** | Hosting selection (gated), automated recovery, staging verification, production release. | **PLANNED** | `phase-06-quality-launch-complete` |

---

## 3. Repository Layout

- `backend/` — Spring Boot 3.4.3 REST API and CMS application (Java 21 LTS, Flyway, Testcontainers).
- `frontend/` — React application running with the Deno runtime (SSR and interactive client).
- `contracts/` — Authoritative OpenAPI 3.1 contract (`contracts/openapi.yaml`) shared between frontend and backend.
- `infra/` — Docker Compose configuration, health-gated multi-service setup, and local environment templates.
- `docs/` — Architecture specifications, Git workflows, deployment guides, and developer documentation.
- `.planning/` — Product context, requirements, phase execution plans, and architectural decision records (ADRs).
- `.agents/` — Instructions, rules, skills, and shared memory conventions for AI coding agents.

---

## 4. Documentation Quick Links

- **🚀 Local Run Guide (Start the App):** Read the [Local Run Guide](docs/development/local-run-guide.md) for the 1-minute quick start via Docker Desktop, IntelliJ IDEA, or PowerShell.
- **Team Onboarding & Development Setup:** Follow the [Developer Getting Started Guide](docs/development-setup.md) for full workstation prerequisites, environment settings, and team conventions.
- **UAT & Production Deployment:** Read the [UAT and Production Deployment Guide](docs/deployment/uat-prod-deployment-guide.md) for environment matrices, secret management, reverse proxy topology, and zero-downtime release pipelines.
- **Git & Branching Workflow:** Review [Git Workflow](docs/development/git-workflow.md) and [.agents/rules/git-workflow.md](.agents/rules/git-workflow.md) for branch naming conventions (`git switch`), PR merges (`--no-ff`), rebase policy, and tagging.
- **Application Delivery Model:** See [Monorepo Application Delivery](docs/deployment/application-delivery.md) for container build boundaries and CI promotion strategies.
- **Backend Architecture & Conventions:** See [Backend Architecture](docs/architecture/backend.md) and [Backend Conventions](docs/api/backend-conventions.md).
- **Frontend Architecture:** See [Frontend Architecture](docs/architecture/frontend.md).
- **Design System & Figma:** Review [Design System and Agent Access](docs/design/design-system-and-agent-access.md).
