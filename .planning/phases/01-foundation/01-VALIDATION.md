# Phase 1 Validation Map — Product and Technical Foundation

**Scope:** Documentation and repository foundation only; no application source is expected in this phase.  
**Nyquist:** Enabled by `.planning/config.json`.  
**Purpose:** Connect BASE-01/BASE-02 to concrete evidence. No application test framework or Wave 0 test install is needed.

## Requirements to evidence

| Requirement | Behavior to prove | Check | Evidence / pass condition |
|-------------|------------------|-------|--------------------------|
| BASE-01 | Top-level repo documents distinct backend, frontend, API contract, docs, infrastructure, planning, and shared-agent areas. | Inspect root directory listing and `README.md` layout. | `backend/`, `frontend/`, `contracts/`, `docs/`, `infra/`, `.planning/`, `.agents/` exist and README maps their roles. |
| BASE-01 | Backend and frontend remain independent application boundaries. | Inspect `backend/README.md` and `frontend/README.md`; check Phase 1 plan does not require source scaffolds. | Each README identifies its own stack/boundary; Phase 1 adds no implementation source. |
| BASE-02 | Project goals, requirements, roadmap, current state, and shared agent instructions are tracked. | Confirm required files exist and are in Git's tracked or staged inventory. | `.planning/PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md`, and root `AGENTS.md` exist and are not excluded by ignore rules. |
| BASE-02 | Another agent can locate authoritative context without this chat. | Follow `AGENTS.md` reading order and links; inspect `.agents/README.md` and README. | Instructions lead to project/state/requirements/roadmap and shared docs; no critical decision depends only on chat memory. |
| BASE-02 | Shared agent setup is credential-free. | Scan committed agent/MCP/config examples for token/password/private-key values and machine-specific paths. | Only harmless placeholders and setup guidance are tracked; no live secrets or machine-specific credentials. |
| BASE-02 | Git workflow protects contributors and supports handoff. | Review `AGENTS.md`, Git workflow doc and current status/diff. | Workflow requires status inspection, task branch, diff review, reviewable commits; shared/unrelated edits are preserved. |

## Validation commands

Run from repository root when verifying the foundation:

```powershell
git status --short
git ls-files README.md AGENTS.md .planning/PROJECT.md .planning/REQUIREMENTS.md .planning/ROADMAP.md .planning/STATE.md .agents/README.md backend/README.md frontend/README.md contracts/README.md docs/development-setup.md infra/README.md
Get-ChildItem -Force -Directory | Select-Object -ExpandProperty Name
```

These commands are evidence checks, not application tests. Review the output manually against the requirement table. Before claiming BASE-02 complete, ensure the artifacts are committed (or staged for the intended foundation commit) and no untracked required files are omitted.

## Plan gaps to watch

- The Phase 1 plan's file list should match the actual root structure and README map.
- Keep application scaffolding out of Phase 1; service and UI readiness are separate phases.
- If the plan claims agent portability, verify the same tracked `AGENTS.md` and `.agents/` pointers are usable without Codex-only files or credentials.
- If the dedicated Git workflow document is missing or does not define branch prefixes, merge/rebase safety, fix/hotfix bases, and tag gates, treat that as an explicit foundation documentation gap before accepting the “shared Git conventions” outcome.
