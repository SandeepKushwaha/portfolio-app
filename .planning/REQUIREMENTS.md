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
- **CMS-05** Public contact details/content are maintained using Markdown/YAML and displayed read-only. V1 has no contact submission endpoint, form, or visitor-data storage.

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
