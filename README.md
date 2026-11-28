# Personal Portfolio

A personal website for presenting my journey, selected work, writing, experience, and ways to get in touch. The first release focuses on a polished portfolio; the structure is intended to support more personal publishing over time.

## Repository layout

- `frontend/` — React application running with Deno
- `backend/` — Spring Boot API, packaged and run with Docker
- `contracts/` — API contract shared by frontend and backend
- `docs/` — architecture and developer documentation
- `.planning/` — product context, requirements, research, decisions, and roadmap
- `.agents/` — portable instructions, skills, and handoff conventions for AI agents

## Getting Started & Documentation

- **Team Onboarding & Getting Started:** Follow the [Developer Getting Started Guide](docs/development-setup.md) for local prerequisites, setting up `infra/.env`, running Spring Boot locally or via Docker Compose, and testing health probes.
- **UAT & Production Deployment:** Read the [UAT and Production Deployment Guide](docs/deployment/uat-prod-deployment-guide.md) for environment matrices, secret management, reverse proxy topology, and zero-downtime release pipelines.
- **Git & Branching Workflow:** Review [Git Workflow](docs/development/git-workflow.md) and [.agents/rules/git-workflow.md](.agents/rules/git-workflow.md) for branch naming conventions (`git switch`), PR merges (`--no-ff`), and tagging policies.
- **Application Delivery Model:** See [Monorepo Application Delivery](docs/deployment/application-delivery.md) for container build boundaries and CI promotion strategies.
- **Backend Architecture & Conventions:** See [Backend Architecture](docs/architecture/backend.md) and [Backend Conventions](docs/api/backend-conventions.md).
- **Design System & Figma:** Review [Design System and Agent Access](docs/design/design-system-and-agent-access.md).
