# Instructions for AI coding agents

This repository is the shared source of truth across coding agents. Read these files before making project-level decisions:

1. `.planning/PROJECT.md` and `.planning/STATE.md`
2. `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md`
3. Relevant files in `docs/`, `contracts/`, and the target application

## Working agreements

- Keep the Spring Boot service in `backend/` and the React/Deno app in `frontend/`.
- Keep API changes reflected in `contracts/` and document compatibility implications.
- Treat the current portfolio scope as the first release. Design content and navigation so later personal publishing sections can be added without turning the first release into a generic CMS.
- Record durable product or architecture decisions in `.planning/decisions/`.
- For every major feature, fix, hotfix, release, or development milestone, use Git deliberately: inspect status, work on a task-appropriate branch, review the diff, and commit in reviewable units when implementation is complete. Never overwrite or discard another contributor's changes.
- Update `.planning/STATE.md` when completing a phase or changing the next step, so another agent can resume from the same point.
- Keep credentials and machine-specific settings out of Git. Do not put secrets in agent memory, prompts, or committed MCP configuration.
- Prefer small, reviewable changes. Explain assumptions when personal content or behavior has not yet been specified.

## Agent interoperability

Use this file as the shared baseline. Antigravity discovers this `AGENTS.md` and `.agents/rules/`; other tools should link to these shared instructions rather than fork project decisions. Skills under `.agents/skills/` should describe repeatable project workflows, not replace the requirements or roadmap.
