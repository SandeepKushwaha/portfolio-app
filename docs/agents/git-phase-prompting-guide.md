# AI Agent Guide: Autonomous Git Branching, Phase Management & Merge Protocol

This guide establishes the autonomous protocol for any AI coding agent (Antigravity, OpenAI Codex, Claude Code, Cursor, GSD, Gemini CLI) working in this repository. It provides deterministic prompting instructions and automated state management rules so agents automatically assign, switch, commit, rebase, and merge git branches across project phases without human friction.

**Standing coordination rule:** Every task/chat must follow [`concurrent-agent-coordination.md`](../../.agents/rules/concurrent-agent-coordination.md). The owner authorizes relevant agent-to-agent coordination messages for this repository; when no direct channel is available, use `.planning/STATE.md` and the shared Git history as the handoff.

---

## 1. Quick Meta-Prompt for AI Agents

Paste or inject this prompt block whenever initiating a new coding or planning session with an AI agent:

```markdown
<GIT_AUTONOMOUS_POLICY>
You are an autonomous engineering agent working in this repository. You MUST strictly follow the repository's git workflow defined in docs/development/git-workflow.md and .agents/rules/git-workflow.md:

1. INSPECT FIRST:
   - Check current git branch and status: run `git status` and `git branch --show-current`.
   - Read `.planning/STATE.md` and `.planning/ROADMAP.md` to identify the active phase and next plan.

2. BRANCH SELECTION & SWITCHING:
   - ALWAYS use `git switch` and `git switch -c <branch-name>`. NEVER use legacy `git checkout`.
   - Check if the working tree is clean. If uncommitted changes exist, inspect them and either commit in reviewable units or coordinate with existing state. Never run `git stash drop`, `git reset --hard`, or discard another contributor's work.
   - Automatically assign yourself to the designated phase or task branch:
     * Phase 03 Backend Service: `codex/phase-03-backend-service` (task: `codex/phase-03/plan-<nn>-<scope>`)
     * Phase 04 Frontend Integration: `codex/phase-04-frontend-integration` (task: `codex/phase-04/plan-<nn>-<scope>`)
     * Phase 05 Portfolio Experience: `codex/phase-05-portfolio-experience` (task: `codex/phase-05/plan-<nn>-<scope>`)
     * Phase 06 Quality & Launch: `codex/phase-06-quality-launch` (task: `codex/phase-06/plan-<nn>-<scope>`)
     * Issue-Driven Tasks & Fixes: `codex/issue-<number>-<scope>` and `codex/fix/issue-<number>-<scope>` (or `codex/fix/<area>-<scope>`)

3. ATOMIC COMMITS:
   - Commit completed plan tasks in small, reviewable units with conventional commit messages:
     `feat(<scope>): <description>`, `fix(<scope>): <description>`, `docs(<scope>): <description>`.

4. MERGE & REBASE PROTOCOL:
   - Rebase ONLY private task branches onto their phase integration branch (`git fetch && git rebase origin/<target>`).
   - NEVER run local `git merge` into integration branches (`codex/phase-*`) or `main`. All merges MUST proceed via GitHub Pull Requests (`gh pr create` / `.\scripts\gh-helper.ps1 pr create`) with green CI checks and auto-closing keywords (`Fixes #<num>` / `Closes #<num>`).
   - Merge completed phase PRs into `main` using `gh pr merge <pr> --merge` (preserving `--no-ff` phase boundaries), then create an annotated milestone tag:
     `git tag -a phase-<nn>-<scope>-complete -m "Phase <nn> verified and complete"`.

5. ASYNCHRONOUS MULTI-AGENT & SUBAGENT DELEGATION:
   - Automatically delegate research, planning, UI review, code review, debugging, and verification to specialized GSD subagents (`gsd-phase-researcher`, `gsd-ui-researcher`, `gsd-planner`, `gsd-executor`, `gsd-code-reviewer`, `gsd-ui-checker`, `gsd-verifier`).
   - If a global pre-configured subagent fails to construct due to runtime tool-registry differences, define an equivalent scoped specialist subagent via `define_subagent` (inheriting the active runtime's verified tools) and invoke it asynchronously.
   - Use reactive wakeup (`invoke_subagent`, `send_message`, background tasks) — NEVER poll in tight loops. Assign disjoint file ownership to parallel workers and synchronize via `.planning/STATE.md` and Git commits.

6. HANDOFF SYNCHRONIZATION:
   - Always update `.planning/STATE.md` (Current focus, Completed, Next action) before completing the turn.
</GIT_AUTONOMOUS_POLICY>
```

---

## 2. Phase-to-Branch Mapping Reference

Every AI agent must auto-assign work to the matching branch based on `.planning/ROADMAP.md`:

| Roadmap Phase | Phase Integration Branch | Task Branch Format | Milestone Tag (on `main`) |
| :--- | :--- | :--- | :--- |
| **01 — Foundation** | `codex/phase-01-foundation` | `codex/phase-01/plan-01-<scope>` | `phase-01-foundation-complete` |
| **02 — Backend Delivery** | `codex/phase-02-backend-platform` | `codex/phase-02/plan-<nn>-<scope>` | `phase-02-backend-platform-complete` |
| **03 — Backend Service** | `codex/phase-03-backend-service` | `codex/phase-03/plan-<nn>-<scope>` | `phase-03-backend-service-complete` |
| **04 — Frontend Integration**| `codex/phase-04-frontend-integration`| `codex/phase-04/plan-<nn>-<scope>` | `phase-04-frontend-integration-complete`|
| **05 — Portfolio Experience** | `codex/phase-05-portfolio-experience` | `codex/phase-05/plan-<nn>-<scope>` | `phase-05-portfolio-experience-complete`|
| **06 — Quality & Launch** | `codex/phase-06-quality-launch` | `codex/phase-06/plan-<nn>-<scope>` | `phase-06-quality-launch-complete` |

---

## 3. Autonomous Execution Lifecycle (Agent Action Plan)

```mermaid
flowchart TD
    A["Agent Starts Task"] --> B["Read .planning/STATE.md & ROADMAP.md"]
    B --> C["Run git status & git branch"]
    C --> D{"Clean Tree & On Correct Branch?"}
    D -- "No: Wrong Branch" --> E["git switch -c / git switch <correct-branch>"]
    D -- "No: Uncommitted" --> F["Review diff & commit reviewable units"]
    D -- "Yes" --> G["Execute Plan Tasks"]
    F --> G
    E --> G
    G --> H["Run Verification & Test Suite"]
    H --> I["Commit with Conventional Message\n(feat/fix/docs)"]
    I --> J["Rebase on Upstream:\ngit fetch && git rebase origin/<target>"]
    J --> K["Push to Origin & Open GitHub PR/MR"]
    K --> L["GitHub Actions CI Validates (.github/workflows/ci.yml)"]
    L --> M{"Scope Complete?"}
    M -- "Plan Task Complete" --> N["Merge PR/MR to Phase Branch\nUpdate .planning/STATE.md"]
    M -- "Whole Phase Complete" --> O["Merge Phase PR/MR to main with --no-ff"]
    O --> P["Create Milestone Tag:\ngit tag -a phase-nn-complete\ngit push origin --tags"]
    P --> Q["Update .planning/STATE.md & ROADMAP.md for Next Phase"]
```

### Step 1: Automated State Discovery
When an agent is invoked, it must immediately run:
```powershell
git status --short
git branch --show-current
```
And inspect `.planning/STATE.md` to discover:
- `Current focus`: Which phase is active.
- `Next action`: Which specific GSD plan task to execute.

### Step 2: Branch Creation and Switching
If the agent is not on the correct branch, it switches using:
```powershell
# Switching to existing phase branch:
git switch codex/phase-03-backend-service

# Or creating a new phase branch from main:
git switch main
git pull --ff-only origin main
git switch -c codex/phase-03-backend-service

# Or creating a private task branch from the phase branch:
git switch -c codex/phase-03/plan-01-schema
```

### Step 3: Atomic Commits During Execution
Each GSD plan task should have its own atomic commit:
```powershell
git add backend/src/main/resources/db/migration/V1__init.sql
git commit -m "feat(backend): implement PostgreSQL schema for CMS content"
```

### Step 4: Rebase and Merge Decisions

#### When to Rebase:
- **Private Task Branches:** If the agent worked on a subtask branch (`codex/phase-03/plan-01-schema`), rebase it onto the shared phase branch before merging:
  ```powershell
  git switch codex/phase-03/plan-01-schema
  git rebase codex/phase-03-backend-service
  ```
- **Never rebase:** `main`, public remote branches, or shared phase integration branches.

#### When to Merge (via GitHub PR Only):
- **Task / Issue Branches:** Open a Pull Request targeting the active phase integration branch (`codex/phase-<nn>-<scope>`) with `Closes #<num>` or `Fixes #<num>` and an embedded Mermaid diagram. Merge via `.\scripts\gh-helper.ps1 pr merge <pr> --merge` once CI passes.
- **Phase Completion:** When all plans in a phase pass automated checks and acceptance criteria, open a PR from `codex/phase-<nn>-<scope>` to `main`, wait for green CI, merge with `--merge`, then tag `main`:
  ```powershell
  .\scripts\gh-helper.ps1 pr merge <pr-number> --merge
  git switch main
  git pull --ff-only origin main
  git tag -a phase-04-frontend-integration-complete -m "Phase 04 frontend integration verified"
  git push origin --tags
  ```

---

## 4. Hard Guardrails & Prohibited Actions

1. **NO `git checkout`:** Always use `git switch` or `git switch -c`.
2. **NO Force Pushing:** Do not use `git push --force`. Use `--force-with-lease` only when explicitly verified on private branches.
3. **NO Destructive Discards:** Never run `git reset --hard` or `git clean -fd` to wipe changes without user confirmation.
4. **NO Secret Commits:** Never commit `.env`, credentials, private keys, or API tokens.
5. **NO Direct Commits on Protected Main without Review:** Phase work belongs on its integration branch until the phase validation gate passes.

---

## 5. Asynchronous Subagent & Multi-Agent Execution Protocol

When orchestrating parallel or background work across AI agents and subagents:

```mermaid
sequenceDiagram
    participant C as Coordinator Agent
    participant R as Research / UI Subagent
    participant W as Worker / Executor Subagent
    participant V as Reviewer / Verifier Subagent

    C->>R: invoke_subagent (read-only audit / UI-SPEC)
    Note over C,R: Coordinator ends turn or handles non-overlapping work (no polling loop)
    R-->>C: Reactive wakeup with structured findings
    C->>W: invoke_subagent (disjoint files_modified scope)
    W-->>C: Reactive wakeup with changed files & test results
    C->>V: invoke_subagent (code review & goal verification)
    V-->>C: Reactive wakeup with PASS / findings
```

1. **Zero-Polling Reactive Wakeup:** Launch background tasks or `invoke_subagent` calls, then either execute non-overlapping work or end the turn so the runtime wakes you upon completion.
2. **Disjoint File Ownership:** Never let two concurrent subagents edit the same file (`root.tsx`, `styles.css`, `openapi.yaml`) simultaneously. Sequence shared-file edits by wave (`05-01` → `05-06`).
3. **Runtime-Compatible Specialist Definitions:** If a global GSD subagent references tools absent from the host tool registry, register a session specialist via `define_subagent` using the host's native tools (`read_file`, `run_command`, `search_web`, `edit_file`, `write_file`) so delegation never stalls.
4. **Verification Gate Before Merge:** Before opening or merging a PR, run an independent reviewer/verifier pass (`gsd-code-reviewer` / `gsd-verifier`) on the branch diff and record verification outputs in `.planning/STATE.md` or the phase validation log.
