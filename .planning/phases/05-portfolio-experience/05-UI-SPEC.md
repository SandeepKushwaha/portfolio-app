# Phase 5 UI Design Contract (`05-UI-SPEC.md`)

**Status:** Approved Design Contract for Phase 5 Implementation (`05-01` through `05-06`)  
**Target Stack:** React 19 + React Router 7 (Vite 6 / Deno 2 Web Streams SSR) + Tailwind CSS v4 (`@tailwindcss/vite` + `@tailwindcss/typography`) + shadcn/ui pattern (`cn` + `cva` + unified `radix-ui`) + `lucide-react` + `motion/react` + `three`  
**Design Sources:**
- **Figma File:** `ntZ4eDilmqaodeS6ZOaMHE` (*Personal Portfolio & CMS - App Design*) — inspected via Figma MCP (`get_metadata` on `0:1`; `get_design_context` on `10:2` *09_TRENDY_DARK_LANDING*).
- **Repository Baseline:** `docs/design/design-system-and-agent-access.md`, `docs/architecture/frontend.md`, `.planning/REQUIREMENTS.md`, `.planning/phases/05-portfolio-experience/05-RESEARCH.md`, `frontend/app/styles.css`, `frontend/app/root.tsx`, and existing route/component implementations.
- **Reconciled Design Decisions:** Figma `10:2` provides the visual grammar (Deep Space Obsidian `#08090C`, glass surfaces, Indigo `#6366F1` / Cyan `#06B6D4` / Emerald `#10B981`, `SK` brand mark, pill navigation, pulsing availability beacon, metric cards, and rich typography). This specification resolves the preliminary review gaps in `docs/architecture/frontend.md` by adding full Light mode parity, 4 accent presets, mobile responsive drawers, WCAG 2.2 AA contrast adjustments, reduced-motion/no-JS SSR safety, and replacement of illustrative Figma claims with live CMS-driven data.

---

## 1. Toolchain & Dependency Contract (`frontend/deno.json` & `frontend/vite.config.ts`)

### 1.1 Verified Packages to Add
| Package | Specifier in `frontend/deno.json` | Purpose |
|---|---|---|
| `tailwindcss` | `npm:tailwindcss@^4.3.5` | CSS-first utility engine with `@theme inline` |
| `@tailwindcss/vite` | `npm:@tailwindcss/vite@^4.3.5` | Official Vite plugin for Tailwind v4 (registered before `reactRouter()`) |
| `@tailwindcss/typography` | `npm:@tailwindcss/typography@^0.5.20` | Prose styling support (with `not-prose` isolation on CodeBlock/Callout/Mermaid/Table) |
| `clsx` | `npm:clsx@^2.1.1` | Conditional class composition |
| `tailwind-merge` | `npm:tailwind-merge@^3.7.3` | Conflict-free Tailwind v4 class merging |
| `class-variance-authority` | `npm:class-variance-authority@^0.7.1` | Type-safe `cva` component variants |
| `radix-ui` | `npm:radix-ui@^1.8.1` | Unified Radix headless primitives (`Slot`, `Dialog`, `Tabs`, `Popover`) |
| `lucide-react` | `npm:lucide-react@^1.86.0` | Crisp tree-shakeable SVG icons |
| `motion` | `npm:motion@^14.14.0` | Declarative React 19 animations via `motion/react` with `MotionConfig` |
| `three` | `npm:three@^0.187.0` | Interactive 3D WebGL backdrop (client-only dynamic import) |
| `@types/three` | `npm:@types/three@^0.187.0` | TypeScript definitions for Three.js |

Also update `frontend/deno.json` `check` task to include `.tsx` tests:
```json
"check": "deno check app/**/*.ts app/**/*.tsx tests/**/*.ts tests/**/*.tsx scripts/**/*.ts"
```

### 1.2 Vite Configuration (`frontend/vite.config.ts`)
```ts
import { defineConfig } from "vite";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  server: { port: 3000 },
});
```

---

## 2. Theme, Accent Presets & Semantic Design Token Architecture

### 2.1 Customization Dimensions
The UI supports 4 independent, orthogonally persisted user preferences (applied as `data-*` attributes on `<html>`):
1. **`data-theme`**: `"dark"` | `"light"` (storage key: `portfolio_theme`, with backward-compatible read fallback to `theme`)
2. **`data-accent`**: `"indigo"` | `"emerald"` | `"amber"` | `"violet"` (storage key: `portfolio_accent`)
3. **`data-motion`**: `"auto"` | `"reduced"` (storage key: `portfolio_motion`)
4. **`data-ambient`**: `"on"` | `"off"` (storage key: `portfolio_ambient`)

**Resolution Precedence (Zero-FOUC):**
`Validated localStorage` -> `Owner CMS Default (from GET /api/v1/public/settings)` -> `OS Media Query (prefers-color-scheme / prefers-reduced-motion)` -> `System Default (dark, indigo, auto, on)`.

### 2.2 Zero-FOUC Synchronous `<head>` Script (`frontend/app/root.tsx`)
Inject before `<Links />` inside `<head>` so tokens resolve prior to first paint. All values are strictly allowlist-checked to prevent DOM/attribute injection (Threat `T-05-01`):

```tsx
const THEME_INIT_SCRIPT = `(function(){try{
  var d=document.documentElement;
  var themes={dark:1,light:1};
  var accents={indigo:1,emerald:1,amber:1,violet:1};
  var motions={auto:1,reduced:1};
  var ambients={on:1,off:1};
  var defTheme=d.getAttribute("data-default-theme");
  var defAccent=d.getAttribute("data-default-accent");
  var savedTheme=localStorage.getItem("portfolio_theme")||localStorage.getItem("theme");
  var sysTheme=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
  var t=themes[savedTheme]?savedTheme:(themes[defTheme]?defTheme:sysTheme);
  var savedAccent=localStorage.getItem("portfolio_accent");
  var a=accents[savedAccent]?savedAccent:(accents[defAccent]?defAccent:"indigo");
  var savedMotion=localStorage.getItem("portfolio_motion");
  var sysMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"reduced":"auto";
  var m=motions[savedMotion]?savedMotion:sysMotion;
  var savedAmb=localStorage.getItem("portfolio_ambient");
  var b=m==="reduced"?"off":(ambients[savedAmb]?savedAmb:"on");
  d.setAttribute("data-theme",t);
  d.setAttribute("data-accent",a);
  d.setAttribute("data-motion",m);
  d.setAttribute("data-ambient",b);
  d.style.colorScheme=t;
}catch(_e){}})();`;
```

Also expose sanitized public environment config safely from `root.tsx` loader (`env: { API_BASE_URL: getPublicBrowserApiBaseUrl() }`) into `window.__ENV__` so browser-originated calls (inquiry POSTs, view beacons) target the configured API origin consistently across local, Docker Compose, and staging topologies.

### 2.3 Complete CSS Custom Property Matrix (`frontend/app/styles.css`)

**Critical Cascade Fix:** Remove the unlayered `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }` block (currently lines 14–20 of `styles.css`). In CSS Cascade Layers, unlayered resets override Tailwind v4 `@layer utilities` (`p-*`, `m-*`, `mx-auto`). Tailwind's built-in Preflight runs cleanly inside `@layer base`. Any legacy custom selectors should reside inside `@layer components { ... }`.

```css
@import "tailwindcss";
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
@plugin "@tailwindcss/typography";

@theme inline {
  --color-background: var(--bg-primary);
  --color-background-secondary: var(--bg-secondary);
  --color-surface: var(--bg-surface);
  --color-surface-elevated: var(--bg-elevated);
  --color-surface-hover: var(--bg-hover);
  --color-foreground: var(--text-primary);
  --color-foreground-secondary: var(--text-secondary);
  --color-muted-foreground: var(--text-muted);
  --color-border: var(--border-subtle);
  --color-border-strong: var(--border-strong);
  --color-border-glow: var(--border-glow);
  --color-primary: var(--accent-primary);
  --color-primary-foreground: var(--accent-on-solid);
  --color-primary-text: var(--accent-text);
  --color-secondary-accent: var(--accent-secondary);
  --color-success: var(--status-success);
  --color-warning: var(--status-warning);
  --color-danger: var(--status-danger);
  --color-info: var(--status-info);
  --font-sans: var(--font-display);
  --font-mono: var(--font-code);
  --shadow-card: var(--shadow-card);
  --shadow-glow: var(--shadow-glow);
}

:root {
  --font-display: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-code: "JetBrains Mono", "Roboto Mono", "SF Mono", Consolas, monospace;
  --container-max-width: 1200px;
  --header-height: 4.5rem;
  --radius-sm: 0.375rem;
  --radius-md: 0.625rem;
  --radius-lg: 1rem;
  --radius-pill: 9999px;
}

/* --- Theme: Dark (Deep Space Obsidian) --- */
:root,
[data-theme="dark"] {
  color-scheme: dark;
  --bg-primary: #08090C;
  --bg-secondary: #0C0E14;
  --bg-surface: rgba(18, 22, 33, 0.75);
  --bg-elevated: rgba(25, 30, 46, 0.92);
  --bg-hover: rgba(36, 43, 64, 0.85);
  --bg-header: rgba(12, 14, 20, 0.82);
  --bg-code: #0B1120;
  --bg-code-header: rgba(255, 255, 255, 0.03);

  --text-primary: #F8FAFC;
  --text-secondary: #9BA7BC;
  --text-muted: #8B97AD;

  --border-subtle: rgba(255, 255, 255, 0.09);
  --border-strong: rgba(255, 255, 255, 0.18);

  --shadow-card: 0 16px 32px rgba(0, 0, 0, 0.50);
  --shadow-elevated: 0 20px 44px rgba(0, 0, 0, 0.62);

  /* Semantic Status (Dark) */
  --status-success: #10B981;
  --status-success-text: #34D399;
  --status-success-bg: rgba(16, 185, 129, 0.12);
  --status-success-border: rgba(16, 185, 129, 0.32);

  --status-warning: #F59E0B;
  --status-warning-text: #FBBF24;
  --status-warning-bg: rgba(245, 158, 11, 0.12);
  --status-warning-border: rgba(245, 158, 11, 0.32);

  --status-danger: #EF4444;
  --status-danger-text: #F87171;
  --status-danger-bg: rgba(239, 68, 68, 0.12);
  --status-danger-border: rgba(239, 68, 68, 0.35);

  --status-info: #3B82F6;
  --status-info-text: #60A5FA;
  --status-info-bg: rgba(59, 130, 246, 0.12);
  --status-info-border: rgba(59, 130, 246, 0.32);

  --status-important: #A855F7;
  --status-important-text: #C084FC;
  --status-important-bg: rgba(168, 85, 247, 0.12);
  --status-important-border: rgba(168, 85, 247, 0.32);

  /* Syntax Highlighting (Dark) */
  --syntax-comment: #738299;
  --syntax-punctuation: #94A3B8;
  --syntax-property: #38BDF8;
  --syntax-string: #6EE7B7;
  --syntax-operator: #C084FC;
  --syntax-keyword: #FB7185;
  --syntax-function: #FCD34D;
  --syntax-variable: #FDBA74;
}

/* --- Theme: Light (Crisp Editorial Paper) --- */
[data-theme="light"] {
  color-scheme: light;
  --bg-primary: #F8FAFC;
  --bg-secondary: #F1F5F9;
  --bg-surface: rgba(255, 255, 255, 0.85);
  --bg-elevated: #FFFFFF;
  --bg-hover: #F1F5F9;
  --bg-header: rgba(248, 250, 252, 0.84);
  --bg-code: #F1F5F9;
  --bg-code-header: rgba(15, 23, 42, 0.04);

  --text-primary: #0F172A;
  --text-secondary: #475569;
  --text-muted: #526077;

  --border-subtle: rgba(15, 23, 42, 0.10);
  --border-strong: rgba(15, 23, 42, 0.20);

  --shadow-card: 0 10px 28px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04);
  --shadow-elevated: 0 18px 40px rgba(15, 23, 42, 0.10);

  /* Semantic Status (Light - darkened for >= 4.5:1 AA contrast) */
  --status-success: #059669;
  --status-success-text: #047857;
  --status-success-bg: rgba(16, 185, 129, 0.10);
  --status-success-border: rgba(5, 150, 105, 0.30);

  --status-warning: #D97706;
  --status-warning-text: #B45309;
  --status-warning-bg: rgba(245, 158, 11, 0.10);
  --status-warning-border: rgba(217, 119, 6, 0.32);

  --status-danger: #DC2626;
  --status-danger-text: #B91C1C;
  --status-danger-bg: rgba(239, 68, 68, 0.08);
  --status-danger-border: rgba(220, 38, 38, 0.30);

  --status-info: #2563EB;
  --status-info-text: #1D4ED8;
  --status-info-bg: rgba(59, 130, 246, 0.08);
  --status-info-border: rgba(37, 99, 235, 0.28);

  --status-important: #7C3AED;
  --status-important-text: #6D28D9;
  --status-important-bg: rgba(139, 92, 246, 0.08);
  --status-important-border: rgba(124, 58, 237, 0.28);

  /* Syntax Highlighting (Light - Editorial AA contrast) */
  --syntax-comment: #5C6B7F;
  --syntax-punctuation: #475569;
  --syntax-property: #0369A1;
  --syntax-string: #047857;
  --syntax-operator: #7C3AED;
  --syntax-keyword: #BE123C;
  --syntax-function: #B45309;
  --syntax-variable: #C2410C;
}

/* --- Accent Presets (AA-safe --accent-text & --accent-on-solid) --- */
:root,
[data-accent="indigo"] {
  --accent-primary: #6366F1;
  --accent-secondary: #06B6D4;
  --accent-on-solid: #FFFFFF;
  --accent-text: #818CF8;
  --accent-soft: rgba(99, 102, 241, 0.14);
  --accent-glow: rgba(99, 102, 241, 0.25);
  --border-glow: rgba(99, 102, 241, 0.50);
  --shadow-glow: 0 12px 36px rgba(99, 102, 241, 0.25);
}
[data-theme="light"][data-accent="indigo"] {
  --accent-primary: #4F46E5;
  --accent-secondary: #0891B2;
  --accent-text: #4338CA;
  --accent-soft: rgba(79, 70, 229, 0.10);
  --shadow-glow: 0 10px 28px rgba(79, 70, 229, 0.16);
}

[data-accent="emerald"] {
  --accent-primary: #10B981;
  --accent-secondary: #14B8A6;
  --accent-on-solid: #041E15;
  --accent-text: #34D399;
  --accent-soft: rgba(16, 185, 129, 0.14);
  --accent-glow: rgba(16, 185, 129, 0.25);
  --border-glow: rgba(16, 185, 129, 0.50);
  --shadow-glow: 0 12px 36px rgba(16, 185, 129, 0.22);
}
[data-theme="light"][data-accent="emerald"] {
  --accent-primary: #047857;
  --accent-secondary: #0F766E;
  --accent-on-solid: #FFFFFF;
  --accent-text: #047857;
  --accent-soft: rgba(4, 120, 87, 0.10);
  --shadow-glow: 0 10px 28px rgba(4, 120, 87, 0.15);
}

[data-accent="amber"] {
  --accent-primary: #F59E0B;
  --accent-secondary: #FB7185;
  --accent-on-solid: #08090C;
  --accent-text: #FBBF24;
  --accent-soft: rgba(245, 158, 11, 0.14);
  --accent-glow: rgba(245, 158, 11, 0.24);
  --border-glow: rgba(245, 158, 11, 0.50);
  --shadow-glow: 0 12px 36px rgba(245, 158, 11, 0.22);
}
[data-theme="light"][data-accent="amber"] {
  --accent-primary: #B45309;
  --accent-secondary: #E11D48;
  --accent-on-solid: #FFFFFF;
  --accent-text: #B45309;
  --accent-soft: rgba(180, 83, 9, 0.10);
  --shadow-glow: 0 10px 28px rgba(180, 83, 9, 0.15);
}

[data-accent="violet"] {
  --accent-primary: #8B5CF6;
  --accent-secondary: #EC4899;
  --accent-on-solid: #FFFFFF;
  --accent-text: #A78BFA;
  --accent-soft: rgba(139, 92, 246, 0.14);
  --accent-glow: rgba(139, 92, 246, 0.25);
  --border-glow: rgba(139, 92, 246, 0.50);
  --shadow-glow: 0 12px 36px rgba(139, 92, 246, 0.25);
}
[data-theme="light"][data-accent="violet"] {
  --accent-primary: #6D28D9;
  --accent-secondary: #DB2777;
  --accent-on-solid: #FFFFFF;
  --accent-text: #6D28D9;
  --accent-soft: rgba(109, 40, 217, 0.10);
  --shadow-glow: 0 10px 28px rgba(109, 40, 217, 0.15);
}
```

---

## 3. Component Architecture & Zero-Duplication Inventory

**Zero-Duplication Rule:**
- Route files (`home.tsx`, `about.tsx`, `journey.tsx`, `projects.tsx`, `articles.tsx`, `article.$slug.tsx`, `contact.tsx`, `login.tsx`, `admin.tsx`) MUST NOT declare raw `.btn-*`, `.content-card`, modal overlays, or custom ad-hoc form controls. Every UI element composes from `ui/`, `motion/`, and `shared/`.
- Retire stale `frontend/src/` 1-line re-export wrappers and update `tests/` imports to point directly to `../app/...`.
- Replace hand-rolled inline SVGs in `CodeBlock.tsx` / `Callout.tsx` and Unicode toolbar icons in `MarkdownEditor.tsx` with `lucide-react`.

### 3.1 Utilities & Context (`frontend/app/lib/`)
| File | Exports | Contract |
|---|---|---|
| `frontend/app/lib/utils.ts` | `cn`, `isSafeExternalUrl`, `formatDisplayDate` | `cn` merges `clsx` + `tailwind-merge`. `isSafeExternalUrl(url)` allows only `http:` / `https:` / `/` relative. |
| `frontend/app/lib/headings.ts` | `extractHeadings` | Parses `h2`/`h3` matching `MarkdownBody`'s `slugifyHeading()` for sticky TOC. |
| `frontend/app/lib/readingTime.ts` | `calculateReadingTime`, `countWords` | 200 WPM calculation (`Math.max(1, Math.ceil(words / 200))`). |
| `frontend/app/lib/theme.ts` | `ThemeMode`, `AccentPreset`, `MotionPref`, `Ambient3DPref`, `THEME_INIT_SCRIPT`, `useThemePreferences` | Syncs `<html>` attributes, `localStorage`, OS media queries, and cross-tab `storage` events. |
| `frontend/app/lib/viewBeacon.ts` | `recordContentViewOnce` | `sessionStorage`-deduped `POST` view increment helper with `credentials: "omit"`. |
| `frontend/app/lib/seo.ts` | `buildMetaTags`, `resolveCanonicalOrigin`, `buildPersonJsonLd`, `buildWebsiteJsonLd`, `buildTechArticleJsonLd`, `buildProjectJsonLd`, `safeJsonLd` | Shared OG/Twitter meta + XSS-safe (`<` -> `\u003c`) JSON-LD builders. |

### 3.2 Reusable `ui/` Primitives (`frontend/app/components/ui/`)
All components accept `className`, forward `ref` (React 19 `ref` prop), spread standard HTML/ARIA props, and use `cva` + `cn()` (plus `Slot.Root` from `radix-ui` where `asChild` composition helps).

| Component | File | Variants / Subcomponents & Props |
|---|---|---|
| **Button** | `ui/button.tsx` | `buttonVariants`: `variant`: `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive" \| "link"`; `size`: `"sm" \| "md" \| "lg" \| "icon"`; supports `asChild` via `radix-ui` `Slot.Root`. Minimum height `h-9` (`sm`), `h-10` (`md`), `h-11` (`lg`), `size-11` (`icon`, >=44px mobile target). |
| **Card** | `ui/card.tsx` | `Card` (`variant`: `"glass" \| "elevated" \| "interactive" \| "outline"`), `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`. Interactive adds `transition-all duration-250 hover:-translate-y-1 hover:border-border-glow hover:shadow-glow`. |
| **Badge** | `ui/badge.tsx` | `Badge`, `badgeVariants`: `variant`: `"default" \| "secondary" \| "outline" \| "accent" \| "success" \| "warning" \| "destructive" \| "mono"`. |
| **Input** | `ui/input.tsx` | `Input` (`error?: boolean`). Uses `bg-background-secondary border-border text-foreground focus-visible:ring-2 focus-visible:ring-primary`. Error switches border to `border-danger`. |
| **Textarea** | `ui/textarea.tsx` | `Textarea` (`error?: boolean`). Matches `Input` tokens and focus ring. |
| **Select** | `ui/select.tsx` | `Select` (`error?: boolean`). Native `<select>` styled identically to `Input` for 100% SSR/keyboard reliability. |
| **Label** | `ui/label.tsx` | `Label` (`required?: boolean`). Accessible `*` indicator (`aria-hidden="true"` + `<span className="sr-only"> (required)</span>`). |
| **Dialog** | `ui/dialog.tsx` | Wrapped around `radix-ui` `Dialog` (`Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`) for Escape close, focus trap, scroll lock, and trigger focus return. |
| **Tabs** | `ui/tabs.tsx` | Wrapped around `radix-ui` `Tabs` (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`) with full Left/Right/Home/End WAI-ARIA navigation. |
| **Popover** | `ui/popover.tsx` | Wrapped around `radix-ui` `Popover` (`Popover`, `PopoverTrigger`, `PopoverContent`). Used by `ThemeCustomizer`. |
| **Alert** | `ui/alert.tsx` | `Alert` (`variant`: `"default" \| "info" \| "success" \| "warning" \| "destructive"`), `AlertTitle`, `AlertDescription`. Optional `onDismiss`. |
| **Skeleton** | `ui/skeleton.tsx` | `Skeleton` (`className`). Subtle shimmer disabled cleanly when `data-motion="reduced"`. |

### 3.3 Motion Primitives (`frontend/app/components/motion/MotionPrimitives.tsx`)
**SSR & Reduced-Motion Guarantee:**
- Wrap app in `<MotionConfig reducedMotion="user">` (synced with `useThemePreferences().motion === "reduced" ? "always" : "user"`).
- **Never hide SSR HTML:** Do NOT apply `initial={{ opacity: 0 }}` during SSR/initial render. Use `initial={false}` on above-the-fold hero/header elements and progressive hydration gating for scroll reveals so SSR / no-JS always renders `opacity: 1`.

| Export | Behavior & Constraints |
|---|---|
| `AnimatedSection` | Subtle vertical glide (`y: 14 -> 0`, `duration: 0.45`, ease `[0.16, 1, 0.3, 1]`) via `whileInView` (`viewport={{ once: true, amount: 0.12 }}`) post-hydration. |
| `StaggerGrid` | Coordinates grid items (`staggerChildren: 0.055`, capped on first 6 children). Also exports `StaggerItem`. |
| `SpotlightCard` | Wraps `ui/Card` and tracks fine pointer (`@media (pointer: fine)`) coordinates (`--spot-x`, `--spot-y`) to render a radial `var(--accent-glow)` highlight. Disabled under reduced motion. |
| `ScrollProgressLine` | `variant="top"` (fixed `3px` accent bar below header for `/articles/:slug`) or `variant="spine"` (vertical gradient fill for `/journey` timeline). Driven by `useScroll` + `useSpring`. |
| `PageTransition` | Subtle fade/micro-lift around `<Outlet />` on client navigation (`initial={false}` on initial SSR render). |

### 3.4 Shared Portfolio Composites (`frontend/app/components/`)
| Component | File | Purpose & Key Props |
|---|---|---|
| `SiteHeader` | `components/SiteHeader.tsx` | Sticky `backdrop-blur-md` header (`bg-[var(--bg-header)]`), `SK` mark + CMS owner name/subtitle, desktop pill navigation with `NavLink` active indicator, `<ThemeToggle />`, `<ThemeCustomizer />`, `<StatusBeacon variant="dot" />`, and mobile `<Dialog>` drawer (`md:hidden`, >=44px hamburger button). |
| `ThemeToggle` & `ThemeCustomizer` | `components/ThemeToggle.tsx`, `components/ThemeCustomizer.tsx` | Quick 1-click Sun/Moon `Button` + `Popover` palette menu (`Dark`/`Light`, 4 Accent Swatches, `Motion` Auto/Reduced, `Ambient 3D` On/Off). |
| `SiteFooter` | `components/SiteFooter.tsx` | CMS-driven footer note, dynamic social links, quick links (`/projects`, `/articles`, `/contact`, `/admin`, `/sitemap.xml`). |
| `ThreeBackground` | `components/ThreeBackground.tsx` | Fixed `inset-0 -z-10 pointer-events-none` interactive WebGL canvas (full spec in §4). |
| `PageHeader` | `components/PageHeader.tsx` | Unified header: optional eyebrow `<Badge variant="mono">`, `<h1>`, description, optional action/status slot. |
| `StatusBeacon` | `components/StatusBeacon.tsx` | Displays CMS `availabilityStatus` with glowing `.pulse-dot` (`--status-success` when `isAvailable`, muted/amber otherwise), `variant="pill" \| "dot"`. |
| `ContentCard` | `components/ContentCard.tsx` | Shared card for Projects & Articles (`item`, `kind: "project" \| "article"`, `showViews?: boolean`, `readingTimeMinutes?: number`). Renders constrained `aspect-video` cover image (`loading="lazy"`), category `<Badge>`, title, summary (`line-clamp-3`), tag pills (capped cleanly with `+N`), `Eye` view count + `Clock` reading time, and safe external/internal action links. |
| `FilterPills` | `components/FilterPills.tsx` | Accessible pill bar (`options`, `activeValue`, `onSelect` or `hrefBuilder`) with live result count feedback. |
| `ShareButtons` | `components/ShareButtons.tsx` | LinkedIn, X/Twitter, and Copy Canonical URL with `2s` "Copied!" indicator + `aria-live="polite"`. |
| `PaginationBar` | `components/PaginationBar.tsx` | Uses `ui/Button` links for Previous / Next + `Page X of Y` mono readout. |
| `EmptyState` | `components/EmptyState.tsx` | Centered glass card (`role="status"`), Lucide icon, title, message, optional reset/CTA `<Button>`. |
| `ErrorBanner` | `components/ErrorBanner.tsx` | `ui/Alert` (`variant="destructive"`) formatting RFC 7807 `Problem` messages with optional Retry `<Button>`. |

---

## 4. Three.js Interactive Rich Background Specification (`ThreeBackground.tsx`)

- **Container:** `<div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">`
- **Inert Fallback (always present behind/during SSR & reduced-motion):** Radial CSS gradient mesh tinted with `var(--accent-glow)` and `var(--bg-primary)`.
- **3D Scene Layers (Client-only when `ambient === "on"` and `motion !== "reduced"`):**
  1. **Constellation Particles (`THREE.Points`):** `550` particles on `>= 768px`, `220` on `< 768px`; procedural 32x32 radial `THREE.CanvasTexture` (zero network fetches).
  2. **Wireframe Wave Grid (`THREE.Mesh`):** `THREE.PlaneGeometry(36, 22, 32, 20)` tilted subtly with `wireframe: true`, vertex Z modulated smoothly per frame.
- **Opacity Budget:** Dark mode: particles `0.48`, wireframe `0.11`. Light mode: particles `0.30`, wireframe `0.07`.
- **Dynamic Theme & Accent Tinting:** Read `--accent-primary` and `--accent-secondary` via `getComputedStyle(document.documentElement)`; update `material.color` & `opacity` in place via `MutationObserver` on `<html>` attributes.
- **Safety & Lifecycle:**
  1. Dynamic `await import("three")` strictly inside `useEffect` (safe in SSR & `deno test`), guarded with `isDisposed` async mount flag.
  2. Kill switch on `prefers-reduced-motion`, `data-motion="reduced"`, and `data-ambient="off"`.
  3. `try/catch` WebGL init + `webglcontextlost` / `webglcontextrestored` handlers.
  4. `document.visibilitychange` pauses `requestAnimationFrame` when hidden; DPR capped at `Math.min(devicePixelRatio, 2)`.
  5. Passive `pointermove` & `scroll` listeners eased via `lerp`.
  6. Unmount disposes all geometries, materials, procedural texture, `renderer.dispose()`, listeners, and `MutationObserver`.

---

## 5. Route-by-Route & Markdown Harmonization Contract

- **`/` (Home):** CMS-driven `<StatusBeacon />`, hero headline/summary, CTA cluster (`/projects`, `/journey`, `/contact`), featured 3 Projects & 3 Articles using `<ContentCard />` inside `<SpotlightCard />`. Zero hardcoded fake telemetry metrics.
- **`/about` & `/journey`:** `/about` two-column narrative (`<MarkdownBody />`) + sticky connect sidebar (`resumeUrl`, social links). `/journey` interactive vertical timeline tree with `<ScrollProgressLine variant="spine" />`, duration badges, glowing nodes, and accessible expand/collapse for long descriptions.
- **`/projects`:** Category/tech `<FilterPills>` (`?tech=`), `Eye` view count badges, `16:9` constrained cover imagery, safe external links (`GitHub` / `Live Demo`), `<PaginationBar>`, `<EmptyState>`.
- **`/articles` & `/articles/:slug`:** Search `<Input>`, Category `<FilterPills>`, `Clock` reading time, `Eye` view counts; article detail adds `<ScrollProgressLine variant="top" />`, session-deduped `POST /api/v1/public/articles/{slug}/view` beacon, sticky desktop Table of Contents (`extractHeadings`), `<ShareButtons>`, and author footer card.
- **Rich Markdown Harmonization (`styles.css` & `MermaidDiagram.tsx`):** Replace all hardcoded dark hex colors (`#e2e8f0`, `#0b1120`, `#0d1527`, `rgba(255,255,255,0.08)`) across `.markdown-body`, `.inline-code`, `.code-block-*`, Prism `.token.*`, `.callout-*`, `.markdown-table*`, `kbd`, `mark`, `.mermaid-diagram-wrapper`, and `MarkdownEditor` with semantic CSS variables (`--bg-code`, `--syntax-*`, `--status-*`, `--accent-*`). Update `MermaidDiagram.tsx` to read active `data-theme` (`dark` vs `neutral`) and re-render via `MutationObserver`.
- **`/contact`:** Live CMS `getInTouchHeading`, `getInTouchCopy`, Copy Email button, location, availability, social links, plus "Work with Me" inquiry form (`name`, `email`, `inquiryCategory`, `projectBudget`, `timeline`, `message`, hidden `websiteUrl` honeypot) with privacy disclosure, loading spinner, `role="status"` success, and `429`/`400` RFC 7807 error mapping.
- **`/login` & `/admin/**`:** Refactored onto `ui/` primitives (`Card`, `Input`, `Button`, `Tabs`, `Dialog`, `Alert`). Admin adds **Overview KPI Bento** (`GET /api/v1/admin/analytics/summary`), **Contact, Meta & Theme Settings** tab (`ContactSettingsForm.tsx`), and **Visitor Inquiries Inbox** tab (`InquiryInbox.tsx` with `NEW` | `READ` | `REPLIED` | `ARCHIVED` tabs + `mailto:` reply + delete).

---

## 6. Typography & WCAG 2.2 AA Verification Checklist

- **Fonts:** Google Fonts `Inter` (`400..800`) + `JetBrains Mono` (`400..700`) with `preconnect`.
- **Fluid Type Scale (`clamp`):** Display Hero `34px -> 56px`, Page Title `28px -> 44px`, Section `22px -> 28px`, Card `18px -> 20px`, Prose `16px -> 17px` (`max-w-[74ch]`, `lh 1.75`), Mono tags `12px`.
- **Accessibility:** `>= 4.5:1` text contrast across all 8 theme x accent combinations, visible `:focus-visible` outline (`2px solid var(--accent-primary)`), `>= 44x44px` mobile icon targets, WAI-ARIA focus-trapped `<Dialog>`/`<Popover>`/`<Tabs>`, skip-to-content link, `aria-live` feedback regions, and full `prefers-reduced-motion` parity.


---

## 7. UI Customization & Widescreen Layout Contract

A single, non-duplicative customization layer persisted in `localStorage` and applied as `data-*` attributes on `<html>` (`document.documentElement`) so every route, section, and container adapts automatically via CSS variables without per-component overrides.

### 7.1 Widescreen Layout Width Modes (`data-layout-width`)

Controlled by `data-layout-width` on `<html>`, updating `--container-max-width` in `frontend/app/styles.css` (consumed by `.app-container`, `.site-header-inner`, `.site-footer-inner`, and page wrappers):

| Mode | `data-layout-width` | `--container-max-width` | Target Use Case |
| :--- | :--- | :--- | :--- |
| **Standard** | `standard` (default) | `1024px` (`max-w-5xl`) | Focused reading & classic portfolio framing |
| **Wide** | `wide` | `1280px` (`max-w-7xl`) | Multi-column project/article grids on desktop |
| **Full** | `full` | `min(1600px, 95vw)` | Ultrawide monitors & dense admin/dashboard views |

- **Zero-Duplication Rule:** Components MUST NOT hardcode `max-w-5xl` or `max-w-7xl` on outer page/section wrappers; they inherit `--container-max-width` via `.app-container` (prose blocks inside `.markdown-body` retain `max-w-[74ch]` for optimal readability).
- **Smooth Transition:** `.app-container` transitions `max-width` over `200ms cubic-bezier(0.16, 1, 0.3, 1)` (disabled under `prefers-reduced-motion: reduce`).

### 7.2 Persisted Preferences & State Keys

All preferences are managed through a single `ThemeProvider` / `useTheme()` context (no duplicate state stores) and persisted under a unified `localStorage` key (`portfolio-ui-prefs`, with fallback migration from legacy `theme` / `accent` keys):

- **Color Mode (`data-theme`):** `"dark"` | `"light"` (respects `prefers-color-scheme` on first visit).
- **Accent Preset (`data-accent`):** `"indigo"` | `"emerald"` | `"amber"` | `"violet"` (maps to existing `--accent-*` token blocks in `styles.css`).
- **Layout Width (`data-layout-width`):** `"standard"` | `"wide"` | `"full"` (defaults to `"standard"`).
- **3D / Motion Backdrop (`data-motion`):** `"full"` | `"reduced"` (toggles `<ThreeBackground />` rendering and decorative motion; automatically forced to `"reduced"` when `prefers-reduced-motion: reduce` is active).

### 7.3 Header UI Customizer Popover (`ThemeCustomizer.tsx`)

- **Trigger:** Compact icon button (`SlidersHorizontal` / `Palette`, `>= 44x44px` hit target on mobile) in `SiteHeader.tsx` with `aria-haspopup="dialog"`, `aria-expanded`, and `aria-label="Customize appearance"`.
- **Panel:** Accessible `<Popover>` / `<Dialog>` anchored to the header trigger, keyboard-navigable (`Escape` closes, focus returns to trigger), containing:
  1. **Mode:** Segmented `Dark` / `Light` toggle.
  2. **Accent:** 4 circular swatch buttons (`Indigo`, `Emerald`, `Amber`, `Violet`) with `aria-pressed` and visible active ring.
  3. **Layout Width:** Segmented `Standard` / `Wide` / `Full` control (`1024px` / `1280px` / `1600px`).
  4. **3D Backdrop:** Switch for `ThreeBackground` / motion (`On` / `Off`), disabled with explanatory note if OS `prefers-reduced-motion: reduce` is enabled.
  5. **Reset:** Subtle `Reset to defaults` action.
