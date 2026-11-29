# Phase 5 Validation — Portfolio Experience & Polish

**Status:** Planned; updated with expanded visual polish, theme system, CMS contact management, visitor inquiries, view counters, and enterprise SEO.  
**Scope:** PORT-01 through PORT-08, PORT-10, PORT-11, PORT-12, CMS-04, CMS-05, CMS-06, CMS-07.  
**Execution Plans:** `05-01` through `05-04`.

---

## 1. Requirement Coverage Matrix

| Requirement | Acceptance Evidence | Verification Method | Plan |
|---|---|---|---|
| **PORT-01** | Landing page hero features owner focus, headline, live availability status badge, and published highlights. | Route tests (`public_routes_test.tsx`), raw SSR inspection. | 05-01, 05-02 |
| **PORT-02** | Interactive chronological engineering journey timeline with vertical connectors, milestone badges, and company context. | Route tests; responsive layout review on mobile (375px) and desktop (1440px). | 05-02 |
| **PORT-03** | Work/projects showcase with category/technology filter pills, view count badges, and verified external links. | Route tests; filter interaction verification. | 05-02 |
| **PORT-04** | Writing index with reading time estimations, category tags, view count badges, and stable article slugs. | Unit tests for reading time; raw SSR inspection for direct slug loads. | 05-02 |
| **PORT-05** | Public contact page displays real-time contact details, availability status badge, and social buttons. | Public contact route tests; verification of database-backed settings. | 05-03, 05-04 |
| **PORT-06** | Semantic HTML5 landmarks, skip links, keyboard navigation focus, and mobile/desktop reflow (WCAG 2.2 AA). | Keyboard tab navigation; automated a11y tests. | 05-01, 05-02 |
| **PORT-07** | Direct URLs emit route-specific title, description, and share metadata in initial server-rendered HTML. | `scripts/smoke-local.ts` assertions; curl inspection of raw SSR chunks. | 05-02, 05-04 |
| **PORT-08** | Complete API contract adherence (`contracts/openapi.yaml`) with 100% deterministic Postman sync. | `deno task postman:sync` and Redocly OpenAPI lint check in CI. | 05-03, 05-04 |
| **PORT-10** | Theme System: Dark and Light modes with semantic design tokens, header toggle, and zero FOUC on SSR. | `tests/theme_test.tsx`, manual inspection across theme switches. | 05-01 |
| **PORT-11** | Modern micro-animations: card hover lifts, availability pulse, smooth transitions, honoring `prefers-reduced-motion`. | Visual inspection and reduced motion media query test. | 05-01, 05-02 |
| **PORT-12** | Enterprise SEO: OpenGraph, Twitter Cards, Schema.org JSON-LD (`Person`, `TechArticle`), sitemap.xml, robots.txt. | Google Rich Results testing tool format; sitemap and robots.txt route assertions. | 05-04 |
| **CMS-04** | Draft and archived content remain invisible to public visitors; direct slug requests return 404. | Regression tests with draft/archived fixtures. | 05-02 |
| **CMS-05** | Owner can view and edit contact details, availability status, and social links in real-time via the CMS. | Flyway V4 migration; Spring Security test; CMS form test. | 05-03 |
| **CMS-06** | Visitors can submit project inquiries ("Work with Me") with honeypot anti-spam; owner triages inquiries in CMS. | Flyway V5 migration; rate limiting and honeypot tests; CMS inbox test. | 05-04 |
| **CMS-07** | Privacy-preserving article and project view counts increment atomically without tracking visitor PII. | Deduplication test with `sessionStorage`; atomic SQL update test. | 05-04 |

---

## 2. Command Gates

All commands run through the checked-in Deno and Maven toolchains:

```powershell
# Backend Test & Verification
cd backend
./mvnw clean verify

# Frontend Verification & Build
cd frontend
deno task fmt:check
deno task lint
deno task check
deno task test
deno task build
deno task smoke:local
```

---

## 3. Evidence Log

| Date | Plan | Commit | Scenarios Executed | Result | Gaps / Follow-up |
|---|---|---|---|---|---|
| Pending | 05-01 | Pending | Theme system, design tokens, shadcn/ui primitives, Three.js 3D canvas, micro-animations | Pending | Awaiting Phase 5 kickoff |
| Pending | 05-02 | Pending | Hero availability badge, journey timeline, filterable projects, reading time | Pending | Awaiting Phase 5 kickoff |
| Pending | 05-03 | Pending | Flyway V4, CMS contact settings, OpenAPI sync | Pending | Awaiting Phase 5 kickoff |
| Pending | 05-04 | Pending | Flyway V5, visitor inquiries, view counters, SEO, sitemap | Pending | Awaiting Phase 5 kickoff |
