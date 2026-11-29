---
trigger: always_on
---

# Git Branching, Switch/Merge, and Multi-Agent Planning Rules

For every prompt/chat, use the standing coordination protocol in [concurrent-agent-coordination.md](concurrent-agent-coordination.md). Coordinate with relevant active agents before overlapping edits, and use `.planning/STATE.md` as the shared fallback handoff when direct messaging is unavailable.

## 1. Branching Commands Policy
- **Issue-Driven Development (IDD) mandate:**
  - Before writing code for any bug, defect, refactor, or feature, always create a GitHub Issue first using `gh issue create` or `.\scripts\gh-helper.ps1 issue create` with the `.github/ISSUE_TEMPLATE/` templates (`bug_report.md` or `feature_request.md`).
  - Attach appropriate labels (`type:bug`, `type:feature`, `scope:*`, `status:in-review`) and assign to the active milestone.
  - The issue establishes the reproducible baseline, test requirements, and scope before any code changes occur.
- **Branch switching and creation:** Always use `git switch` and `git switch -c <branch-name>`. Do not use legacy `git checkout`.
- **Branch merging & GitHub PR/MR workflow:**
  - **MANDATORY GITHUB PR POLICY:** Agents and developers must NEVER perform local `git merge` or directly push commits into integration branches (`codex/phase-*`) or `main`. All merges into integration branches and `main` MUST proceed exclusively via GitHub Pull Requests (PR/MR). Follow [docs/agents/github-pr-mr-guide.md](../../docs/agents/github-pr-mr-guide.md) for required labels (`phase:*`, `scope:*`, `type:*`, `status:*`), milestone assignment, mandatory visual Mermaid diagrams in PR bodies, and continuous documentation sync in `docs/`.
  - Use GitHub CLI (`gh pr create`, `.\scripts\gh-helper.ps1 pr create`, or `./scripts/gh-helper.sh pr create`) to open PRs.
  - **Issue Linking:** The PR description MUST include GitHub auto-closing keywords linking the issue: `Fixes #<issue-number>` (for bugs) or `Closes #<issue-number>` (for features).
  - Task branches must be rebased on top of their target upstream branch (`origin/<target>`) before opening/updating a PR/MR.
  - Merges of phase integration branches into `main` must preserve phase boundaries using merge commits (`gh pr merge <pr> --merge` or `git merge --no-ff`).
  - Automated GitHub Actions CI checks (`.github/workflows/ci.yml`) must pass cleanly before any PR/MR is merged.
  - Once CI checks pass, merge the PR via GitHub (`gh pr merge <pr> --merge`), which automatically closes the linked issue, then switch to the target branch and pull (`git switch <target> && git pull --ff-only`).
- **Clean state verification:** Before switching branches, always run `git status` to verify there are no uncommitted or untracked conflicting changes.

## 2. Deep Research & GSD Multi-Agent Interoperability
- **Autonomous Prompting Protocol:** Agents should follow [docs/agents/git-phase-prompting-guide.md](../../docs/agents/git-phase-prompting-guide.md) for meta-prompts and automated branch discovery.
- **Mandatory GSD Specialist Auto-Delegation:** AI agents must automatically invoke GSD specialized subagents (`gsd-planner`, `gsd-ui-researcher`, `gsd-executor`, `gsd-verifier`, `gsd-dom-verifier`, `gsd-code-reviewer`) for side tasks across planning, execution, verification, and auditing without awaiting manual prompts.
- **Branch naming convention:**
  - Issue-driven task branches: `codex/issue-<number>-<scope>` (e.g., `codex/issue-10-cms-category-limit`).
  - Feature / phase integration branches: `codex/phase-<nn>-<scope>` (e.g., `codex/phase-03-backend-service`, `codex/phase-04-frontend-integration`, `codex/phase-05-portfolio-experience`).
  - Sequential task branches: `codex/phase-<nn>/plan-<nn>-<scope>`.
  - Fixes: `codex/fix/issue-<number>-<scope>` or `codex/fix/<area>-<scope>`.
  - Documentation: `codex/docs/<scope>`.
- **State handoff:** Ensure `.planning/STATE.md` is updated at phase and plan boundaries so any AI agent (Antigravity, Codex, GSD, Claude Code) can seamlessly resume work from the exact same point.
- **Contract and decision boundaries:**
  - `contracts/openapi.yaml` remains the authoritative contract between Spring Boot backend and React/Deno frontend.
  - **Automated Postman synchronization:** Whenever any API endpoint is created, updated, or deprecated in `contracts/openapi.yaml`, run `deno run -A scripts/sync-postman.ts` (or `deno task postman:sync` in `frontend/`) to regenerate `contracts/postman/portfolio-backend.postman_collection.json`. CI verifies sync integrity via `git diff --exit-code contracts/postman/`.
  - Durable architecture decisions must be recorded in `.planning/decisions/`.
- **Atomic reviewable commits:** Commit work in reviewable units corresponding to each plan task using conventional commit messages (`feat(...)`, `fix(...)`, `docs(...)`).
