# Phase 5: Portfolio Experience - Research

**Researched:** 2026-11-25  
**Domain:** Public portfolio content presentation, visitor journeys, editorial readiness, accessibility, SEO  
**Confidence:** MEDIUM

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PORT-01 | A visitor can understand the site owner and their focus from the landing page. | Use owner-approved profile summary and selected work/article highlights; do not invent personal facts. |
| PORT-02 | A visitor can browse an about/journey section and work/experience information. | Map About to the public profile operation and Journey/Experience to the published journey operation. |
| PORT-03 | A visitor can browse selected projects with useful descriptions and relevant links. | Use published project summaries and render only validated external links. |
| PORT-04 | A visitor can find and read published writing, with stable links to individual articles. | Use paginated article index and slug detail operations; retain canonical stable slugs. |
| PORT-05 | A visitor can find a clear way to contact the site owner. | Show approved public contact details from the public contact operation; do not add submission behavior. |
| PORT-06 | Pages work on mobile and desktop, support keyboard navigation, and use semantic accessible markup. | Define responsive and keyboard acceptance checks; use WCAG 2.2 as a proposed review baseline pending owner confirmation. |
| PORT-07 | Public pages have page titles, descriptions, share metadata, and crawlable URLs. | Emit route-specific SSR metadata and direct-loadable paths, matching visible page content. |
| PORT-08 | Frontend and backend share an explicit API contract. | Consume existing OpenAPI operations through the Phase 4 API boundary; flag discrepancies as contract work, not UI guesses. |
| CMS-04 | Public API responses expose published content only. | Public visitor journeys must never use admin endpoints or expose draft/archive/editor fields. |
| CMS-05 | Public contact content can be maintained using Markdown/YAML. | Render the approved contact response safely; no contact submission endpoint is authorized for v1. |
</phase_requirements>

## Summary

Phase 5 should turn the Phase 4 crawlable route skeleton into a coherent first-release portfolio for public visitors. Keep the release focused on the owner’s profile, journey/experience, selected work, published articles, and contact details. Preserve route and content boundaries already established by the backend contract: journey entries are experience content; general pages and articles have separate public operations; public reads expose published content only. [VERIFIED: `.planning/REQUIREMENTS.md`: lines 9-23; `docs/architecture/backend.md`: “The frontend owns presentation and visitor/editor interactions. The backend owns content persistence, publication rules, input validation, authorization, and API errors.”]

The content and visual direction are not specified enough to author personal copy or select personal imagery. Plan content inventory and owner review checkpoints before final presentation. Avoid adding generic CMS features, search, comments, subscriptions, visitor analytics, or a contact form. Contact remains read-only public content. [VERIFIED: `contracts/openapi.yaml:26-31`: `description: Contact details are authored in Markdown/YAML content. No submission endpoint is defined in v1.`]

**Primary recommendation:** implement the portfolio presentation against the existing public API, with stable server-rendered routes, owner-approved content/assets, semantic responsive layouts, route-specific metadata, and an explicit pre-release content/privacy review.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Public route composition and visual hierarchy | Browser / Client | Frontend Server (SSR) | Frontend presents content and interaction; SSR is already the planned crawlable delivery path. |
| Public data retrieval | Frontend Server (SSR) | API / Backend | Public route loaders consume public contract operations; backend owns publication filtering and response DTOs. |
| Content lifecycle and publication visibility | API / Backend | Database / Storage | CMS and backend own validation, persistence, and published-only filtering. |
| Article/page Markdown presentation | Frontend Server (SSR) | Browser / Client | Shared safe renderer outputs authored content as semantic page markup. |
| Contact information | API / Backend | Browser / Client | Backend serves version-controlled Markdown/YAML values; frontend displays them without collection/submission. |
| SEO metadata and stable visitor URLs | Frontend Server (SSR) | Browser / Client | Initial HTML must contain route-specific metadata and content so direct URLs are usable and crawlable. |
| Image selection, alternative text, and licensing | Browser / Client | CDN / Static | Presentation owns alternatives/cropping; media storage and CDN are not selected for v1. |

## User Constraints

- Keep the first release centered on the owner’s portfolio; future personal publishing areas remain later candidates. [VERIFIED: `.planning/REQUIREMENTS.md:27-33`: exact later-candidate list includes research/notes, lifestyle/opinion, search/RSS/newsletter, analytics.]
- Public portfolio pages are readable without a visitor account. [VERIFIED: `.planning/REQUIREMENTS.md:25-26`: “Keep public content readable without requiring a visitor account.”]
- Do not expose private information, secrets, unreviewed drafts, or owner-only data publicly. [VERIFIED: `.planning/REQUIREMENTS.md:25-26`: “Avoid publishing private information, secrets, or unreviewed draft content.”]
- Contact details are Markdown/YAML sourced; v1 has no submission endpoint. [VERIFIED: `contracts/openapi.yaml:26-31`; `docs/architecture/backend.md`: “V1 does not accept contact form submissions.”]
- Keep backend in `backend/`, frontend in `frontend/`, and API changes aligned with `contracts/`; document compatibility implications. [VERIFIED: `AGENTS.md`: “Keep the Spring Boot service in `backend/` and the React/Deno app in `frontend/`.” and “Keep API changes reflected in `contracts/` and document compatibility implications.”]
- Before endpoint implementation, review backend architecture, API conventions, OpenAPI, and security model; architecture/flow documentation must be agreed. Phase 5 is a consumer of the existing public API, not authorization to create new endpoints. [VERIFIED: `AGENTS.md`: “Before implementing API endpoints, read and review `docs/architecture/backend.md`, `docs/api/backend-conventions.md`, the OpenAPI contract, and the security model.”]
- Do not invent personal biography, career, project, article, contact, or image details; obtain owner-approved content. [VERIFIED: `AGENTS.md`: “Explain assumptions when personal content or behavior has not yet been specified.”]

## Standard Stack

### Core

| Library / Contract | Version | Purpose | Why Standard |
|---|---|---|---|
| React + Deno frontend selected in Phase 4 | Reuse Phase 4 choices; versions not pinned by this phase | Route presentation and rendering | User-selected frontend stack. Do not reselect the renderer/router during visual implementation. |
| `contracts/openapi.yaml` | Declares `openapi: 3.1.0` | Public API source of truth | Provides explicit operation and response schema boundary. |
| Existing Phase 4 public API client and safe Markdown renderer | As approved by Phase 4 human package gates | Typed public reads and authored Markdown | Keeps rendering and fetch behavior centralized and reviewed. |

### Supporting

| Capability | Recommendation | When to Use |
|---|---|---|
| SEO metadata | SSR route metadata from public content title/summary plus owner-approved site identity | Every public route; page title and visible heading should agree. |
| Visual assets | Approved, optimized static assets already available to the frontend | Only after owner supplies asset, usage rights, crop intent, and alternative text. |
| Accessibility review | Manual keyboard/viewport review plus automated checks already available in Phase 4 | Every public route and key navigation state. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|---|---|---|
| Existing server-rendered routes | New SPA-only client rendering | Would conflict with Phase 4/PORT-07 direct-route HTML metadata goal and need an explicit architecture revision. |
| Existing public API | Hard-coded sample content in route components | Creates divergence from publish state and API contract; only test fixtures should be local. |
| Text contact details and links | Contact submission form | Requires authorization for personal data collection, delivery, anti-spam, retention, and privacy handling; out of scope for v1. |
| Existing static asset handling | New upload/media service | Adds storage, authorization, lifecycle, and operational decisions not selected for v1. |

**Installation:** No new Phase 5 packages recommended or installed. Reuse only dependencies approved through Phase 4 gates.

## Package Legitimacy Audit

Phase 5 proposes no package additions, so there are no package candidates to install and the GSD package legitimacy gate is not applicable. Phase 4 already identifies conditional candidates; this research does not approve or install them. Existing Phase 4 package candidates are `react-router`, `@react-router/dev`, `vite`, `@vitejs/plugin-react`, conditional `@deno/vite-plugin`, `react-markdown`, conditional `rehype-sanitize`, `@redocly/cli`, `openapi-typescript`, and deferred `@playwright/test`; their Phase 4 `checkpoint:human-verify` requirements remain in force. [CITED: `.planning/phases/04-frontend-integration/04-RESEARCH.md`, “Package Legitimacy Audit” and “Minimum-dependency recommendations”.]

## Architecture Patterns

### Recommended public information architecture

| Visitor intent | Route/content | API mapping | Key content expectation |
|---|---|---|---|
| Understand who the owner is | `/` | `/api/v1/public/profile`, plus selected published project/article summaries | One concise owner-approved identity/focus statement; selected highlights must resolve to published content. |
| Learn the owner’s background | `/about` | `/api/v1/public/profile` | About narrative and links to relevant journey/experience entries. |
| Follow the career journey | `/journey` or `/experience` (choose one canonical route in the plan) | `/api/v1/public/journey` | Chronological or owner-approved ordering; visible dates/context where available. |
| Explore work | `/projects` | `/api/v1/public/projects` | Clear role, problem, contribution/outcome, and relevant project link where supplied. |
| Browse writing | `/articles` | `/api/v1/public/articles` | Paginated published summaries; empty state should be honest and useful. |
| Read an article | `/articles/{slug}` | `/api/v1/public/articles/{slug}` | Stable slug URL, title, summary/metadata, author-approved body, published date if available. |
| Contact the owner | `/contact` | `/api/v1/public/contact` | Approved public email/location/links only; no visitor submission or tracking. |

**Named plan gates:**

1. **`P5-CONTENT-INVENTORY`** — agree owner-approved copy and required/optional fields per route; gate passes when no invented biography, dates, accomplishments, article copy, or contact values remain and all publicly visible content is approved.
2. **`P5-NAV-AND-CANONICAL-ROUTES`** — choose the canonical journey route label/path, navigation order, and selected homepage links; gate passes when every required visitor goal has one obvious route and each public route is directly loadable.
3. **`P5-PROJECT-AND-ARTICLE-SELECTION`** — select which published items appear as homepage highlights and whether all projects/articles use pagination or a curated featured subset; gate passes when selected cards link to live published detail/index routes and pagination retains stable query parameters.
4. **`P5-ASSET-AND-RIGHTS`** — confirm whether an avatar/hero/project/article image is used, its source/usage rights, crop, dimensions, and alternative text; gate passes only for approved assets with purposeful alternatives (or an intentional decorative designation).
5. **`P5-ACCESSIBILITY-BASELINE`** — recommend WCAG 2.2 AA as the manual review target; confirm target with owner before treating it as acceptance. Gate covers semantic landmarks/headings, keyboard order/focus, contrast, zoom/reflow, link purpose, and meaningful image alternatives.
6. **`P5-CONTACT-PRIVACY`** — confirm exactly which contact fields and external profile links are public; gate passes when the page contains only approved values, safe destinations, and no form/submission, analytics, or visitor data collection.
7. **`P5-SEO-AND-SHARE-METADATA`** — set the approved site name/default share image (if any), canonical URL strategy after a domain is chosen, and per-route title/description; gate passes when initial HTML at representative direct routes has non-empty route-specific metadata matching page content. Domain stays deferred to Phase 6.
8. **`P5-API-COMPATIBILITY`** — compare Phase 3 actual responses and Phase 4 public client/types with the OpenAPI before binding final components; resolve mismatches via contract/backend review and compatibility note, never by silently adding frontend-only fields.

### Public route data flow

```mermaid
flowchart LR
  Visitor[Visitor opens stable URL] --> SSR[React server route]
  SSR -->|public GET only| API[Spring public API]
  API -->|published DTO or contact config| SSR
  SSR -->|HTML with route content and metadata| Visitor
  SSR --> State{Result state}
  State -->|published| Content[Semantic content and links]
  State -->|empty / 404 / recoverable error| Fallback[Accessible empty, not-found, or retry state]
  Content --> Privacy[Owner-approved text and assets]
```

Do not use admin endpoints in public page loaders. Keep drafts, archive status, internal audit metadata, email used for login, and unpublished slug existence out of HTML, caches, and public logs. In the public API, an unpublished/missing detail should render the same public not-found state as specified by backend architecture. [VERIFIED: `docs/architecture/backend.md`: “A draft slug returns 404 publicly so draft existence is not disclosed.”]

### SSR metadata and content semantics

Set `<title>`, description, and share metadata from the same approved content represented in visible page text; keep titles descriptive and non-empty. Google documents that it may construct result title links from the title, visible headings, prominent content, and Open Graph title, and can rewrite titles that are incomplete or inaccurate. Therefore metadata is a hint to search engines, not a guaranteed display string. [CITED: https://developers.google.com/search/docs/appearance/title-link]

Keep route structure stable and use descriptive links rather than clickable non-semantic containers. For articles, use the stable slug operation already defined by the contract. Do not claim a final canonical domain or URL until Phase 6 hosting/domain selection. [VERIFIED: `contracts/openapi.yaml:78-105`: `GET /api/v1/public/articles/{slug}` and `GET /api/v1/public/pages/{slug}` operations are slug-addressed.]

### Responsive and accessible content pattern

Use semantic `header`, `nav`, `main`, article/section headings, lists, and footer; keep keyboard focus visible; ensure navigation links and contact links have meaningful names; test content reflow on narrow and wide viewports. W3C identifies WCAG 2.2 as the current WCAG 2 recommendation; its normative success criteria cover keyboard operation, text alternatives, contrast, and reflow. The project already requires keyboard and semantic accessibility, but AA conformance is a recommendation requiring owner confirmation. [CITED: https://www.w3.org/TR/WCAG22/]

For images, choose alternative text based on purpose: convey useful information when informative, empty alternative when decorative, and avoid duplicating adjacent captions. Never fabricate image descriptions. A visual asset without approval or alt/decorative decision is a plan gate, not a placeholder to publish.

### Anti-Patterns to Avoid

- **Invented personal content:** do not fabricate the owner’s story, role dates, outcomes, project links, article copy, location, or contact methods.
- **Public CMS leakage:** do not call `/api/v1/admin/**` from public pages or serialize draft/admin fields into SSR data.
- **Client-only metadata:** route-specific metadata rendered only after hydration does not meet the planned crawlable HTML evidence.
- **One generic metadata string for all pages:** title/description must identify the route content and agree with visible heading/content.
- **Form creep:** do not add POST contact behavior, mail delivery, database storage, analytics, or spam protection without a new approved privacy decision and API contract.
- **Unreviewed media:** do not embed copyrighted, personal, or third-party assets without rights and owner approval.
- **New generic publishing taxonomy:** research/lifestyle/opinion sections remain future candidates; avoid building architecture or navigation that implies they are part of v1.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Public content visibility | Client-side filtering of admin/draft data | Existing anonymous published-only API operations | Publication access belongs to backend; avoids draft leakage. |
| API response shape | Duplicate guessed interfaces per page | Phase 4 shared typed API boundary derived from OpenAPI | Avoids field drift and lets contract compatibility be checked once. |
| Markdown safety | `dangerouslySetInnerHTML`, custom HTML parser, or custom URL allowlist | Phase 4 approved safe renderer and conservative URL policy | Markdown and links can carry executable or misleading content. |
| Route metadata | Post-hydration document mutation | SSR route metadata from route loader data | Initial HTML/direct URL evidence is required for PORT-07. |
| Contact workflow | Custom submission endpoint or third-party form embed | Display approved public contact channels | Submission was not authorized; privacy/delivery/retention needs remain unresolved. |
| Image processing/upload | New storage/upload platform | Approved pre-optimized static assets already in repo/frontend build | Media storage is unselected and creates security/ops scope. |

## Common Pitfalls

### Pitfall 1: Creating content to make empty designs look complete
**What goes wrong:** The portfolio makes false claims or exposes personal information without approval.  
**Why it happens:** UI work is blocked on missing owner content and placeholder prose is mistaken for publishable copy.  
**How to avoid:** Separate clearly marked local test fixtures from public content; gate completion on owner content approval.  
**Warning signs:** Realistic names, dates, locations, achievements, contact details, or project outcomes appear without an owner source.

### Pitfall 2: Divergence between API contract and UI assumptions
**What goes wrong:** Pages request unavailable fields/operations or mix experience, pages, and articles.  
**Why it happens:** The OpenAPI is a draft and backend implementation may reveal mismatches.  
**How to avoid:** Use `P5-API-COMPATIBILITY`; keep contract changes reviewable and add a compatibility note.  
**Warning signs:** Components invent response fields, call admin APIs publicly, or infer profile data from unrelated routes.

### Pitfall 3: Metadata does not match visible content
**What goes wrong:** Search/share previews become confusing and crawler title links may be rewritten.  
**Why it happens:** Generic defaults or stale article descriptions are reused across routes.  
**How to avoid:** Derive title/description from approved page data and inspect server-rendered HTML on direct route loads.  
**Warning signs:** Empty title, one repeated description, metadata without a matching visible heading, or a hard-coded production domain.

### Pitfall 4: Accessibility only checked on the homepage
**What goes wrong:** Article, pagination, empty states, or contact link flows remain unusable by keyboard/screen-reader users.  
**Why it happens:** The route skeleton is mistaken for route-level accessibility completion.  
**How to avoid:** Review shared navigation plus representative listing/detail/empty/not-found/error states at mobile and desktop sizes.  
**Warning signs:** Lost focus after navigation, unlabeled links, missing main landmark, heading skips, and no visible focus.

### Pitfall 5: External links or Markdown become unsafe
**What goes wrong:** Authored or compromised content creates deceptive destinations or executable markup.  
**Why it happens:** Link rendering and Markdown plugins are customized without checking the Phase 4 safety policy.  
**How to avoid:** Keep the Phase 4 raw-HTML-disabled policy, test hostile links/content, and make external destinations apparent.  
**Warning signs:** New raw-HTML plugin, broad URL transform, arbitrary inline iframe/embed, or `dangerouslySetInnerHTML`.

### Pitfall 6: Homepage featured links become stale
**What goes wrong:** Unpublished or archived featured content yields broken links or leaks existence.  
**Why it happens:** Featured data is hard-coded separately from public API results.  
**How to avoid:** Build highlights from published API responses or verify each curated reference before render; handle missing records without fallback to admin data.  
**Warning signs:** Feature cards contain manually copied slugs not checked against public reads.

## Code Examples

### Public page mapping (contract source)

```text
GET /api/v1/public/profile       -> homepage/about profile content
GET /api/v1/public/journey       -> journey and experience listing
GET /api/v1/public/projects      -> work/project listing
GET /api/v1/public/articles      -> published writing index
GET /api/v1/public/articles/{slug} -> published article detail
GET /api/v1/public/pages/{slug}  -> distinct general page detail
GET /api/v1/public/contact       -> approved read-only contact details
```

These paths are quoted from `contracts/openapi.yaml:14-105`; use the typed Phase 4 client rather than copying these strings into unrelated components.

### Safe external contact links (illustrative, not implementation-ready values)

```tsx
// Render only approved, parsed public values from the contact API response.
// Use the existing link validation policy; never turn arbitrary authored text into executable HTML.
<a href={approvedContactUrl} rel="me">{approvedLinkLabel}</a>
```

The identifiers above are illustrative and must be adapted to the actual Phase 4 types. They are not verified in-repo types.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|---|---|---|---|
| Treat a search snippet/title as fully controlled by page metadata | Provide accurate title, description, visible headings, and content; search engines may select or rewrite snippets/title links | Current Google Search Central guidance, checked 2026-11-25 | Keep metadata aligned with the rendered page; do not promise exact search result text. |
| Treat accessibility as a fixed WCAG 2.0 checklist | W3C maintains WCAG 2.2 and advises using current version | WCAG 2.2 Recommendation published 2023; current W3C overview checked 2026-11-25 | Use WCAG 2.2 as recommended review baseline, subject to project owner acceptance. |

**Deprecated/outdated:** No phase-specific library upgrade is recommended. Do not add structured-data schemas, analytics, or a sitemap tool until the actual domain/content inventory and release scope are known.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | WCAG 2.2 AA should be the target review baseline. | Accessibility | May overstate project acceptance or effort; owner must approve level before lock. |
| A2 | Canonical route label should be either `/journey` or `/experience`, with one selected before implementation. | Information architecture | Navigation and external links can diverge if route identity stays unresolved. |
| A3 | Existing Phase 4 route skeleton/API types/renderer will be the implementation base. | Standard stack | If Phase 4 changes, Phase 5 plan must update files and dependencies accordingly. |
| A4 | A selected subset of published projects/articles may be featured on home. | Homepage content | If no approved content exists, use neutral empty/hidden sections without invented content. |
| A5 | Static assets are sufficient for initial portfolio media. | Asset strategy | If owner requires frequent CMS-managed uploads, media storage becomes a separately planned feature. |

## Open Questions

No question blocks detailed planning. Resolve through named gates rather than inventing answers:

1. **Owner’s final copy and content inventory:** confirm headline, focus, bio, journey entries, experience, project/article selection, and contact values in `P5-CONTENT-INVENTORY` and `P5-CONTACT-PRIVACY`.
2. **Visual direction and assets:** confirm typography/color/layout references, avatar/hero usage, image rights, and alt text in `P5-ASSET-AND-RIGHTS`.
3. **Journey canonical route:** select `/journey` or `/experience` in `P5-NAV-AND-CANONICAL-ROUTES`; keep contract operation `/public/journey` independent of the UI path.
4. **Final domain/canonical URL:** defer until Phase 6 hosting decision; use local URLs only in local development and avoid committing a production canonical origin early.
5. **Accessibility conformance level:** owner confirms whether WCAG 2.2 AA is the target in `P5-ACCESSIBILITY-BASELINE`.

## Validation Architecture

`.planning/config.json` enables Nyquist validation. Phase 4 already defines the frontend command contract; Phase 5 should extend its public route tests rather than invent a parallel test framework. The Phase 4 research states that no frontend test configuration was found at research time and exact Deno tasks are to be chosen during scaffold planning. [CITED: `.planning/phases/04-frontend-integration/04-RESEARCH.md`, “Validation Architecture”.]

### Phase requirements → evidence

| Req ID | Behavior | Test Type | Automated / Manual Evidence |
|---|---|---|---|
| PORT-01/02/03/04/05 | Home/about/journey/work/writing/contact visitor goals have clear route content and correct public API data | Route/component + browser review | Extend Phase 4 public-route tests; owner content walkthrough for meaning/accuracy. |
| PORT-06 | Routes usable across viewport sizes, semantic markup and keyboard navigation | Component/browser + manual accessibility review | Deno test/check/build tasks as finalized in Phase 4; dated keyboard, responsive, contrast, and screen-reader spot review. |
| PORT-07 | Direct public routes produce stable URLs and route-specific title/description/share metadata in initial HTML | SSR/rendered HTML check | Inspect home, profile/about, journey, project, article index, article detail, contact, and general page where enabled. |
| PORT-08 | Public client fields and route loaders conform to OpenAPI | Contract/type check | Phase 4 contract/type checks and `P5-API-COMPATIBILITY` evidence; record any compatibility correction. |
| CMS-04 | No drafts/archives/admin-only values appear via list, detail, featured cards, HTML, or cache | API/route integration test | Published and unpublished fixtures; direct slug and cache/header review. |
| CMS-05 | Contact displays safe approved values without collecting or posting visitor data | Contract + DOM review | Verify no submission operation/forms/storage; review approved values and hostile HTML/URL rendering. |

### Sampling and phase gate

- Each plan task: run the relevant existing route/client test and type check once test commands exist.
- Plan/wave gate: run Phase 4 frontend suite/build and inspect SSR output for representative direct routes.
- Phase gate: owner reviews the actual public copy/contact/media and accessibility evidence; do not imply public launch approval until Phase 6 release gate.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---|---|---|
| V2 Authentication | No for public visitor routes | Public pages require no account; CMS auth remains Phase 4 scope. |
| V3 Session Management | No for public visitor routes | Do not attach CMS session or admin state to public fetches. |
| V4 Access Control | Yes | Public client calls only anonymous published-content API; backend is authoritative. |
| V5 Input Validation | Yes | Treat API/Markdown/contact values as data; validate external URL schemes and render safe text. |
| V6 Cryptography | No new phase-specific crypto | HTTPS/TLS and session controls remain Phase 6 infrastructure/security work. |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---|---|---|
| Draft/admin content serialized into SSR page | Information disclosure | Public-only client and API; fixture tests check HTML and loader data. |
| Cross-site scripting through Markdown or contact links | Tampering / elevation | Retain approved renderer with raw HTML disabled and safe URL policy; do not insert raw HTML. |
| Contact page becomes an unapproved collection channel | Information disclosure | No submission endpoint, form, tracking, or storage in v1. |
| Third-party image/license or private location disclosed | Information disclosure | Owner approval for each media/contact field; explicit image rights and alt text gate. |
| External link confusion | Spoofing | Render a clear label/destination and restrict to safe URL schemes under the reviewed renderer/client policy. |

## Sources

### Primary (HIGH / authoritative for claims)

- `contracts/openapi.yaml:14-105` — exact public route operations, paging references, slug detail, and contact no-submission description (read 2026-11-25).
- `docs/architecture/backend.md` — tier responsibilities, public/private boundary, draft 404 behavior, SSR/API consumption, and contact policy (read 2026-11-25).
- `.planning/REQUIREMENTS.md` — PORT/CMS requirements and future-candidate scope (read 2026-11-25).
- `AGENTS.md` — project ownership, contract, privacy, and content-assumption constraints (read 2026-11-25).
- `.planning/phases/04-frontend-integration/04-RESEARCH.md` and `04-03-PLAN.md` — SSR route skeleton, public API mappings, Markdown safety, and package checkpoints (read 2026-11-25).
- `.planning/phases/06-quality-launch/06-VALIDATION.md` — future evidence for accessibility, crawlability, CMS-04/CMS-05, and owner-approved release content (read 2026-11-25).

### Secondary (official documentation)

- Google Search Central, “Influencing Title Links in Google Search” — metadata inputs, title rewrites, recrawl timing: https://developers.google.com/search/docs/appearance/title-link (checked 2026-11-25).
- W3C, “Web Content Accessibility Guidelines (WCAG) 2.2” — normative accessibility success criteria: https://www.w3.org/TR/WCAG22/ (checked 2026-11-25).
- W3C WAI, “WCAG 2 Overview” — current WCAG version and publication update overview: https://www.w3.org/WAI/standards-guidelines/wcag/ (checked 2026-11-25).

## Project Constraints (from AGENTS.md)

- Read `.planning/PROJECT.md`, `.planning/STATE.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, and relevant docs/contracts/target app before project decisions.
- Keep Spring Boot in `backend/` and React/Deno in `frontend/`.
- Reflect API changes in `contracts/` and document compatibility implications.
- Review architecture, API conventions, OpenAPI, and security model before endpoint implementation; architecture/flow docs must be agreed first.
- Keep first release portfolio-focused; preserve room for future sections without turning the product into a generic CMS.
- Record durable product/architecture decisions in `.planning/decisions/`.
- Use Git deliberately for major feature/fix/release/development milestones; inspect status, branch appropriately, review diff, commit reviewably; never overwrite others’ work.
- Update `.planning/STATE.md` when completing a phase or changing next step.
- Keep credentials/machine-specific settings out of Git and agent memory; explain assumptions where personal content is unspecified.

## Metadata

**Confidence breakdown:**
- Contract and architecture mapping: HIGH — directly checked against current in-repository OpenAPI and architecture docs.
- Content/navigation recommendations: MEDIUM — consistent with locked first-release goals; specific copy and visual decisions remain owner-approved gates.
- Accessibility/SEO guidance: MEDIUM — based on current official W3C and Google Search Central references; implementation-specific rendering remains tied to Phase 4.

**Research date:** 2026-11-25  
**Valid until:** 2027-02-25 (refresh if Phase 4 route/API design or official standards change)
