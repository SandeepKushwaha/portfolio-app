# Instructions for AI coding agents

This repository is the shared source of truth across coding agents. Read these files before making project-level decisions:

1. `.planning/PROJECT.md` and `.planning/STATE.md`
2. `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md`
3. Relevant files in `docs/`, `contracts/`, and the target application

## Working agreements

- Keep the Spring Boot service in `backend/` and the React/Deno app in `frontend/`.
- **API-to-Postman sync (all agents):** `contracts/openapi.yaml` is the source of truth. For every API endpoint or request/response/auth behavior change, update the contract, then run `deno run -A scripts/sync-postman.ts` from the repository root (or `deno task postman:sync` from `frontend/`). Review and commit `contracts/postman/portfolio-backend.postman_collection.json` in the same change as the contract and implementation. Do not hand-edit the generated collection; change the OpenAPI contract or sync generator instead. CI runs the same sync and fails if the checked-in collection is stale. This applies to Codex, Antigravity, Claude Code, GSD, and other contributors.
- Before implementing API endpoints, read and review `docs/architecture/backend.md`, `docs/api/backend-conventions.md`, the OpenAPI contract, and the security model. The architecture/flow documentation must be agreed before endpoint implementation begins.
- Before frontend route/API implementation, read `docs/architecture/frontend.md`, `frontend/README.md`, `docs/design/design-system-and-agent-access.md`, the shared OpenAPI contract, the relevant Phase 4/5 plan, and `.agents/skills/portfolio-react-deno/SKILL.md`; update docs when a selected framework/runtime changes the planned flow.
- Treat the current portfolio scope as the first release. Design content and navigation so later personal publishing sections can be added without turning the first release into a generic CMS.
- Record durable product or architecture decisions in `.planning/decisions/`.
- **MANDATORY Specialist GSD Agent Auto-Delegation:** All AI coding agents (Antigravity, Codex, GSD, Claude Code, etc.) MUST automatically invoke specialized GSD subagents for side tasks across the software lifecycle to enhance quality, security, and planning rigor without waiting for manual user prompting:
  - **Planning & UI Research:** Auto-invoke `gsd-planner`, `gsd-ui-researcher`, and `gsd-phase-researcher` to draft task plans, UI design contracts (`UI-SPEC.md`), and explore tech stacks before implementing features.
  - **Workers & Execution:** Leverage `gsd-executor` or isolated worker subagents for wave-based atomic execution with deviation handling.
  - **Quality & Code Review:** Auto-invoke `gsd-code-reviewer` and `gsd-ui-checker` to inspect diffs, audit accessibility, and enforce quality contracts before PR creation.
  - **Testing & Goal Verification:** Auto-invoke `gsd-verifier` and `gsd-dom-verifier` to verify that phases and plans deliver verifiable business requirements and UI acceptance criteria.
  - **Debugging & Diagnostics:** Auto-invoke `gsd-debugger` and `gsd-debug-session-manager` for scientific bug reproduction, root-cause analysis, and regression testing.
- **MANDATORY Skill Discovery (`/find-skills`):** Before executing any new plan or phase that introduces unfamiliar libraries, frameworks, or workflows, AI agents MUST check installed skills and run `npx skills find <query>` (per `find-skills`) to discover and install relevant high-trust skills (`tanstack-query`, `tanstack-store`, `shadcn`, etc.) so execution follows current best practices.
- **MANDATORY Issue-Driven Development (IDD) Workflow:** Before writing code for any bug, defect, feature, or enhancement, always create a GitHub Issue first (or link an existing open issue) using the repository's issue templates (`.github/ISSUE_TEMPLATE/`). The GitHub Issue serves as the single source of truth for problem reproduction, logs, scope, and acceptance criteria. Name branches linking back to the issue (`codex/issue-<number>-<scope>` or `codex/fix/issue-<number>-<scope>`), and ensure the Pull Request description includes GitHub auto-closing keywords (`Fixes #<number>` for bugs, `Closes #<number>` for features) so issues are automatically resolved when PRs merge with green automated CI checks.
- For every major feature, fix, hotfix, release, or development milestone, use Git deliberately: inspect status, work on a task-appropriate branch, review the diff, and commit in reviewable units when implementation is complete. Follow `docs/development/git-workflow.md`, [docs/agents/git-phase-prompting-guide.md](docs/agents/git-phase-prompting-guide.md), and [docs/agents/github-pr-mr-guide.md](docs/agents/github-pr-mr-guide.md) for phase/task branches, rebase and GitHub Pull Request / Merge Request (PR/MR) rules, label and milestone attachments, fix/hotfix flow, phase milestone tags, and release tags. **MANDATORY:** Never merge branches locally via `git merge` or directly push unreviewed commits to integration branches or `main`. All branch merges into integration branches and `main` MUST proceed via GitHub PR/MR using GitHub CLI (`gh` / `scripts/gh-helper.ps1`) with green automated CI checks before merging. Every PR/MR description MUST embed a visual Mermaid diagram illustrating the architecture or workflow of the change, and corresponding diagrams MUST be updated in `docs/` whenever architectural, routing, data model, or API patterns change. Never overwrite or discard another contributor's changes.
- Update `.planning/STATE.md` when completing a phase or changing the next step, so another agent can resume from the same point.
- Keep credentials and machine-specific settings out of Git. Do not put secrets in agent memory, prompts, or committed MCP configuration.
- Prefer small, reviewable changes. Explain assumptions when personal content or behavior has not yet been specified.
- Coordinate with concurrent coding agents on every repository task, across chats and tools. At task start, inspect the shared Git status/branch, `.planning/STATE.md`, recent commits, and active-agent list when available. Send a concise kickoff to relevant active agents through an available agent-to-agent channel, including scope, owned files, and likely conflicts. Recheck before overlapping edits, commits, or merges; preserve their work and coordinate any shared-file changes.
- The project owner gives standing authorization for direct agent-to-agent coordination messages about this repository's work. Use only channels/tools that are actually available and appropriate. If no direct channel exists, record a concise handoff in `.planning/STATE.md` or the active plan summary; never claim a direct message was sent when it was not. Do not broadcast unrelated work or send messages outside project coordination.
- At meaningful milestones, share status, changed files/commit, verification result, and next owner/action with relevant agents. Keep messages useful rather than sending repetitive progress noise. Follow `.agents/rules/concurrent-agent-coordination.md`.

## Agent interoperability

Use this file as the shared baseline. Antigravity discovers this `AGENTS.md` and `.agents/rules/`; other tools should link to these shared instructions rather than fork project decisions. Skills under `.agents/skills/` should describe repeatable project workflows, not replace the requirements or roadmap.

For optional cross-agent memory, follow [docs/agents/shared-memory.md](docs/agents/shared-memory.md). Treat GitMem as a retrieval aid only: verify recalled claims against code and reviewed project docs, and do not store secrets, private portfolio content, or unreviewed raw transcripts.

Concurrent-agent coordination is a standing repository requirement across prompts and chats. Reuse the shared handoff and message relevant active agents when their channel is available; do not make the owner repeat this instruction.

<API_TASKS>
Before responding to any non-trivial API engineering task — designing, implementing, mocking, testing, monitoring, documenting, or deploying an API or Postman Flow — read `postman/skills/api-engineer/SKILL.md` and follow it. It is the default entry point for API work in this repository. Pure questions and trivial one-line edits do not need it.
</API_TASKS>
