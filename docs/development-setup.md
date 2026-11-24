# Development setup

The application services have not been scaffolded yet. Phase 2 will establish exact runtime versions and commands.

Planned service boundaries:

- `frontend/`: React UI, run and managed with Deno.
- `backend/`: Spring Boot HTTP API, packaged as a Docker image.
- `contracts/openapi.yaml`: API behavior shared by both services.
- `infra/`: whole-application local orchestration and deployment configuration.

Once the scaffold exists, document prerequisites, environment variables, start/stop commands, and troubleshooting here. Never commit real secrets; provide a sanitized `.env.example` if configuration is needed.
