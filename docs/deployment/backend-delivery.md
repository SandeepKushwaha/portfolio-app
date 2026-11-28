# Backend GitHub delivery plan

Status: provider-neutral plan. Hosting selection is intentionally postponed until Phase 3 local backend acceptance and Phase 6 whole-application quality/recovery checks pass.

## Repository policy

Use the project-wide [Git branching and release workflow](../development/git-workflow.md) for phase/task branches, rebases, fixes/hotfixes, PR merges, and phase/release tags.

This document describes the backend API pipeline and controls. The frontend is a second independently built application in the same root repository; see [monorepo application delivery](application-delivery.md) for frontend CI, Deno SSR image, cross-app contract checks, and promotion of the two immutable image digests together.

- Keep `main` protected. Require pull requests, at least one review (self-review checklist for a solo project), required CI checks, and no force pushes.
- Use short-lived branches named by feature/fix/phase. Commit coherent changes; link commits/PRs to requirements or plan tasks.
- Require review for changes to `.github/workflows/`, `backend/`, `contracts/`, security docs, and database migrations.
- Use CODEOWNERS when collaborators are added. Protect production environment separately from branch rules.

## Pull request workflow

Required checks after implementation exists:

1. Formatting and compile/package.
2. Unit and integration checks, including PostgreSQL-backed integration and security route matrix.
3. OpenAPI validation and backward-compatibility review.
4. Dependency vulnerability and secret scanning.
5. Container build and image vulnerability scan.
6. Review of database migrations for backward/forward compatibility and rollback impact.

Actions use least-privilege `permissions`, avoid passing untrusted pull-request text into shell scripts, and pin third-party actions to reviewed immutable versions/SHAs where practical. Forked PR workflows receive no deployment secrets.

## Image and release identity

- Build OCI image once from the reviewed commit and tag it with immutable commit SHA; add a release version tag for human use.
- Record source commit and build metadata. Do not use mutable `latest` as the only production identifier.
- Push to the selected registry only from a trusted protected branch or release tag.
- Keep runtime configuration outside image layers. Scan and review base image and dependencies.

## Deployment gate after local validation

After Phase 3 local acceptance and Phase 6 quality/recovery evidence pass, choose the hosting platform and registry at the Phase 6 owner checkpoint. Then create a protected GitHub Environment with deployment approvals as appropriate, branch/tag restrictions, health verification, rollback procedure, and provider-specific pipeline. Prefer GitHub OIDC with narrowly scoped cloud role trust over long-lived cloud keys where the platform supports it. Otherwise store the minimum credentials in protected environment secrets, rotate them, and scope access tightly.

Before deployment, define:

- Domain, TLS termination, public API/frontend origins, cookie same-site/CORS behavior.
- Secret and OIDC trust configuration for the identity provider, database, and email only if contact submissions are later approved.
- Database migration ordering, backup/restore responsibility, retention, and rollback compatibility.
- Health/readiness path, deployment success criteria, logs/metrics/alerts, and recovery owner.

## Release and rollback flow

Detailed operational instructions and pipeline diagrams are documented in the [UAT and Production Deployment Guide](uat-prod-deployment-guide.md).

1. Merge reviewed change to protected `main`; CI must pass.
2. Publish image tagged with commit SHA and create signed/reviewed release tag when appropriate.
3. Deploy to UAT (staging) via protected environment pipeline.
4. Verify health (`/api/v1/health` and `/api/v1/health/ready`), public API contract, owner login, CMS writes, published/draft visibility, and database migrations.
5. Promote exact image digest to production; do not rebuild a different image for promotion.
6. On failure, restore prior image digest and use an explicitly compatible migration rollback or forward-fix plan. Restore database backup only under documented recovery procedure.

No provider-specific workflow file is added until the post-quality/recovery hosting decision.

The operational verification, owner checkpoint, and conditional staging/release sequence are planned in [Phase 6 research](../../.planning/phases/06-quality-launch/06-RESEARCH.md), [Phase 6 validation matrix](../../.planning/phases/06-quality-launch/06-VALIDATION.md), [quality/recovery plan](../../.planning/phases/06-quality-launch/06-01-PLAN.md), [hosting decision](../../.planning/phases/06-quality-launch/06-02-PLAN.md), and [staging/release plan](../../.planning/phases/06-quality-launch/06-03-PLAN.md).
