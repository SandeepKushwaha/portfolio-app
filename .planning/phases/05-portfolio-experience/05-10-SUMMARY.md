# Phase 05 Plan 10: Owner Image Upload, Public Media Delivery & Local Compose Diagnostics Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-10` (Wave 5)
- **PR / Issue / Commit:** PR #56 · Issue #55 · `81d9b9e`, `edbbeb2`, `871fb02` (`6885cff`)
- **Review Gate:** `05-10-REVIEW.md` (deep review PASSED, 0 open findings)
- **Date:** 2026-12-07
- **Requirements:** `CMS-08`, `CMS-01`, `CMS-03`
- **Status:** Complete & Verified

## Delivered Artifacts

1. **Flyway V6 Media Storage & Backend Controller (`V6__media_assets.sql`, `MediaAssetEntity.java`, `MediaAssetRepository.java`, `MediaController.java`, `GlobalExceptionHandler.java`, `MediaControllerTest.java`):**
   - Created `media_assets` table (`id UUID PK`, `storage_key`, `content_type` restricted to `image/png` | `image/jpeg`, `size_bytes` 1..5,242,880, `created_at`, `created_by`).
   - Implemented `MediaController`:
     - `POST /api/v1/admin/media/upload` (`ROLE_OWNER` + CSRF): enforces 5 MB limit (413 ProblemDetail via `GlobalExceptionHandler`), validates PNG/JPEG magic bytes, checks `ImageReader` dimensions/pixel bounds (`<= 12000px`, `<= 40M` pixels) before decode, re-encodes via `ImageIO` to strip metadata/reject active formats (such as SVG), and writes opaque UUID filenames under `app.media.storage-path`.
     - `GET /api/v1/public/media/{id}`: streams stored bytes with `X-Content-Type-Options: nosniff`, `Content-Disposition: inline`, and 365-day immutable public cache headers.
   - Added `MediaControllerTest.java` and ADR `.planning/decisions/0004-media-asset-storage.md`.

2. **OpenAPI, Postman & Frontend Upload UI (`contracts/openapi.yaml`, `contracts/postman/portfolio-backend.postman_collection.json`, `frontend/app/api/openapi.d.ts`, `owner.ts`, `ImageUploadField.tsx`, `ContactSettingsForm.tsx`, `ContentForm.tsx`):**
   - Added upload/public media operations to OpenAPI 3.1, Postman, `openapi.d.ts`, and `owner.ts`.
   - Built `ImageUploadField.tsx` combining URL input, accessible upload button, multipart `FormData` upload with CSRF, live preview, and RFC 7807 error display; wired into `ContactSettingsForm.tsx` (`avatarUrl`, `coverImageUrl`, `logoUrl`) and `ContentForm.tsx` (`coverImageUrl`).
   - Added unit tests in `frontend/tests/image-upload-field_test.tsx` and `frontend/tests/api_client_test.ts`.

3. **Docker Volume & Local Profile Diagnostics (`backend/Dockerfile`, `infra/compose.yaml`, `application-development.yml`, `application-test.yml`, `docs/development-setup.md`, `backend/README.md`):**
   - Mounted named volume `portfolio_media` at `/var/lib/portfolio/media` for non-root backend container (`appuser:10001`).
   - Added `development` and `test` Spring profiles for formatted SQL diagnostics in local Compose while keeping default/production profiles quiet.

## Verification Evidence
- `cd backend && ./mvnw -B verify`: PASS (24 unit/slice tests, 0 failures; 15 Testcontainers Docker tests skipped on Windows pipe)
- `cd frontend && deno task fmt:check && deno task lint && deno task check && deno task test && deno task build`: PASS (111/111 frontend tests)
- `deno task postman:sync` + `git diff --exit-code contracts/postman/`: PASS
- `05-10-REVIEW.md`: PASS (0 findings remaining)

## Threat Flags
- **Active Content & Bomb Mitigation (`CR-01`, `WR-01`):** Rejects SVG/HTML/WebP, checks `ImageReader` bounds before raster allocation, re-encodes PNG/JPEG bytes, maps >5 MB uploads to HTTP 413 ProblemDetail, stores opaque UUID filenames outside web roots, and serves public bytes with `X-Content-Type-Options: nosniff`.
- **Profile Log Hygiene:** `development`/`test` SQL bind logging is isolated from default/production Spring profiles.
