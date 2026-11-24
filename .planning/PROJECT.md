# Project: Personal Portfolio

## Vision

Create a fast, accessible personal website that makes it easy for visitors to understand who I am, follow my journey, explore selected work and writing, and contact me. Start with a focused portfolio. Keep the information architecture and content model ready to grow into a personal publication covering research, lifestyle, and online opinions.

## Audience and value

- Recruiters and potential collaborators need a quick view of experience, skills, and evidence of work.
- People who encounter my writing or projects need a stable home for context and updates.
- Visitors should be able to find relevant information and contact details with little friction.

## Initial product boundaries

The first release is a public, mostly read-only website with an owner-maintained content source. It includes a home/intro, about/journey, experience, selected projects/work, blog or writing index and article pages, and contact information or a contact path. Do not assume a public account system, comments, social feed, or elaborate content-management UI is needed for the first release.

## Growth direction

Later releases may add research notes, lifestyle writing, opinions, topic pages, subscriptions, or richer publishing workflows. Treat these as future possibilities, not first-release commitments. Prefer content types and URLs that can expand without changing the core portfolio identity.

## Technical direction

- Frontend: React application using Deno for runtime, tasks, and dependency management.
- Backend: Spring Boot service, containerized with Docker.
- Repository: monorepo with independently buildable/deployable `frontend/` and `backend/` folders.
- API: documented shared contract under `contracts/`; avoid frontend/backend assumptions that exist only in one codebase.
- Operations: local development and production deployment should be container-friendly, with secrets supplied outside version control.

## Open product questions

- Personal name/brand, visual direction, and domain
- Which projects, roles, achievements, and writing are ready for launch
- Whether the first content source is static files, a database-backed API, or a hybrid
- Whether the contact path should be a mail link, form, or both
- Hosting, analytics, privacy, and search requirements
