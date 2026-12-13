# Phase 05 Plan 02: Motion Primitives, SSR-Safe Three.js 3D Backdrop, Shared Composites & Dual-Theme Markdown Summary

## Overview
- **Phase:** `05-portfolio-experience`
- **Plan:** `05-02` (Wave 2)
- **PR / Issue / Commit:** PR #23 · Issue #22 · `1ba74c0` (`4632e8d`)
- **Date:** 2026-12-04
- **Requirements:** `PORT-06`, `PORT-10`, `PORT-11`
- **Status:** Complete & Verified

## Delivered Artifacts

1. **Motion Wrappers & Dynamic Three.js Canvas (`frontend/app/components/motion/MotionPrimitives.tsx`, `frontend/app/components/ThreeBackground.tsx`, `frontend/deno.json`):**
   - Added `motion`, `three`, and `@types/three` to `frontend/deno.json`.
   - Built `MotionPrimitives.tsx` (`AppMotionProvider` with `<MotionConfig reducedMotion="user">`, `AnimatedSection`, `StaggerGrid`, `StaggerItem`, `SpotlightCard`, `ScrollProgressLine`, `PageTransition`) keeping SSR HTML visible without `opacity: 0` traps.
   - Built `ThreeBackground.tsx` dynamically importing `three` strictly inside `useEffect`, adapting particle/wave colors via `MutationObserver` on `data-theme`/`data-accent`, pausing on `visibilitychange`, handling `webglcontextlost`/`webglcontextrestored`, honoring `prefers-reduced-motion` and `data-ambient="off"`, and disposing GPU geometries/materials/textures/renderer on unmount.

2. **Shared Portfolio Composites & Legacy `frontend/src/` Removal (`frontend/app/components/*.tsx`, `frontend/app/root.tsx`, `frontend/Dockerfile`):**
   - Implemented 10 reusable composites: `SiteHeader.tsx` (sticky blurred header + mobile Radix `Dialog` drawer + `ThemeToggle` + `ThemeCustomizer`), `SiteFooter.tsx`, `PageHeader.tsx`, `StatusBeacon.tsx`, `ContentCard.tsx`, `FilterPills.tsx`, `ShareButtons.tsx`, `PaginationBar.tsx`, `EmptyState.tsx`, and `ErrorBanner.tsx`.
   - Updated `root.tsx` shell to mount `<AppMotionProvider>`, `<ThreeBackground />`, `<SiteHeader />`, `<PageTransition>`, `<SiteFooter />`, and `<ErrorBanner />`.
   - Removed duplicate `frontend/src/` re-export barrel wrappers and updated `deno.json` `fmt.include`, `Dockerfile`, and `tests/public_routes_test.tsx`.

3. **Dual-Theme Markdown, Mermaid & CMS Editor (`frontend/app/styles.css`, `frontend/app/components/MarkdownBody.tsx`, `CodeBlock.tsx`, `Callout.tsx`, `MermaidDiagram.tsx`, `admin/MarkdownEditor.tsx`):**
   - Replaced dark-only hex colors in `styles.css` with semantic theme CSS variables (`--bg-code`, `--bg-code-header`, `--syntax-*`, `--status-*`) and added `not-prose` isolation around `<CodeBlock>`, `<Callout>`, `<MermaidDiagram>`, and `.markdown-table-wrapper`.
   - Updated `MermaidDiagram.tsx` to read `data-theme` (`dark` vs `default`) and re-render via `MutationObserver` on theme toggle.
   - Replaced inline SVGs/Unicode symbols with `lucide-react` icons across `CodeBlock.tsx`, `Callout.tsx`, and `MarkdownEditor.tsx`.

4. **Automated Verification (`frontend/tests/motion_and_markdown_test.tsx`):**
   - Added SSR and component tests for `ThreeBackground`, `MotionPrimitives`, `SiteHeader`, `MarkdownBody`, and `MermaidDiagram`.

## Verification Evidence
- `deno task fmt:check`: PASS
- `deno task lint`: PASS
- `deno task check`: PASS
- `deno task test`: PASS (96/96 tests passing)
- `deno task build`: PASS

## Threat Flags
- **Markdown & Mermaid Rendering Boundary:** `MarkdownBody` keeps raw HTML disabled via `rehype-sanitize`, and `MermaidDiagram` renders inside a client-only isolated container without accepting raw unescaped script injection.
- **SSR Hydration Isolation:** `ThreeBackground` performs no `window`/`WebGL` access during SSR, eliminating server crash vectors.
