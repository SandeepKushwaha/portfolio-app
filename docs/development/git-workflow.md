# Git branching, review, and release workflow

This repository uses protected main with short-lived phase, task, fix, and hotfix branches. There is no permanent develop branch. GSD plans and validation artifacts define scope; branch names point back to that work.

## Branch map by phase

Create a phase branch when execution begins, not while plans are only being reviewed. Completed historical phases are not retroactively branched.

| Phase | Phase integration branch | Main work |
|---|---|---|
| 01 — Product and technical foundation | codex/phase-01-foundation | Repo skeleton and shared agent context |
| 02 — Backend architecture and delivery | codex/phase-02-backend-platform | API/security/infra decisions and design docs |
| 03 — Backend service foundation | codex/phase-03-backend-service | Spring Boot, PostgreSQL, auth, API, Docker, CI |
| 04 — Frontend skeleton and API integration | codex/phase-04-frontend-integration | React/Deno, SSR, API boundary, owner CMS |
| 05 — Portfolio experience | codex/phase-05-portfolio-experience | Visitor journeys, content presentation, responsive UI |
| 06 — Quality and launch | codex/phase-06-quality-launch | Recovery evidence, hosting decision, staging, release |

Use these immutable annotated milestone tags after the phase branch is merged to main and the phase summary plus validation evidence are complete:

| Phase | Milestone tag |
|---|---|
| 01 | phase-01-foundation-complete |
| 02 | phase-02-backend-platform-complete |
| 03 | phase-03-backend-service-complete |
| 04 | phase-04-frontend-integration-complete |
| 05 | phase-05-portfolio-experience-complete |
| 06 | phase-06-quality-launch-complete |

Within an active phase, use one integration branch for sequential GSD plans. Create short-lived task branches only when work is independent or assigned to different contributors. Examples: codex/phase-03/plan-01-schema, codex/phase-03/plan-02-owner-auth, codex/phase-04/plan-03-public-routes.

## Branch names

- Feature or planned work: codex/feat/<phase>/<short-scope> or codex/phase-<nn>/<plan-nn>-<scope>.
- Bug fix: codex/fix/<area>-<issue-or-short-scope>.
- Urgent production fix: codex/hotfix/<release>-<short-scope>.
- Documentation-only change: codex/docs/<short-scope>.
- Optional release stabilization: codex/release/v<major>.<minor>.<patch>; use only when a release needs a freeze window. Do not keep it as a permanent branch.

Use lowercase kebab-case, identify the phase or issue, and keep the name short. Never put a person's private data, credentials, or customer content in a branch name.

## Start a phase or task

From a clean working tree, update the base branch and create the new branch:

~~~powershell
git status --short
git fetch origin
git switch main
git pull --ff-only origin main
git switch -c codex/phase-03-backend-service
~~~

Use the phase number and slug from the roadmap. For a task branch, branch from the active phase integration branch instead of main. Do not stash or discard another contributor's changes to obtain a clean tree; coordinate or work around them.

Commit work in reviewable units related to one GSD task. Use conventional commit subjects, for example:

~~~text
feat(api): add published project listing
fix(auth): reject CMS writes without CSRF
docs(plan): map phase 05 portfolio experience
~~~

Include plan IDs in the PR description and commit body when useful. Update .planning/STATE.md, summaries, and validation evidence as each phase completes.

## Rebase before review

Rebase only a private, unshared task branch. Rebase onto the branch it was created from (main or the active phase integration branch):

~~~powershell
git fetch origin
git switch codex/phase-03/plan-02-owner-auth
git rebase origin/codex/phase-03-backend-service
~~~

Resolve conflicts, stage only the resolved files, and continue:

~~~powershell
git status
git add <resolved-paths>
git rebase --continue
~~~

To abandon the rebase safely, use git rebase --abort. Never rebase main, a protected branch, or a branch another contributor is using. Do not use git push --force; if a private reviewed task branch truly needs an update after rebase, use git push --force-with-lease only after checking that the remote branch is still yours and unchanged.

For shared phase branches, merge the latest base instead of rebasing the shared history:

~~~powershell
git fetch origin
git switch codex/phase-03-backend-service
git merge --no-ff origin/main
~~~

## Review and merge

1. Open a pull request from the task branch to its active phase branch, or from the phase branch to protected main when the phase is ready.
2. Confirm the PR names the GSD plan/requirements, includes a focused diff, updates docs/contracts where needed, and records validation results.
3. Require CI and security checks to pass. Review workflows, migrations, contracts, and auth changes carefully.
4. Squash-merge a single task branch into its phase branch. Merge the completed phase branch into main with a merge commit so the phase boundary remains visible.
5. Delete a merged short-lived task branch after the merge is verified. Keep protected main; do not delete an active phase branch before its final merge.

When a phase has no independent work, skip task branches and commit its GSD tasks directly on the phase integration branch. Do not create empty branches just to follow the table.

## Fix and hotfix flow

### Planned bug fix

Create codex/fix/<area>-<issue> from current main (or from the active phase branch if the issue is confined to unfinished phase work). Add or update the failing validation, fix the behavior, update the relevant GSD plan/validation/docs, run the checks named there, and merge through review. If the fix changes scope, update the roadmap/state and re-review the plan before implementing unrelated work.

### Production hotfix

1. Branch from the deployed release tag: git switch -c codex/hotfix/v0.1.1-session-fix v0.1.0.
2. Make the smallest safe change; add a regression check; run the hotfix verification and security review.
3. Merge the hotfix through a protected PR into main, then create a new patch release tag on the merged commit.
4. Bring the fix into any active phase branch through a reviewed merge or cherry-pick. Do not rewrite the hotfix branch after others have reviewed it.

Never tag or deploy an unreviewed hotfix branch directly. If the fix changes schema or API behavior, update its migration/contract and recovery plan before release.

## Tags and release checkpoints

Tags point to commits on merged main, never to a moving branch. Do not move or reuse an existing tag.

- **Phase milestone tags:** after a phase PR merges and its GSD summary, validation matrix, and .planning/STATE.md are complete, create an annotated tag such as phase-03-backend-service-complete. These preserve planning/implementation checkpoints; they are not production releases.
- **Release tags:** after Phase 6 approves a public release, tag the exact reviewed production commit using semantic versioning: v0.1.0, v0.1.1, v0.2.0, then v1.0.0 when the public release contract is stable. Patch = backward-compatible fix, minor = backward-compatible feature, major = incompatible API/product change.
- **Tag example:**

~~~powershell
git switch main
git pull --ff-only origin main
git tag -a phase-03-backend-service-complete -m "Phase 03 backend local acceptance passed"
git push origin phase-03-backend-service-complete
~~~

For a production release, use the verified release version and include the commit/image digest in the tag annotation or release notes:

~~~powershell
git tag -a v0.1.0 -m "Portfolio v0.1.0; image sha256:<verified-digest>"
git push origin v0.1.0
~~~

If tag signing is configured, use signed annotated tags (git tag -s). Do not create milestone/release tags until their stated evidence exists. A correction after a tag receives a new tag; never force-update the old one.

## Phase-to-branch completion checklist

- The plan/research/validation artifacts for the phase are reviewed and current.
- Every GSD plan task has a focused change and a reviewable commit.
- Required API contracts, architecture/setup/deployment docs, and security artifacts match the implementation.
- Automated checks pass; manual/browser/owner gates have recorded outcomes without secrets or private drafts.
- The phase summary, validation matrix, roadmap status, and state handoff agree.
- The phase PR is merged to main; only then create its milestone tag.
- Production tags are reserved for the Phase 6 release gate and the exact image digest promoted through staging.
