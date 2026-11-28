# ADR 0003: Local PostgreSQL database name and version

- **Status:** Accepted
- **Date:** 2026-11-28
- **Decision owners:** Product owner

## Context

Local setup currently uses PostgreSQL 18 and the default database name `portfolio_db`. The owner has PostgreSQL 17 and 18 installed locally and requested a dedicated `portfolio-sandeep` database, using the newest installed major version.

## Decision

- Use PostgreSQL 18 (`postgres:18-alpine`) for local Compose and PostgreSQL integration tests because it is the newest major installed locally.
- Use a dedicated application database named `portfolio-sandeep` in both native and Docker-based local development.
- Create the database before starting the backend. Flyway owns application table creation and all later schema changes; do not create application tables manually.
- Use `infra/scripts/initialize-local-database.ps1` for an idempotent Docker setup, including volumes initialized before this database name was selected.
- PostgreSQL 19 was released upstream on 2026-11-19, but is not selected until it is installed locally and the project deliberately updates its tested image/version.

## Consequences

- `infra/.env.example`, Compose defaults, Spring datasource defaults, and local guides use `portfolio-sandeep`.
- Native PostgreSQL 18 connects on the configured local port; PostgreSQL 17 remains installed but is not used for this app.
- Flyway applies the current content and owner schema after the database exists, and future tables are added in versioned migrations.
- The existing PostgreSQL data volume is preserved; the initialization script creates the new database inside it without dropping the old database.

## References

- [PostgreSQL supported versions](https://www.postgresql.org/support/versioning/)
- [PostgreSQL 19 release announcement](https://www.postgresql.org/about/news/postgresql-19-released-3449/)
