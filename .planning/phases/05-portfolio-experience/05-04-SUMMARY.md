# Phase 05 Plan 04: PostgreSQL Site Settings (V3), JSONB Category Pagination, Sanitized `__ENV__` & CMS Settings UI Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-04` (Wave 4)
- **PR / Issue / Commit:** PR #31 · Issue #30 · `c63c523`..`7ca8751` (`66020ab`)
- **Date:** 2026-12-06
- **Requirements:** `PORT-01`, `PORT-05`, `PORT-08`, `PORT-10`, `CMS-04`, `CMS-05`, `CMS-07`
- **Status:** Complete (independently verified in `05-VERIFICATION.md`; settings/pagination integration test deferred to Phase 6)

## Delivered Artifacts

1. **Flyway V3 Migration & Backend Domain (`V3__site_settings_and_contact.sql`, `SiteSettingsEntity.java`, `SiteSettingsRepository.java`, `SiteSettingsDto.java`, `SiteSettingsInput.java`, `SiteSettingsService.java`, `SiteSettingsServiceImpl.java`):**
   - Added PostgreSQL `site_settings` table with seeded `'default'` row (`owner_name`, `role_headline`, `hero_subtitle`, `short_bio`, `seo_tagline`, `email`, `location`, `is_available`, `availability_status`, `get_in_touch_heading`, `get_in_touch_copy`, `resume_url`, `default_og_image_url`, `footer_note`, `social_links JSONB`, `default_theme`, `default_accent`, `custom_meta JSONB`) and `contact/contact.yaml` fallback.
   - Created functional index `idx_content_entry_payload_category` on `content_entry ((LOWER(payload->>'category'))) WHERE content_type = 'ARTICLE' AND status = 'PUBLISHED'`.
   - Extended `PublicContentDto` (`ContentSummaryDto`, `ProjectDto`, `ArticleDto`) and `AdminContentDto` with `viewCount`, `category`, `tags`, and server-computed `readingTimeMinutes` (200 wpm).
   - Fixed `ContentEntryRepository` / `ContentService.listPublicArticles` category pagination using native PostgreSQL JSONB filtering before pagination so `totalElements` and `totalPages` are exact.

2. **Public/Admin Controllers & Contract Sync (`PublicContentController.java`, `AdminSettingsController.java`, `contracts/openapi.yaml`, `contracts/postman/portfolio-backend.postman_collection.json`, `frontend/app/api/openapi.d.ts`, `public.ts`, `owner.ts`):**
   - Exposed `GET /api/v1/public/settings` and DB-backed `GET /api/v1/public/contact`.
   - Exposed `ROLE_OWNER` + CSRF-protected `GET/PUT /api/v1/admin/settings` and compatibility aliases `GET/PUT /api/v1/admin/contact`.
   - Synchronized OpenAPI 3.1, Postman collection, and TypeScript types. (The planned `SiteSettingsAndPaginationIntegrationTest.java` was not created; backend integration coverage for settings/pagination is a Phase 6 follow-up per `05-VERIFICATION.md`.)

3. **SSR `__ENV__` Injection & CMS Settings UI (`frontend/app/root.tsx`, `home.tsx`, `admin.tsx`, `SignInForm.tsx`, `ContentForm.tsx`, `ContentStatusActions.tsx`, `ContactSettingsForm.tsx`, `frontend/tests/admin_content_test.tsx`):**
   - Added `root.tsx` `loader()` fetching `getPublicSettings()` and injecting sanitized browser `window.__ENV__ = { API_BASE_URL }` (from `PUBLIC_API_BASE_URL` / `VITE_API_BASE_URL`, never Docker-internal `API_BASE_URL`), `<`-escaped, plus SSR `defaultTheme` and `defaultAccent`.
   - Refactored `SignInForm.tsx`, `ContentForm.tsx`, `ContentStatusActions.tsx`, and `admin.tsx` onto centralized `ui/` primitives and added `ContactSettingsForm.tsx` for live CMS management.

## Verification Evidence
- `./mvnw -B verify`: PASS (unit + Testcontainers integration suite when Docker available)
- `deno task openapi:generate` & `deno task postman:sync` (`git diff --exit-code contracts/postman/`): PASS
- `deno task fmt:check`, `deno task lint`, `deno task check`, `deno task test`, `deno task build`: PASS

## Threat Flags
- **XSS-Safe `__ENV__` Serialization:** `root.tsx` validates `publicApiBaseUrl` protocol (`http:` / `https:`) and escapes `<` as `\u003c` inside `window.__ENV__` JSON serialization.
- **URL Validation on Settings:** `SiteSettingsServiceImpl` validates `resumeUrl`, `defaultOgImageUrl`, and `socialLinks[].url` against safe URL policies; `/api/v1/admin/settings` enforces `ROLE_OWNER` + CSRF.
