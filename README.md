# Personal Portfolio

A personal website for presenting my journey, selected work, writing, experience, and ways to get in touch. The first release focuses on a polished portfolio; the structure is intended to support more personal publishing over time.

## Repository layout

- `frontend/` — React application running with Deno
- `backend/` — Spring Boot API, packaged and run with Docker
- `contracts/` — API contract shared by frontend and backend
- `docs/` — architecture and developer documentation
- `.planning/` — product context, requirements, research, decisions, and roadmap
- `.agents/` — portable instructions, skills, and handoff conventions for AI agents

See [getting started](docs/development-setup.md) for the intended local workflow, [application delivery model](docs/deployment/application-delivery.md) for the single-Git/two-application CI and container strategy, and [Git workflow](docs/development/git-workflow.md) for phase/task branches, rebase/merge rules, fixes, hotfixes, and tags. Phases 1–2 establish the repo and backend design; implementation proceeds from Phase 3 according to the roadmap.
