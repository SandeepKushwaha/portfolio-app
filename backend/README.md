# Backend

Planned: Spring Boot servlet API and owner-only CMS backed by PostgreSQL. The service implementation is Phase 3; follow `.planning/phases/03-backend-service/03-01-PLAN.md` and read `docs/architecture/backend.md` before adding API endpoints.

The service will expose anonymous published-content reads and authenticated owner CMS routes. It uses app-managed email/password with a server-side session in v1. Local startup is orchestrated from `infra/compose.yaml`; actual commands will be documented here when implemented.
