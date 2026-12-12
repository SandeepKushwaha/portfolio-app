# Phase 05 Plan 03: Public Portfolio Routes Upgrade & Reading/TOC Utilities Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-03` (Wave 3)
- **PR / Issue / Commit:** PR #29 · Issue #28 · `467703e` (`c71e594`)
- **Date:** 2026-12-06
- **Requirements:** `PORT-01`, `PORT-02`, `PORT-03`, `PORT-04`, `PORT-06`, `PORT-07`, `PORT-11`, `CMS-04`
- **Status:** Complete & Verified

## Delivered Artifacts

1. **Reading Time & Heading Extraction Utilities (`frontend/app/lib/readingTime.ts`, `frontend/app/lib/headings.ts`):**
   - Implemented `calculateReadingTime(markdown)` (200 wpm, markdown syntax and code fence stripping, minimum 1 min for non-empty content).
   - Implemented `extractHeadings(markdown)` parsing H2/H3 headings with slugification matching `MarkdownBody.tsx` anchor IDs.

2. **Public Route Upgrades (`frontend/app/routes/home.tsx`, `about.tsx`, `journey.tsx`, `projects.tsx`, `articles.tsx`, `article.$slug.tsx`, `page.$slug.tsx`):**
   - **`/` (`home.tsx`):** Consumes `<StatusBeacon />`, `<AnimatedSection>`, `<StaggerGrid>`, `<ContentCard />`, and `ui/Button` CTAs with zero invented metrics.
   - **`/about` (`about.tsx`) & `/journey` (`journey.tsx`):** Added `<PageHeader />` and `<Card>` layout on `/about`; built an interactive chronological timeline with `<ScrollProgressLine variant="spine" />`, organization/duration badges, expandable long summaries (`aria-expanded`), and mobile reflow on `/journey`.
   - **`/projects` (`projects.tsx`, `ContentCard.tsx`):** Added `<FilterPills />` derived from loaded project technologies/categories, search `<Input>`, `<StaggerGrid>`, `aspect-video` cover framing, `isSafeExternalUrl`-validated outbound links (`rel="noopener noreferrer"`), `<PaginationBar />`, `<EmptyState />`, and `<ErrorBanner />`.
   - **`/articles`, `/articles/:slug`, `/pages/:slug`:** Wired server `?category=` `<FilterPills />`, search, `<PaginationBar />`, `Clock` reading-time badges, `<ScrollProgressLine variant="top" />`, sticky desktop TOC + mobile `<details>` TOC, `<ShareButtons />`, author card, and 404 preservation for draft/archived slugs.

3. **Automated Verification (`frontend/tests/reading_time_test.ts`, `frontend/tests/public_routes_test.tsx`):**
   - Added unit tests for `calculateReadingTime` and `extractHeadings`, plus route/filtering/404 coverage in `public_routes_test.tsx`.

## Verification Evidence
- `deno task fmt:check`: PASS
- `deno task lint`: PASS
- `deno task check`: PASS
- `deno task test`: PASS
- `deno task build`: PASS

## Threat Flags
- **External Link Safety:** `ContentCard.tsx` and `/projects` validate project outbound links through `isSafeExternalUrl` (`http:` / `https:` only) and render `rel="noopener noreferrer"`.
- **Published-Only Public Routes:** Public loaders continue to enforce 404 responses for non-published slugs without disclosing draft existence.
