---
trigger: always_on
---

# Git Branching, Switch/Merge, and Multi-Agent Planning Rules

For every prompt/chat, use the standing coordination protocol in [concurrent-agent-coordination.md](concurrent-agent-coordination.md). Coordinate with relevant active agents before overlapping edits, and use `.planning/STATE.md` as the shared fallback handoff when direct messaging is unavailable.

## 1. Branching Commands Policy
- **Branch switching and creation:** Always use `git switch` and `git switch -c <branch-name>`. Do not use legacy `git checkout`.
- **Branch merging:** Use `git merge` (specifically `git merge --no-ff` when merging phase integration branches into `main`) as specified in [docs/development/git-workflow.md](../../docs/development/git-workflow.md) and [docs/agents/git-phase-prompting-guide.md](../../docs/agents/git-phase-prompting-guide.md).
- **Clean state verification:** Before switching branches, always run `git status` to verify there are no uncommitted or untracked conflicting changes.

## 2. Deep Research & GSD Multi-Agent Interoperability
- **Autonomous Prompting Protocol:** Agents should follow [docs/agents/git-phase-prompting-guide.md](../../docs/agents/git-phase-prompting-guide.md) for meta-prompts and automated branch discovery.
- **Branch naming convention:**
  - Feature / phase integration branches: `codex/phase-<nn>-<scope>` (e.g., `codex/phase-03-backend-service`, `codex/phase-04-frontend-integration`, `codex/phase-05-portfolio-experience`).
  - Sequential task branches: `codex/phase-<nn>/plan-<nn>-<scope>`.
  - Fixes: `codex/fix/<area>-<scope>`.
- **State handoff:** Ensure `.planning/STATE.md` is updated at phase and plan boundaries so any AI agent (Antigravity, Codex, GSD, Claude Code) can seamlessly resume work from the exact same point.
- **Contract and decision boundaries:**
  - `contracts/openapi.yaml` remains the authoritative contract between Spring Boot backend and React/Deno frontend.
  - Durable architecture decisions must be recorded in `.planning/decisions/`.
- **Atomic reviewable commits:** Commit work in reviewable units corresponding to each plan task using conventional commit messages (`feat(...)`, `fix(...)`, `docs(...)`).
