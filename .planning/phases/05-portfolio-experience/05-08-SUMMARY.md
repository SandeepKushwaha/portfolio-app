# Phase 05 Plan 08: Footer CMS Entry, 4-Tab Admin Redesign & Inquiry Inbox Triage Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-08` (Wave 4)
- **PR / Issue / Commit:** PR #41 · Issue #40 · `d5c98f1` (`3f22dc4`), with session-refresh & footer contrast polish in PR #43 (`9441157`) and PR #47 (`a7d8c32`)
- **Date:** 2026-12-06
- **Requirements:** `PORT-08`, `PORT-09`
- **Status:** Complete & Verified

## Delivered Artifacts

1. **Visitor-Only Public Header & Footer CMS Link (`frontend/app/components/SiteHeader.tsx`, `frontend/app/components/SiteFooter.tsx`):**
   - Removed the Owner Login / Admin link from `SiteHeader.tsx` desktop and mobile navigation so the top bar remains strictly visitor-focused.
   - Added a subtle utility link in `SiteFooter.tsx` rendering `Owner Sign In` (`/login`) when unauthenticated and `Admin CMS` (`/admin`) when `checkSession()` confirms an active owner session, revalidating on navigation (`pathname`).

2. **Redesigned 4-Tab Admin CMS Workspace (`frontend/app/routes/admin.tsx`):**
   - Rebuilt `admin.tsx` with `ui/` primitives (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `Card`, `Badge`, `Button`, `Skeleton`) across 4 sections:
     - **Overview:** `<AnalyticsOverview />` KPIs and top content views.
     - **Content:** Articles, Projects, Journey / Experience, and General Pages CRUD with status filter, `<ContentForm />`, and `<ContentStatusActions />`.
     - **Inquiries:** `<InquiryInbox />` with live unread `NEW` count `<Badge>`.
     - **Site Settings:** `<ContactSettingsForm />` for live owner/site settings.
   - Preserved neutral SSR shell rendering, client-side `/login` redirect guard, and `noindex, nofollow` meta tags.

3. **Inquiry Triage & Communication Enhancements (`frontend/app/components/admin/InquiryInbox.tsx`):**
   - Added an accessible inquiry detail `Dialog` displaying full requester metadata, status triage controls (`NEW`, `READ`, `REPLIED`, `ARCHIVED`), one-click `mailto:` quick-reply pre-filled with `Re: <subject>` that marks the inquiry `REPLIED`, clipboard email copy, and delete confirmation.

## Verification Evidence
- `deno task fmt:check`, `deno task lint`, `deno task check`, `deno task test`, `deno task build`: PASS

## Threat Flags
- **Client UI Boundary Only:** Moving `/login` to the footer and gating `/admin` UI tabs remain UX controls; backend `/api/v1/admin/**` `ROLE_OWNER` + CSRF authorization remains authoritative.
- **No Owner Data in SSR:** `admin.tsx` and `SiteFooter.tsx` only query session/admin endpoints in client `useEffect` hooks.
