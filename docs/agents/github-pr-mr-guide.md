# GitHub Pull Request (PR/MR) Complete Guide for AI Agents & Developers

This guide defines the mandatory GitHub Pull Request / Merge Request protocol for the `portfolio-app` repository. All coding agents (Antigravity, Codex, GSD, Claude Code) and human developers must adhere to these standards to ensure consistent traceability, automated CI verification, and clean phase history.

---

## 1. Core Operating Philosophy

> [!IMPORTANT]
> **MANDATORY POLICY: ZERO LOCAL MERGES TO INTEGRATION BRANCHES OR `main`**
> - Coding agents must **NEVER** execute local `git merge` into phase integration branches (`codex/phase-*`) or `main`.
> - Direct pushes of unreviewed commits to integration branches or `main` are strictly prohibited.
> - **All branch integrations must proceed via GitHub Pull Requests**, with green automated CI checks, proper labels, and milestone assignment before merging.

---

## 2. End-to-End PR/MR Lifecycle

```mermaid
flowchart TD
    subgraph Issue["0. Issue Creation & Scoping (Issue-Driven Development)"]
        UserBug["Bug / Defect / Feature Identified"] --> OpenIssue["Open GitHub Issue via CLI / UI<br/>(gh issue create with .github/ISSUE_TEMPLATE)"]
        OpenIssue --> LabelIssue["Attach Labels & Milestone<br/>(type:bug, type:feature, scope:*)"]
        LabelIssue --> CreateBranch["git switch -c codex/issue-<num>-<scope><br/>or codex/fix/issue-<num>-<scope>"]
    end

    subgraph Local["1. Local Work & Preparation"]
        CreateBranch --> Start["Task / Fix Implementation"]
        Start --> Commit["Atomic Commits referencing Issue<br/>(e.g., fix(scope): fix bug - fixes #num)"]
        Commit --> Rebase["git fetch origin<br/>git rebase origin/<target>"]
    end

    subgraph GitHubPR["2. GitHub Remote & PR Creation"]
        Rebase --> Push["git push -u origin <branch>"]
        Push --> OpenPR["gh pr create (scripts/gh-helper.ps1)<br/>Includes 'Fixes #num' or 'Closes #num'"]
        OpenPR --> Metadata["Attach Labels & Milestone<br/>(phase, scope, type, status)"]
    end

    subgraph CI["3. Automated CI Gates (.github/workflows/ci.yml)"]
        Metadata --> BackendVerify["Backend Test & Verify<br/>(Maven verify)"]
        Metadata --> OpenApiCheck["OpenAPI 3.1 Redocly Lint<br/>& Postman Sync Check"]
        Metadata --> DockerBuild["Backend & Frontend<br/>Docker Image Build"]
        BackendVerify --> CIPass{"All Checks Pass?"}
        OpenApiCheck --> CIPass
        DockerBuild --> CIPass
    end

    subgraph Merge["4. GitHub Merge, Auto-Close & Local Sync"]
        CIPass -->|No| Fix["Push Fix Commit<br/>to Branch"]
        Fix --> CI
        CIPass -->|Yes| GHMerge["gh pr merge --merge<br/>(Merged via GitHub API)"]
        GHMerge --> AutoClose["GitHub Automatically Closes<br/>Linked Issue (#num)"]
        AutoClose --> SyncLocal["git switch <target><br/>git pull --ff-only"]
        SyncLocal --> UpdateState["Update .planning/STATE.md<br/>& Complete Handoff"]
    end
```

---

## 3. Standard Milestones Taxonomy

Every PR must be assigned to its corresponding project milestone matching the phase defined in `.planning/ROADMAP.md`:

| Milestone Number | Title | Scope / Description | State |
| :---: | :--- | :--- | :---: |
| **1** | `Phase 01: Product & Technical Foundation` | Repo layout, tech boundaries, agent working conventions | Closed |
| **2** | `Phase 02: Backend Architecture & Contracts` | OpenAPI 3.1 contracts, threat modeling, delivery plans | Closed |
| **3** | `Phase 03: Backend Service Foundation` | Spring Boot API, PostgreSQL, Flyway, Docker, CI | Closed |
| **4** | `Phase 04: Frontend Skeleton & API Integration` | React Router 7 SSR, Deno 2, OpenAPI client, fullstack runtime | **Active** |
| **5** | `Phase 05: Portfolio Experience & Public UI` | Responsive public pages, journey timeline, project showcases | Planned |
| **6** | `Phase 06: Quality, Hardening & Launch` | Accessibility audit, security hardening, production launch | Planned |

---

## 4. Standard Labels Taxonomy

Every PR must have at least **3 labels** attached:
1. One **`phase:*`** label
2. One or more **`scope:*`** labels
3. One **`type:*`** label
4. A **`status:*`** label indicating review/CI state

### 4.1 Phase Labels
- `phase:01`: Phase 01 Product and technical foundation
- `phase:02`: Phase 02 Backend architecture and delivery plan
- `phase:03`: Phase 03 Backend service foundation
- `phase:04`: Phase 04 Frontend skeleton and API integration
- `phase:05`: Phase 05 Portfolio experience and public pages
- `phase:06`: Phase 06 Quality, hardening and launch

### 4.2 Scope / Layer Labels
- `scope:backend`: Spring Boot service, PostgreSQL, JPA, Flyway, Actuator probes
- `scope:frontend`: React Router 7, Deno 2, SSR, Vite, Tailwind/CSS, UI components
- `scope:contracts`: OpenAPI 3.1 contract (`contracts/openapi.yaml`), Postman collection, generated API types
- `scope:infra`: Docker, Docker Compose, background supervisors, GitHub Actions CI/CD workflows
- `scope:docs`: Architecture documentation, guides, sequence/flow diagrams, decisions
- `scope:agents`: Agent prompt rules, GSD workflows, memory, skills, agent-to-agent protocols
- `scope:security`: Authentication, CSRF protection, session management, rate-limiting, secret hygiene

### 4.3 Type Labels
- `type:feature`: New functionality or major enhancement
- `type:fix`: Bug fix, error resolution, or regression remediation
- `type:chore`: Maintenance, dependency updates, tooling configuration
- `type:test`: Unit, integration, or E2E tests
- `type:refactor`: Code restructuring without behavioral change

### 4.4 Status / Workflow Labels
- `status:in-review`: Pull request created, undergoing review or running CI checks
- `status:ci-passing`: All automated GitHub Actions checks are passing cleanly
- `status:ready-to-merge`: Approved and ready for merge execution via GitHub

---

## 5. Pull Request Title & Description Standards

### 5.1 Title Format
Follow Conventional Commits:
`<type>(<scope>): <concise imperative description>`

**Examples:**
- `feat(frontend): scaffold React Router 7 SSR application under Deno 2`
- `feat(contracts): update Postman collection and automate sync workflow`
- `fix(sync): normalize query parameter enums for deterministic Postman sync in CI`
- `docs(workflow): mandate GitHub PR merges and add gh-helper scripts`

### 5.2 Description Template
Every PR must include this structured Markdown description containing a visual Mermaid diagram and issue linkage:

```markdown
## Summary of Changes
- Bullet point summary of what was implemented or fixed.
- Reference to plan task (e.g., Phase 04 Plan 02, Task 1).

## Related Issue
- Fixes #<issue-number> (for bugs / defects)
- Closes #<issue-number> (for features / enhancements)

## Visual Architecture / Workflow Diagram
```mermaid
flowchart LR
    ComponentA["Component / Module A"] -->|Data / Event| ComponentB["Component / Module B"]
    ComponentB -->|Store / Response| Target["Target State / API"]
```

## Scope & Architectural Impact
- Frontend / Backend / Contracts changes.
- State whether breaking API changes or database migrations are included.

## Verification & Automated Checks
- Unit / integration test results.
- Contract validation (Redocly lint & Postman sync diff check).
- Local container or dev server verification.

## Documentation Updates
- List of documentation files under `docs/` updated with matching diagrams (if applicable).

## Checklist
- [x] Branch rebased onto target upstream (`origin/<target>`).
- [x] Zero merge conflicts.
- [x] Linked GitHub Issue referenced (`Fixes #...` or `Closes #...`).
- [x] Appropriate labels attached (`phase:*`, `scope:*`, `type:*`).
- [x] Milestone assigned.
- [x] Visual Mermaid diagram included in PR body.
- [x] Corresponding `docs/` files updated with diagrams (if architecture changed).
- [x] Automated CI checks passing cleanly.
```

### 5.3 Mandatory Visual Diagrams & Docs Sync Policy

> [!IMPORTANT]
> **DIAGRAM INCLUSION & DOCUMENTATION SYNC REQUIREMENT**
> 1. **Visual Diagram in Every PR:** Every PR body must embed at least one Mermaid diagram (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, or `classDiagram`) illustrating the architecture, interaction lifecycle, or component structure introduced by the changes. Quotes must surround special characters in node labels (e.g., `id["Label (Extra Info)"]`).
> 2. **Continuous Documentation Sync:** When PRs alter system boundaries, routing patterns, API endpoints, container topology, or security lifecycles, agents must simultaneously update the authoritative documentation in `docs/` with corresponding diagrams. Architecture documentation must never drift from implemented code.

### 5.4 Issue-Driven Development (IDD) & Auto-Closing Protocol

> [!TIP]
> **THE ISSUE-FIRST PRINCIPLE**
> In this repository, work never starts in isolation on an ad-hoc branch. Always open a GitHub Issue first:
> 1. **Issue Creation:** Use `.github/ISSUE_TEMPLATE/bug_report.md` or `feature_request.md` via `gh issue create`.
> 2. **Branch Naming:** Branch off the integration branch using `codex/issue-<number>-<slug>` or `codex/fix/issue-<number>-<slug>`.
> 3. **Linking Keywords:** In the PR description, use GitHub's closing keywords:
>    - `Fixes #<issue-number>` or `Resolves #<issue-number>` (for bugs)
>    - `Closes #<issue-number>` (for features)
> 4. **Automated Close:** When the PR is merged via GitHub (`gh pr merge --merge`), GitHub automatically closes the issue and establishes a permanent, bidirectional audit trail.

---

## 6. Automation & CLI Playbook

Use the repository's pre-configured helpers to interact with GitHub without needing manual authentication:
- Windows: `.\scripts\gh-helper.ps1`
- Linux / macOS / Git Bash: `./scripts/gh-helper.sh`

### 6.1 Creating a PR
```powershell
# 1. Ensure branch is rebased and pushed
git fetch origin
git rebase origin/main   # or origin/codex/phase-04-frontend-integration
git push -u origin <branch-name>

# 2. Open PR via gh helper
.\scripts\gh-helper.ps1 pr create `
  --base main `
  --head codex/phase-04-frontend-integration `
  --title "feat(frontend): Phase 04 Frontend Integration Foundation" `
  --body-file pr-description.md
```

### 6.2 Attaching Milestone & Labels via REST API
```powershell
# Attach milestone (e.g. Milestone 4 for Phase 04)
.\scripts\gh-helper.ps1 api repos/SandeepKushwaha/portfolio-app/issues/<pr-number> `
  -X PATCH -f milestone=4

# Attach labels
.\scripts\gh-helper.ps1 api repos/SandeepKushwaha/portfolio-app/issues/<pr-number>/labels `
  -X POST `
  -f "labels[]=phase:04" `
  -f "labels[]=scope:frontend" `
  -f "labels[]=scope:infra" `
  -f "labels[]=type:feature" `
  -f "labels[]=status:ci-passing"
```

### 6.3 Checking CI Status
```powershell
# View CI checks for the PR
.\scripts\gh-helper.ps1 pr checks <pr-number>
```

### 6.4 Merging via GitHub API
```powershell
# Execute merge on GitHub once CI is green
.\scripts\gh-helper.ps1 pr merge <pr-number> --merge

# Switch to target branch locally and pull merged changes
git switch main
git pull --ff-only
```

---

## 7. Merge Strategies Policy

| Branch Type | Target Branch | Merge Strategy | Rationale |
| :--- | :--- | :--- | :--- |
| Sequential Plan Task (`codex/phase-nn/plan-mm-*`) | Phase Integration Branch (`codex/phase-nn-*`) | `--squash` or `--merge` | Consolidates atomic task commits into cohesive plan units. |
| Fix / Doc Branch (`codex/fix/*`, `codex/docs/*`) | Active Phase Integration or `main` | `--squash` | Keeps history clean and free of trial commits. |
| Phase Integration Branch (`codex/phase-nn-*`) | `main` | `--merge` (`--no-ff`) | **Preserves phase boundaries** and immutable milestone tags in repository history. |

---

## 8. CI Gates & Drift Prevention

Automated GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every PR:

1. **`backend-verify`**:
   - Compiles Spring Boot application with Java 21 LTS.
   - Runs Maven unit and slice integration tests (`./mvnw -B verify`).
2. **`openapi-lint`**:
   - Lints `contracts/openapi.yaml` with Redocly CLI (`2.82.0`).
   - Executes `deno run -A scripts/sync-postman.ts` and enforces `git diff --exit-code contracts/postman/`. Fails if Postman collection drifted from OpenAPI spec.
3. **`docker-build`**:
   - Builds backend production container image to verify Dockerfile health.

If any CI check fails, agents must inspect the failure via:
```powershell
.\scripts\gh-helper.ps1 run view <run-id> --log-failed
```
Apply the fix as a commit on the feature branch, push to GitHub, and verify that the re-triggered CI checks turn green.

---

## 9. Agent Operating Checklist

Before completing any task, every agent must verify:
- [ ] Work was completed on a task or phase branch, not directly on `main`.
- [ ] Contract changes (if any) were synchronized to Postman (`deno run -A scripts/sync-postman.ts`).
- [ ] Branch was pushed to `origin/<branch>`.
- [ ] GitHub PR was created using `scripts/gh-helper.ps1 pr create`.
- [ ] Milestone was attached (`milestone=N`).
- [ ] Standard labels were attached (`phase:*`, `scope:*`, `type:*`, `status:*`).
- [ ] CI checks were verified with `scripts/gh-helper.ps1 pr checks <pr-number>`.
- [ ] Merge was executed via GitHub (`scripts/gh-helper.ps1 pr merge <pr-number> --merge`).
- [ ] Local environment was synchronized (`git switch <target> && git pull --ff-only`).
- [ ] `.planning/STATE.md` was updated with the new commit hash and next step.
