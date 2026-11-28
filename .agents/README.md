# Shared agent workspace

The repository is the durable shared memory between agents. Keep project truth in `.planning/`, `docs/`, and `contracts/`; this directory holds reusable agent procedures and handoff conventions.

- `skills/` — project-specific repeatable procedures
- `workflows/` — checklists for planning, implementation, and review
- `memory/` — concise, evidence-backed lessons that are useful across tasks

Keep this content portable and free of credentials. Configure MCP servers locally or through safe project configuration, and document their purpose and setup without committing tokens.

## Shared memory integration

- [Shared-memory setup and policy](../docs/agents/shared-memory.md) describes the canonical source-of-truth order, free/local GitMem option, MCP client setup, and privacy controls.
- `.agents/mcp_config.json` is an Antigravity workspace MCP configuration for the optional local GitMem server; install the CLI before enabling it in an agent client.
- Git-tracked `.planning/`, `docs/`, and `contracts/` remain authoritative when retrieved agent memory disagrees.

## Shared skills

- `skills/deno/` — Deno-authored runtime, package, permission, and toolchain guidance pinned in `skills-lock.json`.
- `skills/portfolio-react-deno/` — repository-specific React/Deno route, SSR, API, security, accessibility, CI, and delivery conventions.
- Docker foundation/build/Compose and Microsoft PostgreSQL skills support backend and infrastructure work; these are indexed in `infra/README.md` and pinned in the root skills lock.

Compatible agents should read the shared root `AGENTS.md` and discover `.agents/skills/`. Skills guide repeatable work; `.planning/` and `docs/` remain the authority for product and architecture decisions.
