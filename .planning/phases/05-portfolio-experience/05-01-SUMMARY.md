# Phase 05 Plan 01: Tailwind CSS v4 Foundation, Multi-Theme Engine & Centralized UI Primitives Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-01` (Wave 1)
- **PR / Issue / Commit:** PR #21 · Issue #20 · `a555fca` (`c5085dd`)
- **Date:** 2026-12-03
- **Requirements:** `PORT-06`, `PORT-10`
- **Status:** Complete & Verified

## Delivered Artifacts

1. **Tailwind CSS v4 Pipeline & Layered CSS Token Matrix (`frontend/deno.json`, `frontend/vite.config.ts`, `frontend/app/styles.css`):**
   - Registered `tailwindcss` (`^4.3.5`), `@tailwindcss/vite`, `@tailwindcss/typography`, `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`, and `radix-ui` in `frontend/deno.json`, and updated `tasks.check` to include `tests/**/*.tsx`.
   - Configured `tailwindcss()` before `reactRouter()` in `frontend/vite.config.ts`.
   - Refactored base element resets inside `@layer base` with `@import "tailwindcss"`, `@custom-variant dark`, `@plugin "@tailwindcss/typography"`, and `@theme inline` mappings for Dark (`#08090C`), Light (`#F8FAFC`), 4 accent presets (`indigo`, `emerald`, `amber`, `violet`), `[data-motion="reduced"]`, and `@media (prefers-reduced-motion: reduce)`.

2. **Multi-Theme & Zero-FOUC Customization Engine (`frontend/app/lib/theme.ts`, `frontend/app/root.tsx`, `frontend/app/components/ThemeToggle.tsx`, `frontend/app/components/ThemeCustomizer.tsx`):**
   - Created `theme.ts` with strict allowlist validators (`sanitizeThemeMode`, `sanitizeAccentPreset`, `sanitizeMotionPref`, `sanitizeAmbient3DPref`), DOM attribute synchronizers, `localStorage` persistence, and `THEME_INIT_SCRIPT`.
   - Embedded `THEME_INIT_SCRIPT` synchronously in `root.tsx` `<head>` with `suppressHydrationWarning` on `<html>`, Google Fonts (`Inter`, `JetBrains Mono`), and default attribute fallback.
   - Implemented `ThemeToggle.tsx` and `ThemeCustomizer.tsx`.

3. **Utilities & 12 Centralized shadcn/ui Primitives (`frontend/app/lib/utils.ts`, `frontend/app/components/ui/*.tsx`):**
   - Created `utils.ts` (`cn`, `isSafeExternalUrl`, `formatDisplayDate`).
   - Implemented 12 accessible Radix/CVA UI primitives under `frontend/app/components/ui/`: `button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `label.tsx`, `dialog.tsx`, `tabs.tsx`, `alert.tsx`, `skeleton.tsx`, and `popover.tsx`.

4. **Automated Verification (`frontend/tests/theme_test.tsx`, `frontend/tests/ui_primitives_test.tsx`):**
   - Added unit and SSR tests for allowlist validation, Zero-FOUC initialization script safety, and all 12 UI primitive variants.

## Verification Evidence
- `deno task fmt:check`: PASS
- `deno task lint`: PASS
- `deno task check`: PASS (0 errors including `tests/**/*.tsx`)
- `deno task test`: PASS (93/93 tests passing)
- `deno task build`: PASS

## Threat Flags
- **Allowlisted Theme/DOM Attributes (`T-05-01`):** `THEME_INIT_SCRIPT` and `theme.ts` validate `localStorage` values against fixed allowlists before mutating `<html>` `data-*` attributes, preventing untrusted DOM attribute/CSS injection.
- **Safe External URLs:** `isSafeExternalUrl` restricts outbound links to `http:` / `https:` schemes.
