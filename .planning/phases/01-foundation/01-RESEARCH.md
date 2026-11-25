# Phase 1: Product and Technical Foundation — Research

**Researched:** 2026-11-25  
**Domain:** Portfolio product foundation, monorepo boundaries, cross-agent project memory, and Git workflow  
**Confidence:** MEDIUM (project decisions are grounded in repository artifacts; agent tooling details are current but provider-search confidence is LOW)

## Summary

Phase 1 establishes durable product context and repository boundaries for a personal portfolio that can grow into a personal publication later. The first release is deliberately portfolio-focused: public journey/about, experience, selected work, writing, and contact, plus a private owner CMS. Future research, lifestyle, and opinion publishing are possibilities, not a commitment to a generic CMS. [VERIFIED: `.planning/PROJECT.md:5,15,19`; quoted: “Start with a focused portfolio.” and “Treat these as future possibilities, not first-release commitments.”]

The repository is the shared source of truth across coding agents. Keep project decisions and handoff state in tracked planning/docs/contracts, use root `AGENTS.md` for durable constraints, and reserve skills for repeatable task procedures. This aligns with Antigravity's current documentation: workspace skills are placed in `.agents/skills/`, and workspace rules can be loaded from `AGENTS.md` and `.agents/rules/`. [CITED: https://antigravity.google/docs/skills/; https://antigravity.google/docs/rules/]

**Primary recommendation:** Complete Phase 1 as a documentation and repository-foundation phase only. Preserve separate `backend/` and `frontend/` application boundaries, with `contracts/`, `docs/`, `.planning/`, `.agents/`, and `infra/` as shared top-level areas. Do not create application source scaffolds here; defer implementation to its own phases. [VERIFIED: `.planning/phases/01-foundation/01-01-PLAN.md:66,84`; quoted: “Keep application source scaffolds for later phases.” and “No application service implementation is implied by this foundation phase.”]

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BASE-01 | The repository separates backend, frontend, API contracts, shared documentation, infrastructure, and planning artifacts. | The root structure table and evidence map specify the boundary directories and verification evidence. |
| BASE-02 | Project goals, requirements, roadmap, current state, and agent instructions are version-controlled so work can move between coding agents. | Shared-memory guidance and portable rules/skills conventions identify tracked sources and cross-agent handoff evidence. |

## Prior Decisions and User Constraints

These repository decisions constrain the foundation and downstream phase plans:

- **Product:** first release is a portfolio, with later publishing areas left as future possibilities. [VERIFIED: `.planning/PROJECT.md:19`; quote: “Treat these as future possibilities, not first-release commitments.”]
- **Application boundaries:** backend is Spring Boot/Docker; frontend is React/Deno; both are separate applications inside one monorepo. [VERIFIED: `.planning/PROJECT.md:23-24,28`; quote: “Frontend: React application using Deno for runtime, tasks, and dependency management.” and “Backend: Spring Boot service, containerized with Docker.”]
- **Cross-agent context:** Git-tracked planning and design documents are shared memory; root instructions establish common behavior. [VERIFIED: `.planning/phases/01-foundation/01-01-SUMMARY.md:19`; quote: “Git-tracked planning and design documents are the shared project memory across agents.”]
- **Durable decisions:** record architecture/product decisions in `.planning/decisions/`; do not let chat history become the only record. [VERIFIED: `AGENTS.md:15`; quote: “Record durable product or architecture decisions in `.planning/decisions/`.”]
- **Git behavior:** inspect status, use an appropriate task branch, review diffs, and commit completed work in reviewable units; do not overwrite others' work. [VERIFIED: `AGENTS.md:16`; quote: “For every major feature, fix, hotfix, release, or development milestone, use Git deliberately: inspect status, work on a task-appropriate branch, review the diff, and commit in reviewable units when implementation is complete.”]
- **Secrets:** keep credentials and machine-specific settings out of Git and agent memory/prompts/committed MCP configuration. [VERIFIED: `AGENTS.md:18`; quote: “Keep credentials and machine-specific settings out of Git. Do not put secrets in agent memory, prompts, or committed MCP configuration.”]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Public portfolio pages and navigation | Browser / Client | API / Backend | Frontend owns presentation; backend supplies persisted public content in later phases. |
| Owner CMS and authentication | API / Backend | Browser / Client | Server owns credentials/session authorization and content mutation; UI collects and renders owner actions. |
| Content persistence | Database / Storage | API / Backend | PostgreSQL owns durable CMS records; API owns validation and business rules. |
| API compatibility | API / Backend | Browser / Client | Shared OpenAPI contract is the boundary used by both deployable applications. |
| Shared agent memory and planning | Repository / Git | — | Version-controlled Markdown/JSON documents allow agents to resume without chat-specific memory. |
| Local and production orchestration | Infrastructure | API / Backend, Browser / Client | `infra/` and deployment docs describe service wiring; applications remain separately buildable/deployable. |

These mappings describe the planned system, not implemented behavior. [VERIFIED: `.planning/PROJECT.md:28`; quoted: “monorepo with independently buildable/deployable `frontend/` and `backend/` folders.”]

## Standard Stack

### Core

| Area | Decision | Purpose | Evidence |
|------|----------|---------|----------|
| Repository | Single Git monorepo | Shared planning, docs, contracts, infra, and separate application boundaries | [VERIFIED: `.planning/phases/01-foundation/01-01-PLAN.md:64`; quote: “Establish a single Git repository with separate `backend/` Spring Boot and `frontend/` React/Deno boundaries, shared `contracts/`, `docs/`, `.planning/`, `.agents/`, and `infra/`.”] |
| Backend | Spring Boot, containerized with Docker | API and CMS service; versions selected during service scaffold phase | [VERIFIED: `.planning/PROJECT.md:24`; quote: “Backend: Spring Boot service, containerized with Docker.”] |
| Frontend | React with Deno runtime/tasks/dependency management | Public portfolio and private owner CMS interface | [VERIFIED: `.planning/PROJECT.md:23`; quote: “Frontend: React application using Deno for runtime, tasks, and dependency management.”] |
| Database | PostgreSQL | CMS-managed content persistence | [VERIFIED: `.planning/PROJECT.md:25`; quote: “Persistence: PostgreSQL for CMS-managed portfolio content.”] |
| Shared contract | OpenAPI under `contracts/` | Explicit frontend/backend API boundary | [VERIFIED: `.planning/PROJECT.md:29`; quote: “API: documented shared contract under `contracts/`; avoid frontend/backend assumptions that exist only in one codebase.”] |
| Cross-agent instructions | Root `AGENTS.md`, project `.agents/` | Shared baseline constraints plus reusable workflows | [CITED: https://antigravity.google/docs/rules/; https://antigravity.google/docs/skills/] |

Versions for implementation runtimes are intentionally not selected in Phase 1. The Phase 3/4 plans should verify supported versions against official project docs at scaffold time rather than pinning stale research values here. [VERIFIED: `docs/development-setup.md:14`; quote: “At backend scaffold time, select a currently supported Java LTS and compatible Spring Boot/Spring Security versions from official documentation and record them in the build files.”]

### Supporting conventions

| Convention | Use |
|------------|-----|
| `.planning/PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md` | Canonical scope, requirements, sequencing, and resume point. |
| `.planning/decisions/` | Durable product/architecture decisions and rationale. |
| `docs/` and `contracts/` | Human-readable architecture/runbooks and machine-readable API compatibility surface. |
| `.agents/skills/` | Focused reusable procedures; should not duplicate or supersede project decisions. |
| MCP configuration | Local capability wiring; document setup without committing credentials or machine-specific secret values. |

Antigravity's official docs describe workspace skills as committed project-specific procedures and distinguish rules (constraints/invariants) from skills (multi-step workflows). [CITED: https://antigravity.google/docs/skills/; https://antigravity.google/docs/rules/]

### Alternatives considered

| Instead of | Could use | Tradeoff |
|------------|-----------|----------|
| One repository with separate deployable apps | Separate backend and frontend repositories | Separate repos can isolate release permissions, but would split the shared project plan/contracts and increase cross-agent synchronization work. Keep the monorepo already selected. |
| Tracked project memory | Agent-specific memory or chat logs | Agent-local memory can be useful as a cache, but it is not a portable authority and may not be visible to another client. Keep durable decisions in the repository. |
| Root rules plus focused skills | One large agent prompt | A single large prompt mixes invariants and task-specific procedures and is harder to maintain across tools. Keep common constraints in `AGENTS.md`; use focused skills for procedures. |

## Architecture Patterns

### System context

```text
Visitors ──> React/Deno frontend ── public API ──> Spring Boot backend ──> PostgreSQL
Owner ─────> React/Deno CMS ────── session API ──> Spring Boot auth/content ──> PostgreSQL
                                      │
                              OpenAPI in contracts/

Coding agents ──> AGENTS.md + .agents/skills/ + .planning/ + docs/ + contracts/
                         │
                     Git history
```

The top flow is a target architecture, not an implementation claim. The shared agent flow is the established repository design. [VERIFIED: `.planning/PROJECT.md`, Initial product boundaries and Technical direction; quoted: “The owner also needs a private login-protected CMS to create and manage portfolio content.” and “API: documented shared contract under `contracts/`”.]

### Recommended root structure

```text
backend/       Spring Boot service (independently buildable/deployable)
frontend/      React/Deno application (independently buildable/deployable)
contracts/     OpenAPI and API compatibility artifacts
docs/          Architecture, API conventions, development and delivery docs
infra/         Local orchestration and deployment configuration/runbooks
.planning/     GSD project context, phase plans/research, decisions, state
.agents/       Shared agent README, focused skills, rules/workflows/memory
AGENTS.md      Repository-wide instructions consumed by coding agents
```

This list is quoted directly from the Phase 1 plan's intended layout, with the purpose labels following the project description. [VERIFIED: `.planning/phases/01-foundation/01-01-PLAN.md`; quote: “shared `contracts/`, `docs/`, `.planning/`, `.agents/`, and `infra/`.”]

### Cross-agent continuity pattern

**What:** Keep the repository as the authority: root `AGENTS.md` points agents to current project state, requirements, roadmap, and relevant docs/contracts; phase plans and research carry scoped work; `.planning/STATE.md` is the quick resume pointer; decisions are recorded in `.planning/decisions/`. Tool-specific skills should provide workflows while linking back to these sources.

**When to use:** Every planning, implementation, review, hotfix, and release task, especially when moving between Codex, Antigravity, Claude Code, or another agent.

**Evidence:** Current instructions direct agents to read project/requirements/state/roadmap and relevant docs/contracts, and `.agents/README.md` says the repository is “the durable shared memory between agents.” [VERIFIED: `AGENTS.md:3-7`; `.agents/README.md:3`.]

### Git lifecycle pattern

1. Inspect repository status and current branch before a major task; preserve unrelated/uncommitted changes.
2. Create a task-appropriate branch from the agreed integration base; keep changes focused and reviewable.
3. Review status and diff before committing; make commits describe coherent units of work.
4. Integrate reviewed work through the repository's documented merge/PR route. Rebase is a history rewrite; reserve it for a private/unshared branch. [CITED: https://git-scm.com/docs/git-rebase]
5. Define release and phase tag timing in the shared Git workflow document; do not create release tags before their stated evidence/gate.

The exact branch prefixes and tag naming are project policy documented in `docs/development/git-workflow.md`; Git's own docs supply mechanics, not those policy choices. The project workflow defines phase/task/fix/hotfix/release branches, bases, PR merge path, shared-branch merge versus private-branch rebase, and milestone/release tag gates. [VERIFIED: `docs/development/git-workflow.md:1-8,31-38,54-82,88-107,109-136`; quote: “Rebase only a private, unshared task branch.” and “Tags point to commits on merged main, never to a moving branch.”]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Cross-agent durable memory | A separate agent-specific copy of decisions per tool | Version-controlled project docs and state | A single canonical record reduces divergent plans and enables handoff. |
| Agent-specific behavior | Large duplicated global prompts | Root constraints plus focused repository skills | Antigravity officially distinguishes persistent rules from reusable skills; focused files make changes smaller and discoverable. [CITED: https://antigravity.google/docs/rules/] |
| API compatibility | Implicit frontend/backend assumptions | Shared OpenAPI contract under `contracts/` | The contract is the agreed cross-service interface and compatibility review point. |
| Git recovery | Blind reset/force-push on shared work | Status/diff review; coordinate integration; rebase only private branch | Rebase rewrites commit history; shared branch history should remain stable. [CITED: https://git-scm.com/docs/git-rebase] |

**Key insight:** Portability comes from storing project decisions and scoped evidence in Git-tracked files; agent-local memory can supplement this but must not be the only copy.

## Common Pitfalls

### Pitfall 1: Expanding v1 into an undirected CMS

**What goes wrong:** The first release accumulates generic publication features before the portfolio journeys are clear.  
**Why it happens:** Future ideas such as research, lifestyle, opinions, subscriptions, search, and feeds are mistaken for launch requirements.  
**How to avoid:** Preserve those as future candidates; implement current content types and routes against the portfolio needs.  
**Warning signs:** Phase plans add public registration, comments, social feeds, or subscriptions without a new explicit requirement. [VERIFIED: `.planning/PROJECT.md`, Initial product boundaries / Growth direction; quote: “There is no public registration, visitor account, comments, or social feed in v1.”]

### Pitfall 2: Tool-specific memory becomes the authority

**What goes wrong:** Codex, Antigravity, and other agents act on different versions of decisions.  
**Why it happens:** A local memory file or chat transcript is treated as canonical.  
**How to avoid:** Keep durable scope/decisions/state in `.planning/`, `docs/`, and `contracts/`; agent skills should link there.  
**Warning signs:** A phase plan contradicts PROJECT/CONTEXT/ADR without explaining the decision change.

### Pitfall 3: Agent rules and skills duplicate each other

**What goes wrong:** The same constraint is copied across multiple instructions and drifts.  
**Why it happens:** Rules and procedures are not separated.  
**How to avoid:** Keep invariants in `AGENTS.md`/`.agents/rules/`; put reusable ordered procedures in focused `.agents/skills/<skill>/SKILL.md`. Antigravity describes this rules-versus-skills distinction explicitly. [CITED: https://antigravity.google/docs/rules/]

### Pitfall 4: Unreviewed shared-branch rebases or destructive Git cleanup

**What goes wrong:** Other contributors' commits are rewritten or lost.  
**Why it happens:** Rebase/reset is applied without checking branch sharing and working-tree status.  
**How to avoid:** Inspect status first, preserve unrelated edits, and limit rebase to private/unshared task branches. Git documents rebase as a potentially dangerous operation. [CITED: https://git-scm.com/docs/git-branch.html]

### Pitfall 5: Phase 1 plan implies working applications

**What goes wrong:** Foundation acceptance becomes confused with service readiness.  
**Why it happens:** Top-level directory presence is mistaken for a runnable application.  
**How to avoid:** Keep phase acceptance limited to repository structure/context and handoff documents; Phase 1 explicitly defers source scaffolds. [VERIFIED: `.planning/phases/01-foundation/01-01-PLAN.md`; quote: “Keep application source scaffolds for later phases.”]

## Decision Gates and Open Questions

### No Phase 1 blockers

Phase 1 has no unresolved blocker if its scope stays limited to repository/project foundation. Existing product questions about brand, content inventory, contact submission, analytics/privacy, media storage, and hosting are downstream gates; they do not prevent creating the shared repository context. [VERIFIED: `.planning/PROJECT.md:34-38`; quote: “Hosting, analytics, privacy, and search requirements” and “Personal name/brand, visual direction, and domain”.]

### Gates to preserve for downstream planning

| Gate | Owner phase / artifact | Exit evidence |
|------|------------------------|---------------|
| Owner content inventory, visual direction, brand/domain | Phase 4/5 design and content checkpoints | Approved content inventory and page-level design/copy before implementation depends on it. |
| Contact path (mail link/form/both) | Backend/API and portfolio experience plans | Explicit flow and privacy/abuse decision reflected in contract and docs. |
| Hosting/provider and production operations | Phase 6, after successful local app checks | Local acceptance plus quality, security, backup/restore, observability and recovery evidence; owner selects provider. |
| Shared Git workflow | `docs/development/git-workflow.md` | Already documented: branch prefixes and bases, review/merge/rebase rules, fix/hotfix path, and phase/release tag gates. Revisit only when repository protection or hosting policy is selected. |
| Agent integration and MCP setup | `.agents/README.md` plus setup docs | Tool-independent source-of-truth pointers, setup steps, credential-free tracked config, and handoff test by a second agent. |

## Project Constraints (from AGENTS.md)

- The backend stays in `backend/` as Spring Boot and the frontend stays in `frontend/` as React/Deno. [VERIFIED: `AGENTS.md`; quote: “Keep the Spring Boot service in `backend/` and the React/Deno app in `frontend/`.”]
- API changes must update `contracts/` and explain compatibility impacts. [VERIFIED: `AGENTS.md`; quote: “Keep API changes reflected in `contracts/` and document compatibility implications.”]
- Architecture/flow docs must be reviewed before API implementation; endpoint tasks must read the backend architecture, conventions, OpenAPI contract, and security model. [VERIFIED: `AGENTS.md`; quote: “The architecture/flow documentation must be agreed before endpoint implementation begins.”]
- Keep first-release scope portfolio-focused and avoid turning it into a generic CMS. [VERIFIED: `AGENTS.md`; quote: “Treat the current portfolio scope as the first release.”]
- Record durable product/architecture decisions in `.planning/decisions/`; update STATE at phase completion or next-step changes. [VERIFIED: `AGENTS.md`; quoted phrases: “Record durable product or architecture decisions in `.planning/decisions/`.” and “Update `.planning/STATE.md` when completing a phase or changing the next step”.]
- Use Git deliberately for major milestones, preserve other contributors' changes, keep secrets out of Git/agent memory/prompts/MCP config, prefer small changes, and explain assumptions where content is unspecified. [VERIFIED: `AGENTS.md`, Working agreements; see the exact quoted constraints above and “Prefer small, reviewable changes.”]

## Plan Review Findings

The Phase 1 plan correctly limits scope to repository/context creation and explicitly excludes service implementation. It maps BASE-01/02 to tracked artifacts and includes root layout, handoff, and secret checks. The plan's `files_modified` list does not include research or validation artifacts; this research and the companion validation map are additive evidence for those requirements and should be kept linked from the phase directory/roadmap if Phase 1 artifacts are being re-baselined. No application implementation task should be added. [VERIFIED: `.planning/phases/01-foundation/01-01-PLAN.md:7-24,62-84`; quoted values: `BASE-01`, `BASE-02`, `README.md`, `AGENTS.md`, `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`; quote: “No application service implementation is implied by this foundation phase.”]

**Plan correction needed:** None to the original implementation scope. For completeness of the current all-phase planning package, ensure Phase 1 research and `01-VALIDATION.md` are referenced as additive artifacts; do not rewrite its completed task list.

## Validation Architecture

Nyquist validation is enabled in `.planning/config.json`. Phase 1 is documentation/repository foundation, so application unit/integration tests are not applicable. Use repository-level checks listed in `01-VALIDATION.md` to prove BASE-01 and BASE-02. [VERIFIED: `.planning/config.json:9`; quote: `"nyquist_validation": true`]

## Security Domain

Phase 1 does not implement authentication, sessions, APIs, database access, or deployment. Security enforcement remains enabled project-wide, so its applicable foundation controls are secret exclusion, credential-free shared configuration, and preserving the later security architecture gates. Authentication/session/authorization/CSRF controls belong to the backend and frontend implementation plans, not this phase.

| ASVS Category | Phase 1 applies? | Foundation control |
|---------------|------------------|--------------------|
| V2 Authentication | No implementation | Preserve as mandatory backend phase planning/review topic. |
| V3 Session Management | No implementation | Preserve selected server-side session model in project context; implementation/security tests in backend phase. |
| V4 Access Control | No implementation | Preserve private owner-only CMS and no public registration constraints. |
| V5 Input Validation | Documentation only | Keep future API input validation requirements with endpoint/API conventions. |
| V6 Cryptography | No implementation | No cryptographic code or credentials in this phase. |

## Environment Availability

Phase 1 has no external runtime or package dependencies; GSD was available and used to initialize phase context. No package installation is required. The Docker/Java/Deno/PostgreSQL tool audit belongs to the implementation phases that use them.

## Package Legitimacy Audit

Not applicable: Phase 1 installs no external packages.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Skill/rule discovery behavior across coding agents may change; the current `.agents/` convention is supported by the official Antigravity docs consulted here. | Standard Stack / Cross-agent continuity | A tool update could change discovery behavior; verify at the start of a new agent integration or major tool upgrade. |
| A2 | The exact branch prefixes and tag naming will be decided in the dedicated Git workflow document. | Git lifecycle / Decision Gates | Without a written policy, agents may create incompatible branch/tag names. |

## Sources

### Primary project sources

- `AGENTS.md` — shared repository constraints, Git, security, decision and handoff rules.
- `.planning/PROJECT.md` — portfolio vision, audience, initial scope, future direction, technical direction, and open questions.
- `.planning/REQUIREMENTS.md` — BASE-01/02 and initial product/quality requirements.
- `.planning/ROADMAP.md` — phase sequence and gates.
- `.planning/STATE.md` — current handoff and downstream decisions.
- `.planning/phases/01-foundation/01-01-PLAN.md` and `01-01-SUMMARY.md` — planned/completed foundation scope.
- `.agents/README.md`, `docs/development-setup.md`, `README.md` — shared memory and development/Git conventions.
- `.planning/config.json` — GSD workflow switches, including Nyquist/security enforcement.

### Official external sources

- [Antigravity Agent Skills](https://antigravity.google/docs/skills/) — skill format and workspace locations, including `.agents/skills/`.
- [Antigravity Rules](https://antigravity.google/docs/rules/) — workspace rule discovery and rule-versus-skill distinction.
- [Git rebase](https://git-scm.com/docs/git-rebase) — rebase semantics and history rewrite considerations.
- [Git branch](https://git-scm.com/docs/git-branch.html) — branch tracking/rebase configuration behavior.

Search confidence for websearch is LOW according to GSD `classify-confidence`; external tool behavior is therefore cited as a current source, not elevated to verified repository fact. Recheck before changing conventions.

## Metadata

**Confidence breakdown:**
- Product scope and architecture boundaries: HIGH — directly specified in project and phase artifacts.
- Cross-agent workflow patterns: MEDIUM — repository conventions are clear; tool discovery details can evolve.
- Git safety guidance: MEDIUM — based on official Git documentation and local conventions; exact workflow policy remains a project decision.

**Research date:** 2026-11-25  
**Valid until:** 2027-02-25 for stable product/architecture constraints; recheck Antigravity/Codex skill/rule discovery before tool configuration changes.
