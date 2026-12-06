# Requirements

Status: v1 scope baseline; unresolved owner content and launch decisions are tracked in `.planning/PROJECT.md` and the phase checkpoints.

## Project foundation

- **BASE-01** The repository separates backend, frontend, API contracts, shared documentation, infrastructure, and planning artifacts.
- **BASE-02** Project goals, requirements, roadmap, current state, and agent instructions are version-controlled so work can move between coding agents.

## First-release goals

- **PORT-01** A visitor can understand the site owner and their focus from the landing page.
- **PORT-02** A visitor can browse an about/journey section and work/experience information.
- **PORT-03** A visitor can browse selected projects with useful descriptions and relevant links.
- **PORT-04** A visitor can find and read published writing, with stable links to individual articles.
- **PORT-05** A visitor can find a clear way to contact the site owner.
- **PORT-06** Pages work on mobile and desktop, support keyboard navigation, and use semantic accessible markup.
- **PORT-07** Public pages have page titles, descriptions, share metadata, and crawlable URLs.
- **PORT-08** The frontend and backend can be developed independently and share an explicit API contract.
- **PORT-09** Local development can run through documented commands and Docker where appropriate.
- **CMS-01** The owner can authenticate to a private content-management area; public visitors cannot register or access administration functions.
- **CMS-02** An authenticated owner can create, edit, publish/unpublish, and remove blogs, projects/work, experience/journey entries, and general pages.
- **CMS-03** CMS content is persisted in PostgreSQL with documented migration and backup expectations.
- **CMS-04** Public API responses expose published content only; draft and unpublished content remain private.
- **CMS-05** Public contact details/content ("Get in Touch", email, location, availability status, social links) are directly editable by the owner via the CMS web application and served through the public API.
- **CMS-06** Visitors can submit inquiries / "Work with Me" proposals through a validated, rate-limited form with anti-bot protection; the owner can review and triage inquiries inside the CMS.
- **CMS-07** Articles and projects track privacy-preserving view counts without logging visitor PII or IP addresses.
- **CMS-08** The authenticated owner can upload supported raster images through the CMS and use them for site settings and content covers; public visitors can retrieve uploaded images by stable URL.
- **PORT-10** The application supports Dark and Light themes with customizable design tokens, seamless header toggle, persistent user choice, and zero Flash of Unstyled Content (FOUC) during SSR.
- **PORT-11** Interactive visual polish and modern micro-animations (smooth card lifts, interactive engineering journey timeline, glowing availability indicators, animated navbar blur) with strict reduced-motion accessibility support.
- **PORT-12** Comprehensive SEO and social sharing: dynamic OpenGraph tags, Twitter Cards, Schema.org JSON-LD structured data (`Person`, `TechArticle`, `WebSite`), automated `sitemap.xml`, and `robots.txt`.

## Quality goals

- Keep navigation and content structure understandable as new sections are added.
- Keep public content readable without requiring a visitor account.
- Avoid publishing private information, secrets, or unreviewed draft content.
- Require authorization and CSRF protections appropriate to the selected browser authentication model for every CMS write operation.
- Provide useful loading, empty, and error states wherever data is fetched.

## Later candidates (not committed for v1)

- Research and notes as a distinct content section
- Lifestyle and opinion categories, tags, and topic landing pages
- Search, RSS/newsletter, editorial tools, or a private publishing workflow
- Analytics and richer engagement features, subject to privacy requirements

## Acceptance criteria to define during phase planning

Visual direction, content inventory, page-level copy, API behavior, and hosting details remain open and should be settled before implementation tasks depend on them.
