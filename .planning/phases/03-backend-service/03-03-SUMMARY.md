# Phase 03 Plan 03: Public & Admin Content APIs, JSONB Mapping, and Lifecycle Operations Summary

## Overview
- **Phase:** 03-backend-service
- **Plan:** 03
- **Branch:** `codex/phase-03/plan-03-content-api`
- **Parent Branch:** `codex/phase-03-backend-service`
- **Status:** Complete & Verified

## Delivered Artifacts
1. **Public Read Endpoints (`PublicContentController.java`):**
   - Base path: `/api/v1/public`
   - `GET /api/v1/public/profile`: Published profile projection with social links (`ProfileDto`).
   - `GET /api/v1/public/contact`: Read-only contact data loaded from version-controlled `contact/contact.yaml` (`ContactDto`). Proved `POST /api/v1/public/contact` is denied and not routed.
   - `GET /api/v1/public/journey`: Published experience and career milestones with pagination metadata (`PageResult<JourneyDto>`).
   - `GET /api/v1/public/projects`: Published project entries with technologies, links, and pagination (`PageResult<ProjectDto>`).
   - `GET /api/v1/public/articles`: Published articles with pagination and optional category filtering (`PageResult<ContentSummaryDto>`). Drafts and archived records are strictly excluded from lists.
   - `GET /api/v1/public/articles/{slug}`: Published article detail with markdown content. Direct slug lookup for draft or archived items returns HTTP 404.
   - `GET /api/v1/public/pages/{slug}`: Published general markdown pages. Drafts and nonexistent slugs return HTTP 404.

2. **Admin CMS Lifecycle Endpoints (`AdminContentController.java`):**
   - Base path: `/api/v1/admin/{contentType}` (secured with `hasRole('OWNER')` and CSRF protection)
   - `GET /api/v1/admin/{contentType}`: Paginated CMS content list with optional status filter (`DRAFT`, `PUBLISHED`, `ARCHIVED`).
   - `POST /api/v1/admin/{contentType}`: Creates draft entry with audit metadata (`createdBy`, `updatedBy`, `createdAt`), validates input, checks slug uniqueness, and returns `201 Created` with `Location` header. Duplicate slug returns safe HTTP 409 Conflict.
   - `GET /api/v1/admin/{contentType}/{id}`: Retrieves single entry for owner editing.
   - `PUT /api/v1/admin/{contentType}/{id}`: Updates editable content fields while enforcing slug uniqueness and updating `updatedAt`.
   - `DELETE /api/v1/admin/{contentType}/{id}`: Performs soft-delete by setting status to `ARCHIVED` (`204 No Content`).
   - `POST /api/v1/admin/{contentType}/{id}/publish`: Validates and transitions draft to `PUBLISHED`, stamping `publishedAt` timestamp.
   - `POST /api/v1/admin/{contentType}/{id}/unpublish`: Restores published entry to `DRAFT`.

3. **Domain Entities, DTOs & Service Layer:**
   - `ContentType.java`: Enum mapping API path segments (`articles`, `projects`, `experience`, `pages`, `profile`) to database identifiers.
   - `ContentInput.java`: Typed input record with slug validation (`@ValidSlug`) and secure cover image URI inspection.
   - `AdminContentDto.java`: Full owner content representation and `AdminContentDto.PageResult`.
   - `PublicContentDto.java`: Strongly typed public projection records (`ProfileDto`, `ContactDto`, `ContentSummaryDto`, `JourneyDto`, `ProjectDto`, `ArticleDto`, `PageMetadata`, `PageResult`).
   - `ContentService.java`: Transactional business service handling JSONB mapping, centralized `PUBLISHED` filtering, and audit tracking.
   - `GlobalExceptionHandler.java`: Enriched RFC 7807 `ProblemDetail` responses with required fields (`type`, `title`, `status`, `code`, `requestId`, `errors`).

4. **Automated Testing Suite:**
   - `AdminContentApiTest.java`: Verifies anonymous write rejection (401), missing CSRF denial (403), draft creation, duplicate slug conflict (409), and complete CMS lifecycle (Create -> Get -> Update -> Publish -> Unpublish -> Archive).
   - `PublicContentApiTest.java`: Verifies public profile, YAML-backed contact, rejection of POST to contact, published-only filtering (drafts/archived excluded from lists and direct slug lookups return 404), and journey/project pagination.
   - Full suite compiles and passes (`20 tests total, 0 failures, 0 errors`).

5. **Contract Verification:**
   - Validated against Redocly CLI (`redocly/cli:2.82.0`) via `infra/scripts/validate-openapi.ps1`: **0 errors**.

## Verification
- `cd backend; .\mvnw.cmd test`: Build Success with 0 errors.
- `infra/scripts/validate-openapi.ps1`: OpenAPI specification is valid (0 errors).
- Live Docker container (`infra-backend-1`): Tested all public endpoints (`/profile`, `/contact`, `/articles`, `/projects`, `/journey`) returning HTTP 200 with XSRF-TOKEN cookies and valid JSON bodies.

## Next Steps
- Commit Plan 03 changes to `codex/phase-03/plan-03-content-api`.
- Switch to `codex/phase-03-backend-service` and merge with `--no-ff`.
- Advance to Plan 03-04 (`03-04-PLAN.md`): Local runtime hardening, GitHub CI/CD workflows, and final acceptance criteria.
