# Phase 5 Validation — Portfolio Experience

Status: Planned; execute after Phase 4 public routes/client. Scope: PORT-01 through PORT-08, CMS-04, CMS-05. PORT-09 and CMS lifecycle/persistence requirements remain assigned to other phases.

| Requirement | Acceptance evidence | Verification |
|---|---|---|
| PORT-01 | Home focus/highlights use approved profile and published records. | Frontend tests/check/build; owner reviews copy and highlights. |
| PORT-02 | About and journey use approved facts. | Route tests; owner verifies chronology and claims. |
| PORT-03 | Work has descriptions and safe links. | Route tests; owner approves projects, outcomes, links, asset rights/alt text. |
| PORT-04 | Paginated writing and stable direct article URLs. | Route tests, SSR direct slug inspection, pagination and Markdown safety review. |
| PORT-05 | Contact gives approved public path. | Route tests; review exact values and confirm no visitor collection. |
| PORT-06 | Semantic keyboard use and mobile/desktop reflow. | Route tests plus dated keyboard/focus and narrow/wide viewport review. WCAG 2.2 AA remains proposed pending owner confirmation. |
| PORT-07 | Direct URLs have route-specific title/description/share metadata in SSR. | SSR inspection for home, about, journey, work, article index/detail, contact. Do not assume production domain. |
| PORT-08 | Client/loaders conform to OpenAPI. | Compare tests/types/methods to contracts/openapi.yaml; record compatibility corrections with API work. |
| CMS-04 | Draft/archive/admin fields never appear publicly. | Tests with unpublished fixtures; direct slug and cache behavior review. |
| CMS-05 | Approved Markdown/YAML contact renders safely without submission. | Hostile content/link tests; verify no form, mutation, external form, tracking, or storage. |

## Commands

Use task names finalized in frontend/README.md and frontend/deno.json by Phase 4. Expected gate:

    Set-Location frontend
    deno task test
    deno task check
    deno task build

Request direct URLs (not client navigation) for home, about, chosen journey route, projects, articles, a published article slug, and contact. Verify content and metadata in initial HTML. Missing and unpublished article slugs must share public not-found behavior. If Phase 4 selects different checked-in task names, update this matrix before execution. Do not add browser automation or Markdown packages without reopening package legitimacy review.

## Content and privacy gates

- Owner approves copy, project/article selection, dates/roles/outcomes, contact channels, and social destinations.
- Every image needs approved source/rights plus informative or decorative alternative-text intent. Use approved static assets; do not add upload/storage/CDN.
- Public loaders call only typed anonymous methods from frontend/src/api/public.ts; no admin APIs or editor/audit fields.
- Markdown retains Phase 4 raw-HTML-disabled and safe URL policy.
- Contact remains read-only; no form, external submission, tracking, or visitor-data storage.
- Redact credentials, cookies, contact values, and draft bodies from evidence.

## Completion and Phase 6 handoff

Pass when commands succeed, route/privacy tests pass, owner approves copy/assets/contact, accessibility review is recorded, and every matrix row has evidence. Phase 6 owns production browser/device coverage, hosting/domain/canonical URL, deployment, and launch approval. Phase 5 approval is not production launch approval.

| Date | Commit | Command/review | Result | Evidence |
|---|---|---|---|---|
| Pending | Pending | Pending execution | Pending | Pending |
