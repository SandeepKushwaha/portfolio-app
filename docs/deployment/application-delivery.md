# Monorepo Git, CI, and container delivery

## Repository model

This project uses **one root Git repository** for `backend/`, `frontend/`, `contracts/`, `docs/`, `infra/`, and `.planning/`. The backend and frontend are independently developable applications, not nested repositories. Their separate build contexts, image names, and CI jobs do not require independent `.git` directories. This preserves one reviewed change history for API-contract changes that affect both apps and gives agents one shared planning/memory source.

Use the root [Git workflow](../development/git-workflow.md) for branches, commits, pull requests, rebase/merge, fix/hotfix, and tags. Phase branches contain the coordinated phase work; task branches may isolate independent frontend/backend contributions. If the project later needs separate permission boundaries, independent release calendars, or different repository ownership, revisit the monorepo decision explicitly before splitting repositories.

## Development and Docker boundaries

| Component | Local development | Build/deploy artifact |
|---|---|---|
| Backend | Spring Boot app, optionally containerized through root Compose. | Independent `backend/Dockerfile` API image. |
| Database | PostgreSQL container in root `infra/compose.yaml`, private Compose network, named local volume. | Managed/private PostgreSQL or operator-managed database selected at the Phase 6 gate; never package DB in app images. |
| Frontend | React/Deno dev server as a separate process, configured to call the local API origin. | Independent `frontend/Dockerfile` Deno SSR image, planned in Phase 6. |
| Shared API | Versioned `contracts/openapi.yaml`; frontend and backend do not share private source models. | Contract lint plus backend endpoint and frontend mapping/type compatibility checks. |

The local stack can run API/database in Docker while the Deno dev server runs on the host for quick refresh. The frontend production image must run the selected SSR server for dynamic article/page routes; a static-only export is insufficient unless a future architecture change proves all required routes remain server-rendered and directly addressable.

## GitHub Actions plan

```mermaid
flowchart TD
    REPO["Monorepo Commit / Pull Request (MR)"] --> CI["GitHub Actions CI Pipeline (.github/workflows/ci.yml)"]

    subgraph CIJobs["Parallel CI Validation Jobs"]
        BE_TEST["Backend Verification\n(Maven Wrapper test & verify)"]
        FE_TEST["Frontend Lint & Test\n(Deno fmt, lint, check, test)"]
        OAS_LINT["Contract Lint\n(Redocly CLI on openapi.yaml)"]
        DOC_BUILD["Docker Image Builds\n(Multi-stage non-root OCI images)"]
    end

    CI --> BE_TEST
    CI --> FE_TEST
    CI --> OAS_LINT
    CI --> DOC_BUILD

    BE_TEST --> ARTIFACTS["Generate Immutable Artifacts (Commit SHA Tagged)"]
    FE_TEST --> ARTIFACTS
    OAS_LINT --> ARTIFACTS
    DOC_BUILD --> ARTIFACTS

    subgraph PromotionFlow["UAT & Production Promotion Pipeline"]
        REGISTRY["Container Registry (Immutable Digests)"]
        UAT_DEPLOY["Deploy to UAT Environment"]
        UAT_VERIFY["Automated Integration & Smoke Tests"]
        GATE{"Quality & Owner Approval"}
        PROD_PROMOTED["Promote Exact Same Digest to PROD\n(Rolling Zero-Downtime Release)"]
    end

    ARTIFACTS --> REGISTRY
    REGISTRY --> UAT_DEPLOY
    UAT_DEPLOY --> UAT_VERIFY
    UAT_VERIFY --> GATE
    GATE -->|Approved| PROD_PROMOTED
    GATE -->|Rejected| HALT["Halt & Fix on Task Branch"]
```

Keep one root workflow with separate, least-privilege jobs:

1. **Backend:** Maven formatting/build/unit/integration checks; ephemeral PostgreSQL; migration, session/security, and container checks.
2. **Frontend:** pinned Deno runtime; the exact `fmt:check`, lint, check, test, build tasks recorded in `frontend/deno.json` and README; frontend image build when the Dockerfile exists.
3. **Contract:** validate OpenAPI and fail on contract/type or API mapping drift.
4. **Integrated:** start the local Compose API/database, run frontend smoke against it, and verify public SSR behavior using the two independently built images where applicable.

Changes to one app may use path filters for routine checks, but changes to `contracts/`, `.github/workflows/`, root/infra Docker configuration, shared architecture/security docs, or GSD requirements must trigger relevant cross-app jobs. Pull requests receive no production secrets. Pin reviewed third-party actions, use least permissions, and retain commit-to-artifact provenance.

## Build, UAT promotion, and release identity

- Build backend and frontend images independently from the same reviewed Git commit when both changed or a release candidate is prepared.
- Name artifacts by application and tag each with the source commit; record **both** immutable image digests, SBOMs, provenance, scan results, and workflow run in the release evidence.
- Promote the exact tested backend digest and frontend digest together through UAT (staging) and production. Do not rebuild either artifact between checks and promotion.
- Refer to [docs/deployment/uat-prod-deployment-guide.md](uat-prod-deployment-guide.md) for the complete UAT and Production deployment architecture, ingress configuration, database backup/recovery policies, and environment secret matrices.
- The selected host must run the Deno SSR frontend and Spring API, route public traffic and API calls safely, provide health/readiness behavior, support protected secrets, and preserve the reviewed cookie/CSRF/CORS topology. A single origin/reverse proxy is configured to eliminate cross-site cookie constraints.
- Keep database migrations compatible with the previous and new backend image using the expand-and-contract pattern. Database backups/restores follow the PostgreSQL recovery plan; application images remain stateless and do not contain secrets or user data.

No provider, public domain, registry, deployment workflow, or production credentials are selected until Phase 3 local acceptance and Phase 6 quality/recovery evidence pass. See [backend delivery controls](backend-delivery.md), [frontend architecture](../architecture/frontend.md), and the Phase 6 hosting gate.
