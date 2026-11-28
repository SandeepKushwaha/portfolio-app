# Shared memory for coding agents

## Decision

Use Git-tracked project documents as the source of truth and add **GitMem (`dev-boz/gitmem`) local mode** as an optional memory assistant for Codex, Claude Code, Antigravity, Gemini CLI, and other MCP-capable tools. The workspace MCP entry is in `.agents/mcp_config.json` for Antigravity. It starts the locally installed `gitmem mcp` stdio server.

This is a project-tooling integration. It is not part of the portfolio runtime, backend Docker Compose stack, PostgreSQL schema, or application CI/CD.

The upstream GitMem project is MIT-licensed and its local mode stores memory in a separate `~/.umx` directory, uses local SQLite/FTS search, supports Codex session capture, and does not require an API key. It currently describes itself as alpha; remote/hybrid GitHub governance and provider-backed review are experimental. Review the project status and source before upgrading. [GitMem repository](https://github.com/dev-boz/gitmem)

## Source-of-truth order

1. Implemented code, tests, and the OpenAPI contract describe current behavior.
2. `.planning/`, `docs/`, and `contracts/` hold reviewed project decisions and plans.
3. GitMem is a retrieval aid for prior work; it may be stale, incomplete, or wrong.
4. Chat transcripts and model-generated recollections are not durable project decisions.

When memory conflicts with code or reviewed docs, follow the canonical source and correct or retire the stale memory. Link memory claims to a repository path, commit, or other evidence when possible.

## Free/local setup

Requirements: Python 3.11 or newer and Git. Use an isolated Python tool environment (for example `pipx` or `uv tool`) rather than adding GitMem dependencies to the Spring Boot or Deno applications. The upstream install is currently documented as:

```powershell
python -m pip install git+https://github.com/dev-boz/gitmem.git
gitmem init
gitmem init-project --cwd .
gitmem status --cwd .
gitmem health --cwd .
```

Review the generated `.umx-project` marker before deciding whether to commit it. GitMem keeps memory data outside the project repo by default. Local mode is free of hosted-service fees and API keys; local CPU/disk use still applies. Optional semantic embeddings and remote LLM/reviewer providers are not required and may add compute or API cost.

### Agent connections

The checked-in `.agents/mcp_config.json` configures Antigravity's workspace MCP discovery. Install the CLI first, then restart/reload the MCP server in Antigravity.

For Codex CLI and the Codex desktop/IDE integration, register the same local stdio server in user configuration:

```powershell
codex mcp add gitmem -- gitmem mcp
codex mcp list
```

For Claude Code, add it at project scope:

```powershell
claude mcp add gitmem --scope project -- gitmem mcp
claude mcp list
```

Other MCP-capable clients can use `command: gitmem`, `args: ["mcp"]`. MCP configuration belongs to each client; the shared project config is a discovery example and does not rewrite personal Codex/Claude settings. Antigravity supports workspace MCP config at `.agents/mcp_config.json`; Codex stores MCP registrations in user `config.toml`. [Antigravity MCP configuration](https://antigravity.google/docs/mcp), [Codex MCP setup](https://developers.openai.com/learn/docs-mcp)

## Memory workflow

- At task start, check GitMem for relevant decisions or prior lessons when the MCP server is available. Verify retrieved claims against the source-of-truth files before acting.
- Capture only durable, reusable engineering lessons and unresolved handoff items. Keep product decisions in `.planning/decisions/` and task handoffs in `.planning/STATE.md` or the phase's GSD artifacts.
- Do not store credentials, tokens, private keys, personal contact details, unpublished portfolio content, or raw user/private data in memory.
- Do not auto-import or sync full chat/session transcripts without reviewing redaction and scope. Keep local-mode memory private to the current machine unless the owner deliberately configures a dedicated, access-controlled memory remote.
- Use explicit capture/review for initial adoption. Do not run model-driven consolidation/pruning automatically until its output has been inspected and the memory backup/rollback path is understood.
- If several agents edit shared memory, treat updates like code: inspect the diff, resolve conflicts, and preserve provenance. Do not commit machine-local indexes or private memory into this application repository.

## Alternatives and fit

| Tool | Best fit here | Cost and caveats |
| --- | --- | --- |
| **GitMem (`dev-boz/gitmem`)** — selected optional agent-memory layer | Git-native project/user facts and local MCP; the upstream documents Codex capture and MCP support across multiple coding agents. | MIT/local mode; no required API key or hosted service. Alpha; GitHub remote/hybrid governance is experimental. |
| **GitMem (`gitmem.ai`, `gitmem-dev/gitmem`)** | Lightweight MCP memory emphasizing scars, wins, decisions, and session continuity. | Separate project with the same name; local-first MIT setup. Its hosted Pro tier is optional. Do not configure alongside the selected GitMem server until a comparison shows a concrete need. [Docs](https://gitmem.ai/docs/) |
| **Mem0 OSS** | Future portfolio product features that need user/agent-specific semantic memory behind an application API. | Self-hostable open-source engine, but the documented defaults call OpenAI models and its server includes a Docker stack with PostgreSQL/pgvector. “Open source” does not guarantee zero model or hosting cost. Keep it out of the coding-agent setup unless there is a separate product requirement. [OSS overview](https://docs.mem0.ai/open-source/overview) |

Do not run multiple overlapping memory servers by default. Re-evaluate tools after local adoption with a small retrieval/forgetting/conflict-resolution exercise and check current maintenance, client compatibility, privacy behavior, and license.
