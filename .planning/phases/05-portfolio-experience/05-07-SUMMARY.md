# Phase 05 Plan 07: TanStack Query/Store State Management & Widescreen Layout Presets Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-07` (Wave 4)
- **PR / Issue / Commit:** PR #39 · Issue #38 · `7951b3e` (`bf13164`), refined in PR #43 (`9441157`), PR #47 (`a7d8c32`), and PR #50 (`bd0e914`)
- **Date:** 2026-12-06
- **Requirements:** `PORT-06`, `PORT-10`
- **Status:** Complete & Verified

## Delivered Artifacts

1. **SSR-Safe TanStack Query Client (`frontend/app/lib/queryClient.ts`, `frontend/app/root.tsx`, `frontend/deno.json`, `frontend/deno.lock`):**
   - Added `@tanstack/react-query` (`^5.62.0`) and `@tanstack/react-store` (`^0.7.0`) to `frontend/deno.json`.
   - Implemented `createQueryClient()` (per-request SSR isolation), `getQueryClient()` (browser singleton, fresh on server), and `publicQueries` `queryOptions` factories (`settings`, `profile`, `projects`, `articles`) wrapping `app/api/public.ts` with `credentials: "omit"`.
   - Wired `<QueryClientProvider>` and `<HydrationBoundary>` in `root.tsx`.

2. **TanStack Store UI Preferences & Widescreen Layout Tokens (`frontend/app/lib/uiStore.ts`, `frontend/app/lib/theme.ts`, `frontend/app/styles.css`):**
   - Created `uiStore` managing `theme` (`dark`/`light`), `accent` (`indigo`/`emerald`/`amber`/`violet`), `layoutWidth` (`standard`/`wide`/`full`, defaulting to `full` after PR #50), `motion` (`auto`/`reduced`), and `ambient` (`on`/`off`), hydrated from `THEME_INIT_SCRIPT` DOM attributes and persisted to `localStorage` (`portfolio-ui-prefs`).
   - Added unlayered `:root[data-layout-width="standard|wide|full"]` `--container-max-width` rules (`1024px`, `1440px`, `100%`) in `styles.css`.

3. **Accessible ThemeCustomizer Popover & Skill Rule (`frontend/app/components/ThemeCustomizer.tsx`, `AGENTS.md`):**
   - Upgraded `ThemeCustomizer.tsx` using `useStore(uiStore, ...)` selectors for Color Mode, 4 Accent Swatches, Animations, 3D Background toggle, Layout Width (`Standard` / `Wide` / `Full`), and Reset.
   - Added the mandatory Skill Discovery (`/find-skills`) rule to `AGENTS.md`.

## Verification Evidence
- `deno task fmt:check`, `deno task lint`, `deno task check`, `deno task test`, `deno task build`: PASS

## Threat Flags
- **Per-Request SSR Query Isolation:** `getQueryClient()` creates a fresh `QueryClient` whenever `typeof document === "undefined"`, preventing cross-request cache leakage on the SSR server.
- **Sanitized Store Preferences:** `uiStore` runs every persisted preference through allowlist sanitizers (`sanitizeThemeMode`, `sanitizeAccentPreset`, `sanitizeLayoutWidth`, `sanitizeMotionPref`, `sanitizeAmbient3DPref`).
