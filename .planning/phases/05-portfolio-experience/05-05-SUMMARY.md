# Phase 05 Plan 05: Visitor Inquiries (V4), Privacy-Safe View Counters, Security Exemptions & Admin Inbox/Analytics Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-05` (Wave 5)
- **PR / Issue / Commit:** PR #33 · Issue #32 · `19dc2ea` (`d5a823e`)
- **Date:** 2026-12-06
- **Requirements:** `PORT-03`, `PORT-04`, `PORT-05`, `PORT-08`, `CMS-06`, `CMS-07`
- **Status:** Complete (independently verified in `05-VERIFICATION.md`; inquiry/view integration test deferred to Phase 6)

## Delivered Artifacts

1. **Flyway V4 Migration & Backend Services (`V4__visitor_inquiries_and_views.sql`, `VisitorInquiryEntity.java`, `ContentEntry.java`, `VisitorInquiryRepository.java`, `ContentEntryRepository.java`, `VisitorInquiryServiceImpl.java`, `SecurityConfig.java`):**
   - Created `visitor_inquiry` table (`NEW`/`READ`/`REPLIED`/`ARCHIVED` status constraint, `inquiry_category`, `project_budget`, `timeline`, `ip_hash`) and added `view_count BIGINT NOT NULL DEFAULT 0` to `content_entry`.
   - Implemented `VisitorInquiryServiceImpl` with `websiteUrl` honeypot silent-drop, daily UTC-date salted SHA-256 IP hashing, bounded (`MAX_TRACKED_IPS = 10_000`) sliding-window rate limiter (`3` inquiries / `10 min` -> HTTP `429`), status triage, delete, and analytics aggregation (`totalViews`, published counts, top 10 content items, unread/total inquiry counts).
   - Added atomic `@Modifying` `incrementPublishedViewCount` query strictly for `PUBLISHED` entries.
   - Updated `SecurityConfig.java` to `.permitAll()` and `.csrf(...ignoringRequestMatchers(...))` for stateless `POST /api/v1/public/inquiries`, `/api/v1/public/articles/*/view`, and `/api/v1/public/projects/*/view`.

2. **Public/Admin Controllers & Contract Sync (`PublicInquiryController.java`, `PublicContentController.java`, `AdminInquiryController.java`, `AdminAnalyticsController.java`):**
   - Exposed `POST /api/v1/public/inquiries` (returning `201` for real submissions, `200`/`202` dummy response for honeypot hits) and `POST /api/v1/public/{articles|projects}/{slug}/view` (`204` on published slug, `404` otherwise).
   - Exposed `ROLE_OWNER` endpoints: `GET /api/v1/admin/inquiries`, `PUT /api/v1/admin/inquiries/{id}/status`, `DELETE /api/v1/admin/inquiries/{id}`, and `GET /api/v1/admin/analytics/summary`.
   - Updated `contracts/openapi.yaml`, `contracts/postman/portfolio-backend.postman_collection.json`, `frontend/app/api/openapi.d.ts`, `public.ts`, and `owner.ts`. (The planned `InquiryAndViewCounterIntegrationTest.java` was not created; inquiry/view backend integration coverage is a Phase 6 follow-up per `05-VERIFICATION.md`.)

3. **Frontend Contact Inquiry Form, View Beacons & Admin Analytics/Inbox (`frontend/app/lib/viewBeacon.ts`, `routes/contact.tsx`, `routes/article.$slug.tsx`, `routes/projects.tsx`, `routes/admin.tsx`, `components/admin/InquiryInbox.tsx`, `components/admin/AnalyticsOverview.tsx`):**
   - Created `viewBeacon.ts` using `sessionStorage` per-session deduplication and `credentials: "omit"` without cookies or visitor PII.
   - Upgraded `contact.tsx` with DB-backed contact details, availability beacon, privacy notice, and "Work with Me" inquiry form (hidden `websiteUrl` honeypot, RFC 7807 `400`/`429` error handling).
   - Wired `recordContentViewOnce` into `article.$slug.tsx` (project-view tracking remains dormant until a project detail route exists — Phase 6 follow-up), and added `AnalyticsOverview.tsx` and `InquiryInbox.tsx` tabs in `admin.tsx`.

## Verification Evidence
- `./mvnw -B verify`: PASS
- `deno task openapi:generate` & `deno task postman:sync` (`git diff --exit-code contracts/postman/`): PASS
- `deno task fmt:check`, `deno task lint`, `deno task check`, `deno task test`, `deno task build`: PASS

## Threat Flags
- **Anti-Spam & Privacy (`T-05-05`):** Plaintext visitor IPs are never persisted; IPs are hashed with a UTC daily salt (`SHA-256`) solely for bounded sliding-window rate limiting, while honeypot bots are silently dropped without persisting rows.
- **Stateless CSRF Exemptions:** Scoped strictly to anonymous public inquiry submission and view beacons; all `/api/v1/admin/**` routes retain `ROLE_OWNER` + CSRF protection.
