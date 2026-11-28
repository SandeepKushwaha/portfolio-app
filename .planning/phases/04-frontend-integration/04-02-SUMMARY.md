---
phase: 04-frontend-integration
plan: 02
status: complete
date: 2026-11-28
files_modified:
  - frontend/deno.json
  - frontend/deno.lock
  - frontend/app/api/openapi.d.ts
  - frontend/app/api/client.ts
  - frontend/app/api/errors.ts
  - frontend/app/api/public.ts
  - frontend/app/api/owner.ts
  - frontend/src/api/openapi.d.ts
  - frontend/src/api/client.ts
  - frontend/src/api/errors.ts
  - frontend/src/api/public.ts
  - frontend/src/api/owner.ts
  - frontend/tests/api_client_test.ts
  - frontend/tests/api-client.test.ts
  - .planning/phases/04-frontend-integration/04-RESEARCH.md
requirements: [PORT-08, CMS-04]
---

# Phase 04 Plan 02: OpenAPI 3.1 Type Generation, Contract Client, and Error Handling Summary

## Executive Summary
Plan 04-02 establishes a contract-driven, type-safe API boundary connecting the React 19 / Deno 2 frontend with the Spring Boot backend using the authoritative OpenAPI 3.1 contract (`contracts/openapi.yaml`). The client provides strict architectural separation between anonymous public reads (`credentials: "omit"`, no mutable draft caching) and session-backed owner operations (`credentials: "include"`, `Cache-Control: "no-store"`, automatic CSRF token acquisition and header injection).

## Package Verification Checkpoint (Task 1)
- **Selected Tool:** `openapi-typescript@^7.13.0` (pinned to 7.13.0).
- **Audit Findings:** Official project from `github.com/openapi-ts/openapi-typescript`. Fully compatible with Deno 2 under `--allow-read --allow-write --allow-env --allow-sys`.
- **Scope Boundary:** Restricted to type-only declaration generation (`frontend/app/api/openapi.d.ts`). No third-party runtime fetch client is introduced; all HTTP calls use standard native Web `fetch`.
- **Approval Record:** Human verification approved and recorded in `.planning/phases/04-frontend-integration/04-RESEARCH.md`.

## Key Implementations & Boundaries

1. **Deterministic Type Generation (`deno task openapi:generate`):**
   - Script task defined in `frontend/deno.json`:
     ```json
     "openapi:generate": "deno run --allow-read --allow-write --allow-env --allow-sys npm:openapi-typescript@^7.13.0 ../contracts/openapi.yaml -o app/api/openapi.d.ts"
     ```
   - Accurately generates paths, parameters, schemas, and operations representing the full contract.

2. **RFC 7807 Problem Details & Safe Error Handling (`frontend/app/api/errors.ts`):**
   - Implements `ProblemDetail` interface and `ApiError` class.
   - `toSafeApiError(response)` safely extracts RFC 7807 metadata (`title`, `status`, `detail`, `code`, `requestId`).
   - Strips backend stack traces, SQL error diagnostics, and framework class names from user-facing details.

3. **Native Fetch Client Boundary (`frontend/app/api/client.ts`):**
   - Resolves `API_BASE_URL` with environment overrides or default `http://localhost:8080`.
   - `buildUrl` safely serializes query parameters.
   - Gracefully resolves `204 No Content` to `undefined` without JSON parse exceptions.

4. **Public Read Operations (`frontend/app/api/public.ts`):**
   - Pure anonymous operations with `credentials: "omit"`.
   - Maps backend `experience` to public `/journey` route with contract pagination envelope (`items` and `page`).
   - Maps general pages via `/api/v1/public/pages/{slug}`.
   - Profile and YAML/Markdown contact reads with no submission endpoint in v1.

5. **Owner Session & CMS Operations (`frontend/app/api/owner.ts`):**
   - Enforces `credentials: "include"` and `Cache-Control: "no-store"`.
   - Automatically queries `GET /api/v1/auth/csrf` to retrieve CSRF tokens and attaches the token header (`X-CSRF-TOKEN`) for mutating HTTP methods (`POST`, `PUT`, `DELETE`, `PATCH`).
   - Owner login via form-urlencoded submission and session rotation.
   - CMS CRUD operations for all content types (`articles`, `projects`, `experience`, `pages`, `profile`).
   - Archive mapping (`DELETE /api/v1/admin/{contentType}/{id}`).

## Verification Results
- **Type Checking:** `deno task check` passed with 0 errors across all routes, API clients, and tests.
- **Linting:** `deno task lint` passed with 0 problems.
- **Formatting:** `deno task fmt:check` verified clean formatting.
- **Unit Tests:** `deno task test` executed 28 tests across 3 suites:
  - `tests/api_client_test.ts`: 13 passed, 0 failed.
  - `tests/api-client.test.ts`: 13 passed, 0 failed.
  - `tests/scaffold_test.ts`: 2 passed, 0 failed.
  - Total: **28 passed, 0 failed**.
- **Production Build:** `deno task build` successfully produced client assets and Web Streams SSR bundle (`build/server/index.js`).
