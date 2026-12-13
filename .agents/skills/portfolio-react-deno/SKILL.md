---
name: portfolio-react-deno
description: Use when planning, implementing, reviewing, or debugging this repository's React/Deno portfolio frontend and its Spring API integration.
---

# Portfolio React + Deno workflow

Use this skill for the `frontend/` application in this monorepo. Read `.planning/PROJECT.md`, `.planning/STATE.md`, the relevant phase plan, `docs/architecture/frontend.md`, `contracts/openapi.yaml`, and `frontend/README.md` before making frontend changes.

## Repository boundaries

- `frontend/` and `backend/` are separate applications in one root Git repository. Do not create nested repositories.
- The frontend owns rendering, visitor navigation, owner-facing forms, and accessible interaction. Spring owns authentication, authorization, validation, persistence, publication state, and API error semantics.
- Use only the shared OpenAPI contract for endpoint paths and DTOs. A contract change must be coordinated with backend implementation and documented before client code assumes it.
- Use the Deno runtime/toolchain for frontend commands. Keep exact versions and runnable task names in `frontend/README.md` and `frontend/deno.json` after Phase 4 selects them.

## Data and security flow

- Public routes use anonymous published-content operations only (`credentials: "omit"`). Never fetch admin data for public SSR or expose draft/editor fields in HTML, metadata, logs, or cacheable responses.
- Owner routes are a user interface boundary only; backend authorization remains authoritative. Use the server-side session cookie, `credentials: "include"` for the exact configured API origin, and the documented CSRF token flow for authentication and unsafe writes (including multipart uploads to `/api/v1/admin/media/upload`).
- Never store credentials, session identifiers, or CSRF tokens in local/session storage. Do not log request bodies, cookies, secrets, contact values, or private drafts.
- Treat API values, Markdown, paths, and URLs as untrusted. Use the approved Markdown renderer (`rehype-sanitize`), safe URL helpers (`isSafeExternalUrl`), and `<`-escaped JSON/script serialization (`serializeJsonLd`, `window.__ENV__`); raw authored HTML remains disabled unless a reviewed plan changes that invariant.
- Visitor contact inquiries use `POST /api/v1/public/inquiries` with `credentials: "omit"`, the `websiteUrl` honeypot field, and RFC 7807 `400`/`429` error handling; view counters use `sessionStorage`-deduped `POST /api/v1/public/{articles|projects}/{slug}/view` with zero cookies or PII. Do not add third-party trackers or uncontracted telemetry.

## Rendering and interaction

- Preserve the selected SSR/framework mode and Deno-compatible server entry. Public routes must return direct-loadable HTML with route-specific metadata before client hydration and preserve Zero-FOUC theme/accent/layout-width initialization (`THEME_INIT_SCRIPT` + `uiStore` + `queryClient`).
- Compose UI from centralized `app/components/ui/*` primitives (`Tailwind CSS v4` tokens), `MotionPrimitives` (respecting reduced motion), and SSR-safe dynamic Three.js (`ThreeBackground`).
- Keep loading, empty, not-found, and recoverable error states distinct. Preserve stable slugs and API pagination semantics.
- Use semantic landmarks, heading order, keyboard operation, visible focus, responsive layouts, and meaningful or intentionally decorative image alternatives. Do not claim WCAG conformance beyond recorded evidence.
- Do not invent the owner's biography, dates, employers, outcomes, contact details, or imagery. Use approved PostgreSQL `site_settings` / CMS content or neutral/deferred states.

## Verification and delivery

- Run only the Deno tasks recorded by the current frontend scaffold and phase validation matrix; do not invent task names before `deno.json` exists.
- Frontend CI runs in the root repository alongside backend and contract jobs. Keep jobs independently runnable and use path-aware triggers only if shared contract, workflow, or infrastructure changes still trigger the required cross-app checks.
- `frontend/Dockerfile` is the production container boundary for the Deno SSR app once implemented. Build it independently from the backend image; root `infra/compose.yaml` owns local service orchestration. Do not embed the backend or database in the frontend image.
- Follow `docs/development/git-workflow.md`; use root-level phase/task branches and commits, not per-app Git repositories.
