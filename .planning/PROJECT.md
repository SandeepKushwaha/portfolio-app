# Project: Personal Portfolio

## Vision

Create a fast, accessible personal website that makes it easy for visitors to understand who I am, follow my journey, explore selected work and writing, and contact me. Start with a focused portfolio. Keep the information architecture and content model ready to grow into a personal publication covering research, lifestyle, and online opinions.

## Audience and value

- Recruiters and potential collaborators need a quick view of experience, skills, and evidence of work.
- People who encounter my writing or projects need a stable home for context and updates.
- Visitors should be able to find relevant information and contact details with little friction.

## Initial product boundaries

The first release includes public pages for home/intro, about/journey, experience, selected projects/work, blog or writing index and article pages, and contact information. The owner also needs a private login-protected CMS to create and manage portfolio content. There is no public registration, visitor account, comments, or social feed in v1.

## Growth direction

Later releases may add research notes, lifestyle writing, opinions, topic pages, subscriptions, or richer publishing workflows. Treat these as future possibilities, not first-release commitments. Prefer content types and URLs that can expand without changing the core portfolio identity.

## Technical direction

- Frontend: React application using Deno for runtime, tasks, and dependency management.
- Backend: Spring Boot service, containerized with Docker.
- Persistence: PostgreSQL for CMS-managed portfolio content; local development currently targets PostgreSQL 18 and database `portfolio-sandeep`.
- Content editing: owner-only CMS for blogs, work/projects, experience, and pages; public contact details may be maintained as Markdown/YAML as requested.
- Authentication: private owner login is required for CMS operations. V1 uses app-managed email/password with a server-side session; Google OIDC/JWT is deferred until local success and a multi-user need.
- Repository: monorepo with independently buildable/deployable `frontend/` and `backend/` folders.
- Git and delivery: one root Git repository (no nested app `.git` directories), with independent frontend/backend builds, CI jobs, and production container images; root `infra/` owns shared local orchestration and delivery documents.
- API: documented shared contract under `contracts/`; avoid frontend/backend assumptions that exist only in one codebase.
- Operations: local development and production deployment should be container-friendly, with secrets supplied outside version control.

## Current v1 decisions

- CMS content is stored in PostgreSQL and served through the Spring Boot API; contact details are maintained in Markdown/YAML and read publicly. V1 does not accept contact submissions.
- The owner uses application-managed email/password with a server-side session cookie. There is no public registration. Google sign-in/JWT and assistant/editor users are deferred until local success and a real multi-user need.
- Local backend acceptance must pass before Phase 6 compares hosting options; Phase 6 quality/recovery evidence must also pass before a host is selected.
- The canonical Git branch, merge/rebase, fix/hotfix, milestone tag, and release tag process is documented in docs/development/git-workflow.md.

## Open product questions

- Personal name/brand, visual direction, and domain
- Which projects, roles, achievements, and writing are ready for launch
- Which media assets are ready for launch and where approved public assets should live
- Hosting, analytics, privacy, and search requirements
