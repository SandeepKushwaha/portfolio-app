# Planner & Agent Shared Space Architecture and Memory

This document defines the shared space, coordination protocol, roadmap status, and GitHub PR/MR workflow for all autonomous and interactive coding agents (Antigravity, Codex, GSD Planner, Claude Code, and Gemini CLI).

---

## 1. Multi-Agent Shared Space Architecture

All coding agents operating on this repository share a single source of truth grounded in Git-tracked files, augmented by optional local MCP memory (`gitmem`).

```mermaid
flowchart TD
    subgraph Agents["Autonomous & Interactive Coding Agents"]
        AGY["Antigravity Agent"]
        CDX["Codex CLI / IDE"]
        GSD["GSD Planner"]
        CLC["Claude Code / Others"]
    end

    subgraph SharedSpace["Shared Repository Workspace (Source of Truth)"]
        STATE[".planning/STATE.md\n(Live Execution Handoff)"]
        ROADMAP[".planning/ROADMAP.md\n(Milestones & Scope)"]
        CONTRACT["contracts/openapi.yaml\n(Authoritative API Contract)"]
        DECISIONS[".planning/decisions/\n(Durable ADRs)"]
        PHASE_DOCS[".planning/phases/\n(Plans, Research, Summaries)"]
        CODE["Application Source Code\n(backend/ & frontend/)"]
    end

    subgraph MemoryLayer["Local Agent Memory (Retrieval Aid)"]
        GITMEM["GitMem Local MCP\n(SQLite/FTS ~/.umx)"]
        TRANSCRIPTS["Session Contexts & Handoffs"]
    end

    subgraph GitHubRemote["GitHub Cloud Platform"]
        PR_MR["GitHub Pull Requests / Merge Requests"]
        GHA["GitHub Actions CI (.github/workflows/ci.yml)"]
        REMOTE_BRANCHES["Protected Branches (main, codex/**)"]
    end

    AGY <--> STATE
    CDX <--> STATE
    GSD <--> STATE
    CLC <--> STATE

    AGY <--> CONTRACT
    CDX <--> CONTRACT

    SharedSpace <--> GITMEM
    Agents --> PR_MR
    PR_MR --> GHA
    GHA --> REMOTE_BRANCHES
```

### Source-of-Truth Hierarchy
1. **Source Code, Tests, and OpenAPI Contract:** Authoritative representation of runtime behavior.
2. **`.planning/` and `docs/`:** Authoritative product decisions, architectural decision records (ADRs), phase plans, and validation matrices.
3. **`.planning/STATE.md`:** The live synchronization whiteboard across all agents. Must be updated at every plan boundary or handoff.
4. **GitMem MCP (`dev-boz/gitmem`):** Local machine retrieval aid for past lessons, patterns, and historical context. Memory must always be verified against code and docs.

---

## 2. Planning Roadmap, Working Tasks & Future Tasks

The project roadmap is staged across 6 distinct phases. Phases 1, 2, and 3 are complete and tagged. Phase 4 is the current active stage.

```mermaid
flowchart TD
    classDef done fill:#d4edda,stroke:#28a745,stroke-width:2px;
    classDef active fill:#cce5ff,stroke:#004085,stroke-width:3px;
    classDef future fill:#e2e3e5,stroke:#6c757d,stroke-width:1px,stroke-dasharray: 5 5;

    P1["Phase 01: Product & Technical Foundation\n(Status: COMPLETE - Tagged: phase-01-foundation-complete)"]:::done
    P2["Phase 02: Backend Platform & Decisions\n(Status: COMPLETE - Tagged: phase-02-backend-platform-complete)"]:::done
    P3["Phase 03: Backend Service Foundation\n(Status: COMPLETE - Tagged: phase-03-backend-service-complete)"]:::done
    P4["Phase 04: Frontend Skeleton & API Integration\n(Status: NEXT / ACTIVE WORKING TASK)"]:::active
    P5["Phase 05: Portfolio Experience & Responsive UI\n(Status: FUTURE PLANNED)"]:::future
    P6["Phase 06: Quality, Launch & Hosting Decision\n(Status: FUTURE PLANNED - Gated by P3+P4 Evidence)"]:::future

    P1 --> P2
    P2 --> P3
    P3 --> P4
    P4 --> P5
    P5 --> P6
```

### Phase Breakdown & Work Status Matrix

| Phase | Title | Status | Integration Branch | Milestone Tag | Primary Deliverables |
|---|---|---|---|---|---|
| **Phase 01** | Foundation | **DONE** | `codex/phase-01-foundation` | `phase-01-foundation-complete` | Monorepo layout, agent working agreements, project requirements |
| **Phase 02** | Backend Platform | **DONE** | `codex/phase-02-backend-platform` | `phase-02-backend-platform-complete` | Architecture decisions, OpenAPI 3.1 contract, threat model, delivery specs |
| **Phase 03** | Backend Service | **DONE** | `codex/phase-03-backend-service` | `phase-03-backend-service-complete` | Spring Boot 3.4.3, PostgreSQL 18, UUID keys, Owner Auth & CSRF, Public Reads, Admin CMS, Multi-stage Docker, CI workflow |
| **Phase 04** | Frontend Integration | **ACTIVE (NEXT)** | `codex/phase-04-frontend-integration` | `phase-04-frontend-integration-complete` | React + Deno runtime, SSR, OpenAPI type generation, public routes, owner CMS UI |
| **Phase 05** | Portfolio Experience | **PLANNED** | `codex/phase-05-portfolio-experience` | `phase-05-portfolio-experience-complete` | Responsive Figma UI, journey/timeline, project showcases, markdown articles |
| **Phase 06** | Quality & Launch | **PLANNED** | `codex/phase-06-quality-launch` | `phase-06-quality-launch-complete` | Host selection (gated), automated recovery, staging verification, production release |

---

## 3. GitHub PR/MR Workflow & Rebase Protocol

All contributors and coding agents must follow the GitHub Pull Request / Merge Request (PR/MR) workflow. Direct unreviewed pushes to `main` and integration branches are restricted.

```mermaid
sequenceDiagram
    autonumber
    actor Agent as Coding Agent (Codex/Antigravity)
    participant Local as Local Git Repository
    participant Remote as GitHub Remote (Origin)
    participant CI as GitHub Actions CI
    participant Main as Protected Main / Phase Branch

    Note over Agent,Local: 1. Start Task Branch
    Agent->>Local: git switch -c codex/phase-04/plan-01-scaffold
    Agent->>Local: Implement task & commit in reviewable units

    Note over Agent,Local: 2. Rebase before PR/MR
    Agent->>Remote: git fetch origin
    Agent->>Local: git rebase origin/codex/phase-04-frontend-integration
    Note over Local: Resolve conflicts if any

    Note over Agent,Remote: 3. Push and Open PR/MR
    Agent->>Remote: git push -u origin codex/phase-04/plan-01-scaffold
    Agent->>Remote: Open GitHub Pull Request (MR) with plan summary

    Note over Remote,CI: 4. Automated Quality Gate
    Remote->>CI: Trigger CI (.github/workflows/ci.yml)
    CI-->>Remote: Verify Maven, OpenAPI lint, Docker build (PASS)

    Note over Remote,Main: 5. Review & Rebase/Merge
    Remote->>Main: Merge PR/MR into Phase branch (or main with --no-ff)
    Main->>Local: git switch main && git pull --ff-only
```

### Git Rules Summary
1. **Branch Switching:** Always use `git switch` and `git switch -c <branch>`. Never use legacy `git checkout`.
2. **Rebase Before Merge Request:** Always rebase short-lived task branches on top of their target upstream branch (`origin/<target>`) before opening or updating a PR/MR.
3. **GitHub Pull / Merge Requests:** All merges into phase integration branches and `main` proceed through GitHub PRs/MRs with required automated CI status checks.
4. **Integration Merge Policy:**
   - Sequential task branches into phase integration branch: Rebase & Merge or Squash & Merge.
   - Phase integration branches into `main`: `git merge --no-ff` (preserve milestone boundaries).
5. **No Force Pushes to Shared Branches:** Never force push to `main` or active phase integration branches. Force-with-lease (`git push --force-with-lease`) is permitted only on private task branches after rebasing.

---

## 4. Multi-Agent Coordination Whiteboard

When multiple agents work concurrently:
- Inspect `git status`, recent commits, and `.planning/STATE.md` at task startup.
- Announce file ownership and planned tasks via direct agent messaging if available, or write an immediate note into `.planning/STATE.md`.
- Never discard or overwrite work by another agent.
- Keep credentials, personal secrets, and private draft portfolio content out of git, memory, and commit messages.
