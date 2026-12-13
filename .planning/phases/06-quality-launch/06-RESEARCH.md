# Phase 6: Quality and Launch — Research

**Researched:** 2026-12-13 (re-research; supersedes the 2026-11-24 draft)  
**Domain:** Production readiness — quality evidence, accessibility, SEO/metadata, security hardening, recovery, deployment and launch for a single-owner CMS-backed portfolio  
**Confidence:** HIGH for in-repo state, commands, versions and framework behaviours verified in this session; MEDIUM for provider-neutral launch recommendations because hosting, region, budget and RPO/RTO are still owner decisions.

> **Why this file was rewritten.** The previous research was written when Phase 3 local acceptance was still pending, so it spent most of its budget on "should we accept the app yet?" questions. Phase 3, 4 and 5 are now **COMPLETE and verified** (Phase 5: `05-VERIFICATION.md` — 14 PASS / 5 PARTIAL / 0 FAIL, commit `7993803`, PR #60, CI run `48971025210`). Phase 6 is therefore no longer a gate-approval phase; it is a **close-the-gaps, harden, prove-recovery, then launch** phase. This version reflects the shipped code as of `4aaa6d2` and records only carry-overs that actually still exist.

<user_constraints>
## User Constraints

### Locked Decisions
- Backend is a Spring Boot service in `backend/`; frontend is a separate React/Deno app in `frontend/`.
- Use PostgreSQL for CMS content and owner data.
- V1 owner authentication is app-managed email/password with a server-side session cookie; no public registration.
- Public reads are anonymous and expose published content only. Owner CMS operations require authentication.
- Use Spring Security `SecurityFilterChain`, adaptive password hashing, CSRF protection, exact-origin CORS, and a one-time owner bootstrap.
- The public API is versioned under `/api/v1`.
- Contact details/content use Markdown/YAML; no contact submission endpoint is in the current contract.
- Use Docker Compose for local application + PostgreSQL development, with persistent local database storage.
- Establish successful local validation before choosing a hosting provider. Hosting-specific deployment work is deferred until that gate.
- Google sign-in/OIDC and JWT are deferred until local validation succeeds and a multi-user use case exists.
- Read and review the backend architecture, API conventions, OpenAPI contract, and security model before implementing endpoints; keep API changes reflected in `contracts/`.
- Keep secrets and machine-specific configuration out of Git, images, prompts, and committed MCP configuration.
- Use Git deliberately for major changes, review diffs, and keep commits reviewable; update `.planning/STATE.md` when the next step changes.

### Agent Discretion
- Select deployment platform, registry, database service, secret integration, and monitoring after the local acceptance gate, based on the portfolio’s actual traffic, cost, recovery, and operational needs.
- Define practical availability, backup retention, recovery point (RPO), recovery time (RTO), and alert thresholds before production; do not invent these values in code or documentation.
- Use a proportionate OWASP ASVS checklist and automated controls appropriate to a small public portfolio with one owner account.

### Deferred Ideas (OUT OF SCOPE)
- Production hosting selection or provider-specific deployment configuration before Phase 3 local acceptance passes.
- Google sign-in/OIDC, JWT, public registration, and multi-user administration absent a real collaborator need.
- Contact form/submission storage, email delivery, analytics, and other unapproved data collection.
- Kubernetes, high-availability architecture, or complex observability infrastructure without demonstrated scale or platform need.
</user_constraints>

### Gate status at 2026-12-13 (does not change any locked decision)

| Locked gate | State | Consequence for Phase 6 |
|---|---|---|
| "Successful local validation before choosing a hosting provider" | **SATISFIED** — Phase 3 local acceptance closed; Phase 5 verified with 0 FAIL (`05-VERIFICATION.md`) | The hosting *checkpoint* is now reachable. Provider selection is still an OWNER decision and is still out of scope for the researcher. |
| "Hosting-specific deployment work deferred until that gate" | **GATE OPEN, DECISION PENDING** | Plans may prepare provider-neutral artifacts (runbooks, probe checks, restore drill) but must not create provider resources before the owner's selection. |
| Deferred: OIDC/JWT/registration/analytics/K8s | unchanged | Remain out of scope. Nothing in this research recommends them. |

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PORT-06 | Pages work on mobile and desktop, support keyboard navigation, and use semantic accessible markup. | No automated a11y gate exists today. Verified baseline: `deno task test` = 111 passed / 43s, `deno lint` and `deno fmt:check` clean. Gap: no `axe-core`/`pa11y` runner, no viewport/keyboard/screen-reader evidence file (`docs/runbooks/` does not exist). |
| PORT-07 | Public pages have page titles, descriptions, share metadata, and crawlable URLs. | Verified: `buildMetaTags()` and `serializeJsonLd()` in `frontend/app/lib/seo.ts` have **zero call sites**; routes emit only title+description (+`og:title` on articles). No canonical, no `og:image`, no Twitter card, no JSON-LD, and `sitemap[.]xml.ts` omits project URLs (no project detail route exists). |
| PORT-08 | The frontend and backend can be developed independently and share an explicit API contract. | Verified: `contracts/openapi.yaml` + `.redocly.yaml` + `infra/scripts/validate-openapi.ps1` exist and CI runs Redocly `2.82.0` plus `scripts/sync-postman.ts` drift check. Gap: `deno audit` currently reports 15 advisories in the frontend tree, and CI has no SCA job. |
| PORT-09 | Local development can run through documented commands and Docker where appropriate. | Verified: `infra/compose.yaml`, `infra/compose.unified.yaml`, `infra/Dockerfile.unified`, `infra/scripts/initialize-local-database.ps1`, `bootstrap-owner.ps1/.sh`, `docs/development/local-run-guide.md`. Gap: unified Compose sets a browser-visible API origin of `http://localhost:8080` (see Pitfall 1). |
| CMS-01 | The owner can authenticate to a private content-management area; public visitors cannot register or access administration functions. | Verified: `SecurityConfig` uses BCrypt(12), cookie-backed CSRF via `CookieCsrfTokenRepository` + `SpaCsrfTokenFilter`, CORS from `app.cors.allowed-origins`. Gap: session cookie `Secure`/`SameSite` are **not set anywhere** (see Pitfall 3), and `OwnerAuthenticationTest` exists but no cookie-attribute assertion. |
| CMS-02 | An authenticated owner can create, edit, publish/unpublish, and remove blogs, projects/work, experience/journey entries, and general pages. | Verified: `AdminContentController` + `ContactSettingsForm.tsx` + `AdminContentApiTest`. Gap: no `AdminSettingsControllerTest` or `AdminAnalyticsControllerTest`, so those surfaces have no automated regression net. |
| CMS-03 | CMS content is persisted in PostgreSQL with documented migration and backup expectations. | Verified: Flyway `validate-on-migrate: true`, `postgres:18-alpine`, named volume `portfolio_postgres_data`, `DatabaseMigrationTest`. Gap: `infra/scripts/verify-backup-restore.ps1` is **referenced by `06-VALIDATION.md` but does not exist**; no measured restore has ever been recorded. |
| CMS-04 | Public API responses expose published content only; draft and unpublished content remain private. | Verified: `PublicContentApiTest`, public-only loaders, 404-on-hidden behaviour. Residual risk: project-view tracking (`/api/v1/public/projects/{slug}/view`) has no frontend caller, so project-view counters are structurally dead. |
| CMS-05 | Public contact details/content ("Get in Touch", email, location, availability status, social links) are directly editable by the owner via the CMS web application and served through the public API. | Verified: contract `SiteSettings` exposes `location`, `socialLinks`, `availabilityStatus`; admin form edits them. Gap: `contact.tsx` still hard-codes Bengaluru/GitHub/LinkedIn fallbacks instead of rendering the live values. |
</phase_requirements>

## Summary

Phase 6 is now a **closing phase, not an approval phase**. The application builds, lints, and tests cleanly (verified this session: `deno fmt:check` 91 files exit 0, `deno lint` 87 files exit 0, `deno task test` **111 passed / 0 failed in 43s**, Java 21.0.13.1, Deno 2.9.7, Docker 29.10.1, `gh` 2.106.0). What remains is a set of *known, enumerable* gaps that Phase 5 explicitly deferred, plus the launch decision that the user deliberately reserved for themselves.

Three gaps dominate the phase, and all three are cheap to fix but expensive to leave open:

1. **Metadata and crawlability are built but unwired.** `frontend/app/lib/seo.ts` already exports a correct `buildMetaTags()` (canonical origin resolution, OG image, `twitter:card summary_large_image`, JSON-LD serialization) and a unit test covers it — yet **nothing calls it**. Public pages therefore ship the minimum crawler surface: a title and description. This is a one-file-per-route wiring job, not a research problem.
2. **Security posture has three verified holes, not hypothetical ones.** `X-Forwarded-For` is trusted verbatim for inquiry rate limiting; the session cookie's `Secure`/`SameSite` attributes are not configured anywhere (`APP_SESSION_SECURE_COOKIE`, which `docs/deployment/uat-prod-deployment-guide.md` presents as a supported knob, **is not read by any code**); and Actuator reports `show-details: always` with `metrics` exposed.
3. **Recovery is documented but never demonstrated.** `CMS-03`'s evidence chain points at `infra/scripts/verify-backup-restore.ps1`, which does not exist. Until a disposable-target restore is actually run and timed, "recoverable" is a claim, not evidence.

A fourth, quieter gap emerged from verification and should shape Plan 06-03: **the repository has no reverse-proxy configuration**. `vite.config.ts` has no `proxy` block, `react-router.config.ts` only sets `ssr: true`, and `infra/compose.unified.yaml` hands the *browser* `VITE_API_BASE_URL: http://localhost:8080`. The documented single-origin/Nginx topology — the thing that makes the cookie+CSRF design work at all — exists only as a diagram in `docs/deployment/uat-prod-deployment-guide.md`. Launching without that artifact is the single most likely way to ship a broken login page.

**Primary recommendation:** Treat Phase 6 as five evidenced gates, in order: **(A) close the Phase 5 carry-overs in code**, **(B) add the missing automated gates** (a11y, dependency scan, restore drill, the three absent integration tests), **(C) collect owner-signable manual evidence** (keyboard, screen reader, mobile, content/privacy review), **(D) run the owner's hosting decision checkpoint**, **(E) execute provider-neutral staging → promote-by-digest → rollback rehearsal**. Never let (D) start before (A)–(C) are attached to the phase as artifacts; that ordering is the user's explicit decision and is the only thing standing between "we have a nice repo" and "a stranger can load this on a phone".

## Phase 5 Closure Reality and Carry-Overs

This section is the delta the planner needs. Everything below was re-verified against the working tree at `4aaa6d2`, not copied from the Phase 5 summary.

### What Phase 5 actually closed

- Verification: `VERIFIED_WITH_GAPS`, 0 FAIL, 0 blockers, 14/19 requirements PASS.
- Frontend test suite green: **111 tests, 43s** (`deno task test`), lint and format clean.
- Contract/CI integrity: Redocly lint + generated-Postman drift check already wired in CI.

### What remains open, with the exact code location

| # | Carry-over | Verified evidence | Nature | Owning plan |
|---|-----------|-------------------|--------|-------------|
| C1 | `buildMetaTags()` / `serializeJsonLd()` never called | `frontend/app/lib/seo.ts` exports both; recursive search over `frontend/app/**` finds **no** call site; `article.$slug.tsx` hand-writes `title`, `description`, `og:title` only | Code (wiring) | 06-01 |
| C2 | No canonical/OG-image/Twitter/JSON-LD output | Same as C1; `seo.ts` already resolves `APP_CANONICAL_ORIGIN` with request-origin fallback and `og-default.svg` | Code (wiring) | 06-01 |
| C3 | Sitemap omits projects | `frontend/app/routes/sitemap[.]xml.ts` fetches articles and `_projectsPage` but emits only static + article URLs | Code + design decision: add project detail route or drop the unused fetch | 06-01 |
| C4 | Project view tracking is dead | `frontend/app/lib/viewBeacon.ts` supports `kind: "projects"`; only `article.$slug.tsx` calls it; `routes.ts` has **no** project detail route; contract already has `/api/v1/public/projects/{slug}/view` | Code + route decision | 06-01 |
| C5 | Contact page ignores live settings | `contact.tsx` uses settings for email/availability, falls back to hard-coded Bengaluru/GitHub/LinkedIn for location/links; contract `SiteSettings` has `location` + `socialLinks`; admin form edits them | Code (wiring) | 06-01 |
| C6 | `X-Forwarded-For` trusted blindly | `PublicInquiryController.resolveClientIp()` takes the first comma-separated XFF value, else `getRemoteAddr()`; no trusted-proxy allowlist | Code (security) | 06-01 |
| C7 | Session cookie `Secure`/`SameSite` unset | No match for `secure-cookie`, `setSecure`, `SameSite`, `session.cookie` under `backend/src/main/**`; `application.yml` `app:` block contains only `media.storage-path` | Code (security) + doc fix | 06-01 |
| C8 | Actuator over-exposes | `application.yml`: `exposure.include: health,info,metrics`, `endpoint.health.show-details: always`, probes enabled | Config (security) | 06-01 |
| C9 | Missing integration tests | Present: `AdminContentApiTest`, `DatabaseMigrationTest`, `HealthControllerTest`, `MediaControllerTest`, `OwnerAuthenticationTest`, `PublicContentApiTest`, `DotenvEnvironmentPostProcessorTest`. Absent: visitor-inquiry (honeypot/429), admin settings, admin analytics | Test authoring | 06-01 |
| C10 | Restore never demonstrated | `infra/scripts/verify-backup-restore.ps1` **missing**; `06-VALIDATION.md` cites it as the CMS-03 command | Script + measured drill | 06-02 |
| C11 | No release-readiness runbook | `docs/runbooks/` does not exist; `06-VALIDATION.md` cites `docs/runbooks/release-readiness.md` | Docs | 06-01/06-02 |
| C12 | No a11y automation | No `axe`/`pa11y`/`playwright` dependency in `frontend/deno.json`; no a11y CI job | Tooling | 06-01 |
| C13 | No dependency/SBOM scan in CI | `backend/pom.xml` has **no** `jacoco`, `dependency-check`, `failsafe`, or formatting plugin; CI has no Trivy/Gitleaks/CodeQL job | CI | 06-01/06-03 |
| C14 | Supply-chain pinning inconsistency | `.github/workflows/ci.yml` pins `actions/checkout` and `setup-java` to SHAs but uses `denoland/setup-deno@v2` as a mutable tag; base images (`postgres:18-alpine`, `eclipse-temurin:21-*`, `denoland/deno:alpine`) are tag- not digest-pinned | CI/config | 06-01 |
| C15 | No single-origin proxy artifact | `vite.config.ts` (`server.port: 3000` only), `react-router.config.ts` (`ssr: true`), and the app tree contain no proxy; the Nginx routing lives only in a Mermaid/text diagram | Code/config (launch blocker) | 06-03 |
| C16 | Browser API origin is wrong in unified Compose | `infra/compose.unified.yaml` sets `API_BASE_URL: http://127.0.0.1:8080` (server-side) **and** `VITE_API_BASE_URL: http://localhost:8080` (browser-side) | Config (launch blocker) | 06-03 |
| C17 | Env var name drift | `root.tsx` reads `PUBLIC_API_BASE_URL`; `app/api/client.ts` reads `PORTFOLIO_API_BASE_URL` → `API_BASE_URL` → `VITE_API_BASE_URL`. Only `VITE_API_BASE_URL` is common to both | Code (config) | 06-03 |
| C18 | Frontend dependency advisories | `deno audit` (2.9.7): **15 advisories — 1 low, 9 moderate, 5 high, 0 critical**. High: `@faker-js/faker` ≤10.4.0, `js-yaml` <4.3.2 (3 GHSAs), `lodash` ≤4.17.23. All are **transitive** — none appear in `deno.json` imports | Dependency triage | 06-01 |
| C19 | Duplicate test filenames | `frontend/tests/` contains both snake_case and kebab-case pairs (`admin_content_test.tsx` + `admin-content.test.tsx`, `api_client_test.ts` + `api-client.test.ts`, `auth_client_test.ts` + `auth-client.test.ts`, `local_integration_test.ts` + `local-integration.test.ts`) | Hygiene (dedupe before adding more) | 06-01 |
| C20 | Owner bootstrap password in argv | `infra/entrypoint-unified.sh:73` posts the bootstrap form with `wget --post-data "email=…&password=${OWNER_PASSWORD}"`, visible in the container process list while it runs | Security (launch) | 06-03 |

### Explicitly *not* a Phase 6 gap (do not plan work here)

- `frontend/Dockerfile` exists and is a correct two-stage `denoland/deno:alpine` build running as UID 1000 with a `HEALTHCHECK`; `docs/deployment/application-delivery.md` line 15 still says the frontend image is "planned in Phase 6" — that sentence is stale documentation, not missing work.
- `infra/scripts/validate-openapi.ps1` **does** exist (also `.sh`), alongside `bootstrap-owner.ps1/.sh` and `initialize-local-database.ps1`.
- Playwright was deliberately deferred in Phase 4/5 ("do not treat API tests alone as evidence of browser cookie/CORS behaviour"); Phase 6 is where that deferral comes due.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Metadata, canonical URLs, JSON-LD, sitemap | Frontend Server (SSR) | Browser / Client | React Router SSR produces crawler-visible HTML; `seo.ts` runs where the request origin is known, so the route loaders/modules own it — not a client effect. |
| Session, CSRF, authorization, rate limiting | API / Backend | Browser / Client | Spring Security is the enforcement point; the frontend can only send credentials and tokens correctly. The `X-Forwarded-For` trust decision must also live in the API tier, driven by ingress configuration. |
| Single public origin, TLS, `/api` routing | Hosting / Edge (reverse proxy) | API / Backend | One origin is what makes `SameSite` + CSRF work. Neither the Deno SSR server nor Vite proxies today, so this is an edge-tier artifact that must exist before launch. |
| Image build, SBOM, scan, immutable identity | GitHub Actions / Build | Container Registry | CI is already the artifact producer; scanning and pinning belong in the same workflow so provenance is a by-product, not a separate claim. |
| Database migration, backup, restore evidence | Database / Storage | API / Backend | Flyway owns schema convergence; the restore drill is an operational script producing evidence, measured on a disposable target. |
| Availability probes, log hygiene, alerting | Hosting / Operations | API / Backend | The app exposes `/api/v1/health`, `/api/v1/health/ready`; Actuator detail level is an app-side config decision, alert destinations are owner-side. |
| Accessibility, keyboard, mobile, visual QA | Browser / Client | — | Automated axe/pa11y coverage is partial by construction; human evidence is the only acceptable proof for the remainder. |
| Dependency vulnerability triage | Build / CI | Both apps | `deno audit` covers the frontend tree; `dependency-check-maven` or Trivy covers the backend/image. |

## Standard Stack

### Core (quality + launch gates)

| Tool | Verified version | Purpose | Why this one |
|---|---|---|---|
| Deno task suite (existing) | **2.9.7** `[VERIFIED: deno --version]` | `fmt:check`, `lint`, `check`, `test`, `build` | Already the project's gate; adding tools outside `deno.json` tasks would fragment evidence. |
| `deno audit` | Built in since 2.6; `--fix` since 2.8 `[CITED: https://docs.deno.com/runtime/reference/cli/audit/]` | Frontend dependency CVE scan from `deno.lock` | Native, no npm shim, works offline-ish against the lockfile, and is the only scanner that understands this project's `npm:` specifiers. |
| `@axe-core/playwright` | **4.14.1** `[VERIFIED: npm registry]` | WCAG A/AA automated checks inside Playwright | Deque's official binding; assertable in a normal test; axe-core 4.14.1 is the current engine `[CITED: https://github.com/dequelabs/axe-core/releases]`. |
| `@playwright/test` | **1.66.0** `[VERIFIED: npm registry]` | Browser E2E, keyboard, viewport, cookie/CSRF assertions | The deferred Phase 4/5 browser evidence lands here; Playwright is the only tool in this list that can prove cookie attributes and CORS behaviour in a real browser. |
| `pa11y-ci` | **5.0.0** `[VERIFIED: npm registry]` | URL-list accessibility fallback | Only worth adding if Playwright is rejected for cost/complexity; do not run both as gates. |
| `@lhci/cli` | **0.17.0** `[VERIFIED: npm registry]` (note: secondary blogs still cite 0.16.1) | Performance/SEO budgets | Use `budgetsFile` for explicit numeric budgets `[CITED: https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md]`. |
| Trivy | **v0.77.0** (2026-12-01) `[CITED: https://github.com/aquasecurity/trivy/releases]` | Image + filesystem + IaC scan, SBOM | Single binary, covers both images plus the repo; produces CycloneDX for release evidence. |
| Gitleaks | **v8.30.1**; `gitleaks-action` **v3.0.0** `[CITED: https://github.com/gitleaks/gitleaks/releases]` | Secret scanning | v3 is required: v2 runs on Node 20, which GitHub removed from hosted runners in September 2026 `[CITED: https://github.com/gitleaks/gitleaks-action]`. |
| OWASP dependency-check-maven | **13.0.0** (published 2026-08-03) `[CITED: https://dependency-check.github.io/DependencyCheck/dependency-check-maven/plugin-info.html]` | Backend SCA bound to `verify` | Standard Maven-native SCA. **Needs an NVD API key** or the first run takes 20+ minutes and CI will 403 under parallel builds `[CITED: https://github.com/dependency-check/DependencyCheck]`. |
| ZAP baseline action | **v0.15.0** `[CITED: https://github.com/zaproxy/action-baseline/releases]` | Passive DAST against the staging URL | Cheap, non-attacking, safe to run against staging; complements Trivy (which cannot see runtime headers). |
| OWASP ASVS | **5.0.0** stable `[CITED: https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release]` | Security checklist framing | Versioned, auditable wording for the CMS-01/CMS-04 controls. |

### Supporting

| Tool | Version | Purpose | When to use |
|---|---|---|---|
| `git` + `gh` CLI | `gh` **2.106.0** `[VERIFIED: gh --version]` | Protected-environment promotion, PR checks | Already the repo's merge path; use for release PRs and environment approvals. |
| Docker | **29.10.1** `[VERIFIED: docker --version]` | Reproducing the two images locally before staging | Mandatory before promoting a digest. |
| CycloneDX SBOM | emitted by Trivy | Release evidence for both digests | Attach to the release record, not to the image. |

### Alternatives Considered

| Instead of | Could use | Tradeoff |
|---|---|---|
| `@axe-core/playwright` inside Playwright | `pa11y-ci` URL list | pa11y-ci needs no browser-test code but cannot click into dialogs/tabs or assert cookie attributes; choosing it alone reintroduces the Phase 4 "API tests are not browser evidence" problem. |
| `deno audit` | `npm audit` via `npm:` shim | `npm audit` would require a parallel `node_modules`-centric workflow and cannot see Deno's resolver. Rejected — and note audit *counts* differ between the two tools because npm counts packages while `deno audit` counts advisories, so never compare the numbers directly `[CITED: https://docs.deno.com/runtime/reference/cli/audit/]`. |
| `dependency-check-maven` | Trivy on the fat JAR | Trivy needs no NVD key and no 20-minute cold start; dependency-check understands Maven coordinates better. Trivy alone is an acceptable v1 if the NVD key is a blocker — record the choice. |
| ZAP baseline | Full ZAP active scan | Active scanning is out of proportion for a single-owner portfolio and needs a disposable target; keep baseline passive only. |
| Composing our own a11y/SEO/CI glue | Hosted scanners (axe DevTools, a11yFlow, Socket) | Hosted services add an account, a secret and a data-sharing decision; the local tools are sufficient and keep the "no unapproved data collection" constraint intact. |

### Package Legitimacy Audit

Method: `npm view <pkg> version` for every npm package (2026-12-13) plus official release pages for GitHub Actions/Maven artefacts. No package was installed by this research.

| Package | Registry | Latest | Source repo | Verdict | Disposition |
|---|---|---|---|---|---|
| `axe-core` | npm | 4.14.1 | github.com/dequelabs/axe-core | OK | Approved (dev-only) |
| `@axe-core/playwright` | npm | 4.14.1 | github.com/dequelabs/axe-core-npm | OK — MPL-2.0, Deque-maintained, ~26M weekly downloads `[CITED: https://www.npmjs.com/package/@axe-core/playwright]` | Approved (dev-only) |
| `@playwright/test` | npm | 1.66.0 | github.com/microsoft/playwright | OK | Approved (dev-only) |
| `pa11y-ci` | npm | 5.0.0 | github.com/pa11y/pa11y-ci | OK — fallback only | Approved, not planned |
| `@lhci/cli` | npm | 0.17.0 | github.com/GoogleChrome/lighthouse-ci | OK | Approved (dev-only) |
| `dependency-check-maven` | Maven Central | 13.0.0 | github.com/dependency-check/DependencyCheck | OK | Approved |
| `gitleaks` | Docker/GH Action | v8.30.1 / v3.0.0 | github.com/gitleaks/gitleaks | OK | Approved |
| `trivy` | Docker/GH Action | v0.77.0 | github.com/aquasecurity/trivy | OK | Approved |
| `zaproxy/action-baseline` | GitHub Action | v0.15.0 | github.com/zaproxy/action-baseline | OK | Approved |

**Packages removed ([SLOP]):** none.  
**Packages flagged [SUS]:** none.  
**Unrequested installs:** a11y tooling is dev-time only; it must **not** enter the runtime import graph in `frontend/deno.json`. Pin exact versions and keep them out of `deno.lock`'s runtime set if the task split allows.

## Architecture Patterns

### System Architecture Diagram — launch pipeline (target state)

```text
                 ┌──────────────────────────────────────────────┐
 Reviewed source │  PR: fmt:check · lint · check · test · build │
 + contract      │      · deno audit · mvnw verify             │
                 │      · Redocly · Postman drift · a11y (PW)  │
                 └───────────────────┬──────────────────────────┘
                                     │ merge to main
                                     ▼
                 ┌──────────────────────────────────────────────┐
                 │ Build backend image + frontend image         │
                 │ tag = git SHA · Trivy SBOM + scan            │
                 │ publish by immutable DIGEST                  │
                 └───────────────────┬──────────────────────────┘
                                     ▼
                 ┌──────────────────────────────────────────────┐
                 │ UAT / staging (single origin, Nginx)         │
                 │ Flyway migrate → health/ready → ZAP baseline │
                 │ restore drill on disposable DB → smoke       │
                 └───────────────────┬──────────────────────────┘
                                     ▼
                        ┌────────────────────────────┐
                        │ OWNER GATE (hosting + go)  │
                        └────────────┬───────────────┘
                                     │ approved
                                     ▼
                 ┌──────────────────────────────────────────────┐
                 │ Promote the SAME digests to production       │
                 │ rolling replace → /ready → traffic shift     │
                 │ automated prod smoke → release record        │
                 └───────────────────┬──────────────────────────┘
                                     ▼
                 ┌──────────────────────────────────────────────┐
                 │ Observe: probes, logs, alert route           │
                 │ Rollback rehearsed: previous digest + PITR   │
                 └──────────────────────────────────────────────┘
```

Two decision points matter: **"promotable?"** (everything in the PR/CI box is green) and **"owner approved?"** (hosting selected, RPO/RTO stated, content/privacy reviewed). A failure at either point must stop the pipeline, not downgrade it.

### Single-origin topology (the artifact that does not exist yet)

```text
Browser ──HTTPS──▶ Edge (TLS) ──▶ Reverse proxy (single origin)
                                     ├── /api/*  ──▶ Spring :8080
                                     └── /*      ──▶ Deno SSR :3000
                                                     │ server-side fetch
                                                     └──▶ http://backend:8080
```

Consequences the planner must encode:

- The **browser** must be told an origin it can actually reach. `VITE_API_BASE_URL: http://localhost:8080` in `infra/compose.unified.yaml` satisfies a developer's laptop, never a browser.
- The **SSR process** should use an internal address (`API_BASE_URL`/`PORTFOLIO_API_BASE_URL`), which is already how `app/api/client.ts` resolves it.
- Cookie attributes (`Secure`, `SameSite=Lax`) only become coherent once one origin serves both.

### Recommended Project Structure (additions only)

```text
docs/
└── runbooks/
    ├── release-readiness.md        # owner-signable evidence index (missing today)
    ├── rollback.md                 # digest rollback + PITR steps
    └── incident-response.md        # who is paged, what they check
infra/
├── nginx/portfolio.conf            # /api → backend, / → frontend (missing today)
└── scripts/
    ├── verify-backup-restore.ps1   # missing; cited by 06-VALIDATION.md
    └── verify-backup-restore.sh
frontend/
└── tests/
    ├── accessibility.spec.ts       # axe + playwright, wcag2a/2aa/21a/21aa/22aa
    └── launch-smoke.spec.ts        # cookie attrs, CSRF, direct-slug 404
```

### Pattern 1: Wire metadata at the route, not in a component effect

**What:** Each public route module calls the existing `buildMetaTags()` and adds JSON-LD via `serializeJsonLd()`; the sitemap enumerates the same route set the router actually serves.
**When to use:** Every route under `frontend/app/routes/` that is publicly addressable.
**Why:** `seo.ts` already resolves the canonical origin from `APP_CANONICAL_ORIGIN` with a request-origin fallback, so it must run server-side where that request exists. A client-side `useEffect` would emit nothing to crawlers — exactly the failure PORT-07 exists to prevent.

```ts
// Shape only — verify the real signature before coding.
// Source: frontend/app/lib/seo.ts (exports buildMetaTags, serializeJsonLd, resolveCanonicalOrigin)
import { buildMetaTags, serializeJsonLd } from "~/lib/seo";

export function meta({ data, location }: Route.MetaArgs) {
  return buildMetaTags({
    title: data.article.title,
    description: data.article.summary,
    path: location.pathname,
    image: data.article.coverImageUrl,
  });
}
```

### Pattern 2: One published-route inventory drives sitemap, robots, and tests

**What:** A single list of public paths (static + published slugs) feeds `sitemap[.]xml.ts` and the launch smoke test.
**Why:** Today the sitemap fetches projects and discards them (`_projectsPage`), because no project detail route exists. One inventory prevents that class of drift and gives the a11y/E2E suite a canonical URL list.

### Pattern 3: Restore drill on a disposable target, measured

**What:** `verify-backup-restore.ps1` must assert its target is disposable/isolated, restore into it, compare a checksum/fixture, and print elapsed time.
**Why:** The failure mode is a "successful" restore into the production database. The script must refuse to run without an explicit disposable-target name (see Pitfall 5).

### Pattern 4: SCA where the lockfile lives

**What:** `deno audit` in the frontend job, Trivy (or dependency-check) in the backend job, both non-blocking on first introduction with a recorded baseline, then ratcheted.
**Why:** 15 advisories exist today (0 critical). A gate that fails immediately will be disabled within a week; a ratcheting gate with a committed baseline and an expiry date survives.

### Anti-Patterns to Avoid

- **Calling the phase done when CI is green.** Green CI proves the tests we have pass; it says nothing about the 20 carry-overs above.
- **Adding a11y tooling to the runtime import graph.** Dev-only means dev-only; a scanner in `deno.json` imports ships to production.
- **Using `deno audit --ignore` for these specific findings.** Verified this session: `--ignore` takes CVE IDs, and all five high findings are GHSA-only (no CVE), so the flag does not suppress them. Use `--level` thresholds plus a recorded baseline instead (Pitfall 2).
- **Trusting `X-Forwarded-For` "because the proxy sets it".** Any client can send that header directly unless the app is unreachable except through the proxy.
- **Documenting a knob that does not exist.** `APP_SESSION_SECURE_COOKIE` appears in `docs/deployment/uat-prod-deployment-guide.md` but is read by no code; either implement it or delete it.
- **Promoting a rebuilt image.** Rebuilding at deploy time destroys the "same digest" guarantee that `docs/deployment/application-delivery.md` already promises.
- **Floating tags in CI.** `denoland/setup-deno@v2` and `postgres:18-alpine` are movable; the repo already SHA-pins two actions, so the inconsistency is a maintenance bug, not a philosophy.

## Don't Hand-Roll

| Problem | Don't build | Use instead | Why |
|---|---|---|---|
| SQL/schema migration | Ad-hoc DDL scripts | Flyway (already present, `validate-on-migrate: true`) | Checksums, ordering, and failed-migration recovery are already solved. |
| Accessibility rules engine | Custom DOM checks | axe-core via `@axe-core/playwright` | 100+ maintained rules mapped to WCAG criteria; hand-rolled checks drift from the spec. |
| Session/CSRF plumbing | Custom token header scheme | Spring Security `CookieCsrfTokenRepository` + `SpaCsrfTokenFilter` (already present) | The hard part is the SPA double-submit dance, which is already implemented. |
| Image scanning | Grepping `pom.xml` for versions | Trivy / dependency-check | CPE matching against NVD is not a thing to reimplement. |
| Secret scanning | Regex over the diff | Gitleaks | Rule maintenance + `--redact` + baselines. |
| Frame-ancestor/XSS header policy | Per-controller header writes | Ingress/edge config + a single Spring filter | One place to audit; ZAP baseline will flag the gaps if you miss them. |
| Reverse proxy | Writing a Node/Deno proxy route | Nginx (or the selected host's ingress) | TLS, timeouts, body limits, header hygiene, and WebSocket/SSE handling are not worth re-owning. |

**Key insight:** almost every "build it ourselves" option here is already solved *inside this repo* — `seo.ts`, `viewBeacon.ts`, `SpaCsrfTokenFilter`, `validate-openapi.ps1`. Phase 6 is predominantly a **wiring and evidence** phase, which is why it should be cheap and is instead at risk of being skipped.

## Common Pitfalls

### Pitfall 1: The container runs, the browser cannot reach the API
**What goes wrong:** `infra/compose.unified.yaml` exposes `3000` and `8080` and sets `VITE_API_BASE_URL: http://localhost:8080`, which `root.tsx` injects into the page as `__ENV__.API_BASE_URL`. On a real host, the browser resolves `localhost` to the *visitor's* machine. Public pages (server-rendered) look fine; every hydrated fetch, login, and CMS call fails.
**Why it happens:** there is no `/api` reverse proxy anywhere (verified: `vite.config.ts` has only `server.port: 3000`; `react-router.config.ts` has only `ssr: true`), so the SSR path works while the browser path does not.
**How to avoid:** ship the proxy artifact (Nginx config or host ingress) *with* the launch, set the browser-visible API base to the same origin (`/api`), and add a Playwright assertion that a public page's hydrated fetch succeeds against the staging origin.
**Warning signs:** "works locally", "SSR is fine", CORS errors only at the deployed origin, login form posts to `localhost:8080`.

### Pitfall 2: `deno audit` fails the build and cannot be silenced the obvious way
**What goes wrong:** a naive `deno audit` gate turns CI red immediately (15 advisories today) and the team reaches for `--ignore` — which does not work here.
**Why it happens:** verified by probe on Deno 2.9.7 this session: `deno audit --level=critical` exits **0** (exit code follows the filtered set), `deno audit --level=high` exits **1**, and passing all five high **GHSA** ids to `--ignore` **still exits 1**. `--ignore` is documented for CVE ids; these advisories are GHSA-only.
**How to avoid:** gate on a severity threshold plus a committed, dated baseline (e.g. fail only on `critical`, or on `high` after the five known transitive findings are resolved or explicitly accepted in a runbook). Re-run after any `deno install` so the lockfile and the audit describe the same tree.
**Warning signs:** someone "fixing" CI by deleting the audit step; a suppression list that silently matches nothing.

### Pitfall 3: Session cookie is functionally insecure in production
**What goes wrong:** the owner logs in over HTTPS and the `JSESSIONID`/session cookie is issued **without `Secure` and without an explicit `SameSite`**.
**Why it happens:** nothing in `backend/src/main/**` sets `server.servlet.session.cookie.secure`, `same-site`, or a programmatic equivalent (verified: no match for `secure-cookie`, `setSecure`, `SameSite`, `session.cookie`), while `docs/deployment/uat-prod-deployment-guide.md` advertises `APP_SESSION_SECURE_COOKIE` as if it existed.
**How to avoid:** set `server.servlet.session.cookie.secure=true`, `http-only=true`, `same-site=lax` (single-origin topology makes `Lax` safe and keeps the CSRF dance working), and add a browser test that asserts the `Set-Cookie` attributes at the staging origin. Then fix the deployment doc to name the property that actually exists.
**Warning signs:** a `Set-Cookie` header with no `Secure` in staging; admin login "works" over plain HTTP; `SameSite` missing entirely.

### Pitfall 4: `X-Forwarded-For` is attacker-controlled, so the inquiry rate limit is decorative
**What goes wrong:** an anonymous visitor sends `X-Forwarded-For: 1.2.3.4` (varying it per request) and bypasses the per-IP inquiry throttle; or floods from one IP behind a proxy and gets everyone else throttled.
**Why it happens:** `PublicInquiryController.resolveClientIp()` takes the first XFF value with no notion of a trusted proxy (verified in source).
**How to avoid:** decide the trust boundary explicitly — prefer the proxied-header support (`server.forward-headers-strategy=framework` or `native`, per the selected ingress) and stop parsing the header by hand; or accept a configured list of trusted proxy hops and refuse XFF from anywhere else. Whichever is chosen, add a test that sends a forged XFF and asserts the throttle still applies to the real peer.
**Warning signs:** rate limiting "works" in tests that never set XFF; honeypot/429 tests that only use `getRemoteAddr()`.

### Pitfall 5: The backup job is green and the restore has never run
**What goes wrong:** the phase claims recoverability from a scheduled dump, but `infra/scripts/verify-backup-restore.ps1` — the script `06-VALIDATION.md` names as the CMS-03 command — **does not exist**. Any restore attempt is therefore improvised, possibly against the live database.
**Why it happens:** backup is easy to observe; restore requires a second target.
**How to avoid:** write the script so it refuses to run unless given an explicitly disposable target name, restores into it, compares a known fixture/checksum, and prints elapsed seconds. Record the measured duration against the owner's (still unstated) RTO. Never put production data in the fixture.
**Warning signs:** a `pg_dump` cron with no counterpart `pg_restore` job; "we'll test restore after launch".

### Pitfall 6: Actuator tells the internet more than the owner knows
**What goes wrong:** `/actuator/health` returns component detail and `/actuator/metrics` is exposed publicly, revealing datasource state, library versions, and traffic shape.
**Why it happens:** `application.yml` sets `exposure.include: health,info,metrics` and `endpoint.health.show-details: always` for every profile; `application-development.yml` and `application-test.yml` only add SQL logging.
**How to avoid:** keep `health` and `info` public but scoped (`show-details: when-authorized`, or `never` with a separate authenticated detail view), and gate `metrics`/`env`/`configprops` behind the owner role or an internal-only port. ZAP baseline will flag what is still reachable.
**Warning signs:** `/actuator/metrics` returns 200 anonymously; readiness payload leaks a JDBC URL.

### Pitfall 7: The bootstrap password is visible in the process list
**What goes wrong:** `infra/entrypoint-unified.sh` line 73 invokes `wget --post-data "email=…&password=${OWNER_PASSWORD}"` — while that command runs, `ps` inside the container shows the owner password.
**Why it happens:** convenience during container init.
**How to avoid:** bootstrap through a mechanism that does not put the secret in argv (a short-lived file read by the app, an app-side one-time command, or an explicit operator-run step), and disable the bootstrap path once the owner exists. Treat `OWNER_PASSWORD` as one-time and rotate after first login.
**Warning signs:** bootstrap enabled in the production env file; the same password reused after launch.

### Pitfall 8: Sitemap, routes, and tracking drift apart
**What goes wrong:** the sitemap advertises URLs the router does not serve, or omits real content. Today `sitemap[.]xml.ts` fetches projects and discards them (`_projectsPage`) while emitting only static + article URLs, and `viewBeacon.ts` supports `"projects"` with no caller because there is no project detail route.
**Why it happens:** routes and sitemap were built in different phases against different assumptions.
**How to avoid:** decide the project-detail question once (add the route and fire the beacon, or delete the unused fetch and document the omission), then drive sitemap + smoke test from one published-route inventory.
**Warning signs:** search console reports 404s from the sitemap; project view counters stay at zero.

### Pitfall 9: Supply-chain pinning is inconsistent
**What goes wrong:** `actions/checkout` and `setup-java` are SHA-pinned, `denoland/setup-deno@v2` is not; base images use floating tags (`postgres:18-alpine`, `eclipse-temurin:21-jdk-alpine`, `denoland/deno:alpine`). A compromised tag can change what runs in CI or in production without any commit.
**Why it happens:** the repo adopted pinning incrementally.
**How to avoid:** finish the job — SHA-pin every action (including a Gitleaks/Trivy action), and digest-pin production base images (tags may stay for readability with the digest alongside). Do the upgrade to `gitleaks-action@v3` at the same time: v2 runs on Node 20, which GitHub removed from hosted runners.
**Warning signs:** a `uses:` line ending in `@v2`; an image reference with no `@sha256:`.

### Pitfall 10: A green axe run is mistaken for accessibility
**What goes wrong:** axe finds zero violations, so the phase declares WCAG conformance.
**Why it happens:** automation is genuinely partial — Deque's own study puts axe coverage at ~57% of issues, spanning 16 of 50 success criteria; in axe-core 4.14.1 the *only* rule tagged for a WCAG 2.2 A/AA criterion is `target-size` (2.5.8), and it runs only when `wcag22aa` is in `withTags` `[CITED: https://www.a11yflow.dev/blog/accessibility-testing-github-actions]`.
**How to avoid:** gate on `withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'])`, and pair it with owner-signed manual evidence (keyboard traversal, focus order, screen-reader pass on article + admin login, 400% zoom reflow). Put both in `docs/runbooks/release-readiness.md`.
**Warning signs:** a11y checkbox ticked by a single CI job; no manual evidence line in the runbook.

### Pitfall 11: dependency-check's first CI run is a 20-minute timeout
**What goes wrong:** the SCA job blows the CI budget, then gets 403s when parallel builds share one NVD key.
**Why it happens:** NVD API cold start (`nvdApiDelay` defaults to 3500 ms with a key, 8000 ms without) plus shared-key rate limits `[CITED: https://dependency-check.github.io/DependencyCheck/dependency-check-maven/configuration.html]`.
**How to avoid:** pass the key via `nvdApiKeyEnvironmentVariable` (not `nvdApiKey`, which Maven debug logging can print — see GHSA-qqhq-8r2c-c3f5), cache the data directory between runs, or use Trivy on the built JAR instead and record that decision.
**Warning signs:** SCA job duration creeping past 10 minutes; intermittent 403s only on busy days.

### Pitfall 12: Playwright under Deno is a version-sensitive detour
**What goes wrong:** the a11y/E2E suite is written against Deno running Playwright and breaks on a Deno or Playwright bump.
**Why it happens:** Playwright's Node-oriented assumptions (`node:` internals, browser downloads) interact with Deno's npm compatibility, which is good but not seamless.
**How to avoid:** run the browser suite with the real `@playwright/test` runner under Node 24 (installed: 24.22.3) as a CI-only toolchain, keeping Deno as the app runtime. If Deno-hosted execution is chosen, pin Playwright exactly and smoke it in the same PR that bumps anything.
**Warning signs:** browser download failures in CI; flaky browser launches after a Deno minor upgrade.

## Code Examples

All commands below were executed in this working tree on 2026-12-13 unless marked otherwise.

### Baseline quality evidence (works today)

```bash
# Frontend — verified: 91 files checked, exit 0
cd frontend && deno task fmt:check
# Frontend — verified: 87 files checked, exit 0
cd frontend && deno task lint
# Frontend — verified: 111 passed | 0 failed (43s)
cd frontend && deno task test
# Frontend — verified: 15 advisories (1 low, 9 moderate, 5 high, 0 critical)
cd frontend && deno audit
```

### Ratcheting SCA gate (shape)

```bash
# Block only on criticals until the five known transitive findings are resolved.
cd frontend && deno audit --level=critical          # exit 0 today

# Then tighten to high once the baseline is clean:
cd frontend && deno audit --level=high              # exit 1 today (documented baseline)
```

```xml
<!-- backend/pom.xml — verify the version against the plugin page before adding. -->
<plugin>
  <groupId>org.owasp</groupId>
  <artifactId>dependency-check-maven</artifactId>
  <version>13.0.0</version>
  <configuration>
    <nvdApiKeyEnvironmentVariable>NVD_API_KEY</nvdApiKeyEnvironmentVariable>
    <failBuildOnCVSS>7</failBuildOnCVSS>
  </configuration>
  <executions><execution><goals><goal>check</goal></goals></execution></executions>
</plugin>
```

### Accessibility gate (shape)

```ts
// Source pattern: https://github.com/microsoft/playwright/blob/main/docs/src/accessibility-testing-js.md
// and https://github.com/dequelabs/axe-core-npm (packages/playwright)
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const path of ["/", "/about", "/projects", "/articles", "/contact", "/login"]) {
  test(`no automated WCAG A/AA violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
```

### Session-cookie assertion (the test that would have caught Pitfall 3)

```ts
// Assert attributes, not just success. Exact API surface must be verified at execution.
const res = await request.post("/api/v1/auth/login", { data: { email, password } });
const setCookie = res.headers()["set-cookie"] ?? "";
expect(setCookie.toLowerCase()).toContain("secure");
expect(setCookie.toLowerCase()).toMatch(/samesite=(lax|strict)/);
```

### Restore drill (contract for the missing script)

```powershell
# infra/scripts/verify-backup-restore.ps1  (DOES NOT EXIST — to be written)
# 1) require an explicit disposable target name; refuse '%' / production names
# 2) pg_dump the source -> timestamped artifact
# 3) createdb on the disposable target; pg_restore
# 4) compare row counts / fixture checksum against expectations
# 5) print elapsed seconds for the owner's RTO comparison
# 6) drop the disposable database
```

### Launch smoke (single origin)

```bash
curl -fsS https://<staging>/api/v1/health
curl -fsS https://<staging>/api/v1/health/ready
curl -fsS https://<staging>/ | grep -qi 'og:image'          # metadata actually emitted
curl -fsS https://<staging>/sitemap.xml | grep -c '<loc>'   # includes published projects
curl -sI https://<staging>/login | grep -i 'content-security-policy'
```

## State of the Art

| Old approach | Current approach | When changed | Impact here |
|---|---|---|---|
| `npm audit` for JS dependency CVEs | `deno audit` (built into the runtime, `--fix` in 2.8) `[CITED: https://deno.com/blog/v2.6] [CITED: https://deno.com/blog/v2.8]` | Deno 2.6 / 2.8 (2025–2026) | No npm shim needed; works directly on `deno.lock`. Counting semantics differ from npm (advisories vs packages). |
| Node 20 GitHub Actions | Node 24 runtime; `gitleaks-action@v3` required | Node 20 removed from hosted runners Sept 2026 `[CITED: https://github.com/gitleaks/gitleaks-action]` | Any new action must be v3-era; don't copy old snippets. |
| "WCAG 2.1 AA" a11y tooling | `wcag22aa` tag exists for exactly one criterion (`target-size`) | axe-core 4.13+ `[CITED: https://www.a11yflow.dev/blog/accessibility-testing-github-actions]` | Claiming "WCAG 2.2 automated" overstates coverage. |
| ASVS v4 checklists | **ASVS 5.0.0** stable `[CITED: https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release]` | v5.0.0 release | Cite v5 numbering; requirement IDs differ from v4. |
| Ad-hoc `X-Forwarded-For` parsing | `server.forward-headers-strategy` (`FRAMEWORK`/`NATIVE`/`NONE`) `[CITED: https://docs.spring.io/spring-boot/3.4/api/java/org/springframework/boot/autoconfigure/web/ServerProperties.ForwardHeadersStrategy.html]` | Spring Boot 3.x | Built-in support makes hand-parsing unnecessary and hard to justify. |
| Implicit actuator defaults | Explicit exposure + `show-details` policy per profile | Spring Boot 2.6+/3.x | Default here is already too permissive for production. |

**Deprecated / outdated in this repo:**
- `docs/deployment/application-delivery.md:15` still says the frontend image is "planned in Phase 6" — it exists.
- `docs/deployment/uat-prod-deployment-guide.md` advertises `APP_SESSION_SECURE_COOKIE` and `APP_CORS_ALLOWED_ORIGINS`; only the latter is real (via `@Value` default in `SecurityConfig`).
- `@lhci/cli` 0.16.1 appears in secondary write-ups; the registry says 0.17.0.

## Assumptions Log

| # | Claim | Section | Risk if wrong |
|---|-------|---------|---------------|
| A1 | Launch will use **one public origin** with a reverse proxy routing `/api/*` to the backend, matching `docs/deployment/uat-prod-deployment-guide.md`. No such artifact exists in the repo. | Architecture Patterns | If the owner picks a two-origin host (separate frontend/API domains), `SameSite=Lax` breaks cross-site and the CSRF/credentials design must be redesigned. This is the highest-leverage assumption in the phase. |
| A2 | RPO, RTO, backup retention, acceptable downtime, budget ceiling, and region/data-location are **owner inputs still unstated**. The deployment guide's "7-day / 30-day / PagerDuty" values are illustrative placeholders, not decisions. | Recovery, Observability | Any plan that hard-codes these invents a policy the owner never approved. |
| A3 | The five high `deno audit` findings are transitive and not reachable in the SSR request path (`@faker-js/faker`, `js-yaml`, `lodash`, and their parents are not in `deno.json` imports). Exploitability is presumed low until triaged. | C18 / SCA | If a vulnerable transitive package is reachable at runtime, the severity and the release gate both change. |
| A4 | Running Playwright under Node 24 in CI (rather than under Deno) is acceptable for browser evidence. | Pitfall 12 | If the owner requires a single-runtime toolchain, the a11y/E2E plan costs more and gets flakier. |
| A5 | The frontend container honours `PORT` (Dockerfile sets `PORT=3000`, `CMD ["task","start"]` → `react-router-serve ./build/server/index.js`). Not exercised in this session. | Environment | If `PORT` is ignored, the container binds the wrong port and healthchecks fail only in deployment. |
| A6 | "Project detail route + view tracking + sitemap entries" is in scope for v1, per the ROADMAP carry-over line. | C3/C4 | If the owner declines project detail pages, three carry-overs collapse into one sitemap edit. |
| A7 | ZAP baseline against the staging origin is permitted by the selected host's terms and will not trip rate-limit/WAF blocking. | Security Domain | If the host blocks scanners, DAST moves to a self-hosted staging target. |
| A8 | Automated accessibility evidence is accepted as *partial*, with owner-signed manual checks required for the remainder. | Pitfall 10 | If "automated only" is expected, the phase will overclaim conformance. |

**None of A1–A8 may be promoted to a locked decision without the owner's confirmation.** A2 in particular must stay unresolved until the hosting checkpoint.

## Open Questions (RESOLVED — each mapped to a named gate)

| # | Question | Resolution | Named gate |
|---|---|---|---|
| Q1 | Which hosting provider, region, registry, and cost envelope? | **Not answered here by design.** Research supplies the decision criteria only: single origin + TLS, both images, managed private PostgreSQL, secrets injection, rollback, restore granularity, and current price at the owner's chosen plan. | `GATE-HOSTING-DECISION` (owner; blocks 06-03) |
| Q2 | What RPO/RTO/retention/downtime tolerance is acceptable? | **Owner input.** The restore drill produces the *measured* restore duration so the owner can compare against their RTO; the plan must not pre-fill the number. | `GATE-RECOVERY-DRILL` (evidence) → owner sign-off |
| Q3 | Who is paged, and through what channel? | **Owner input.** Plan defines the *hook* (health endpoint + alert rule) and keeps the destination value out of Git; it does not assume PagerDuty/Slack. | `GATE-OBSERVABILITY-CONFIG` |
| Q4 | Is the content and privacy review complete enough to publish? | **Owner input.** Runbook records the review; research supplies the checklist (personal data in settings, inquiry retention, no analytics, no submission endpoint). | `GATE-CONTENT-PRIVACY` |
| Q5 | Project detail pages in v1 — build or drop? | **Recommendation: build.** The contract already ships `/api/v1/public/projects/{slug}/view`, `viewBeacon` already supports `"projects"`, and the roadmap carry-over asks for it. Dropping it means deleting the unused sitemap fetch and documenting the omission. | `GATE-SEO-SCOPE` (06-01 Task 1 decision) |
| Q6 | What browser/AT matrix counts as accessibility evidence? | **Recommendation:** Chromium + Firefox + WebKit via Playwright for automated; one desktop browser + one mobile viewport + one screen reader spot-check for manual. Record exact versions and date. | `GATE-A11Y-EVIDENCE` |
| Q7 | Does the SCA gate block on `critical` or `high`? | **Recommendation:** block on `critical` now (`deno audit --level=critical` exits 0 today); ratchet to `high` after the baseline clearing/acceptance is recorded. | `GATE-SCA-RATCHET` |
| Q8 | Which cookie policy — `Lax` or `Strict`? | **Recommendation: `Lax`** with the single-origin topology; `Strict` breaks navigation-from-external-link into the admin area and provides no meaningful gain for a single owner. | `GATE-SESSION-POLICY` (06-01) |

## Environment Availability

Probed in this working tree on 2026-12-13.

| Dependency | Required by | Available | Version | Fallback |
|---|---|---|---|---|
| Deno | All frontend tasks, `deno audit` | ✓ | 2.9.7 | — |
| Java (JDK) | `./mvnw verify`, backend image | ✓ | 21.0.13.1 LTS | — |
| Maven wrapper | Backend build | ✓ | `backend/mvnw` + `mvnw.cmd` present | — |
| Node.js | Playwright/a11y runner, optional | ✓ | 24.22.3 | Run Playwright inside a container |
| Docker engine | Image build, Compose | ✓ | 29.10.1 (daemon up) | — |
| Docker Compose | `infra/compose*.yaml` | ✓ | v5.8.1 | — |
| `gh` CLI | PR/release workflow, environment approvals | ✓ | 2.106.0 | Web UI |
| PowerShell 7 | `infra/scripts/*.ps1` | ✓ | `pwsh` on PATH | `.sh` equivalents exist for validate-openapi/bootstrap; restore script needs both |
| Trivy | Image/fs scan | ✗ | — | Run via `aquasec/trivy` container or the official action in CI (preferred) |
| Gitleaks | Secret scan | ✗ | — | Run via action in CI or `ghcr.io/gitleaks/gitleaks:v8.30.1` container |
| NVD API key | dependency-check first run | ✗ (not present) | — | Use Trivy on the built JAR for v1, or provision the key as a CI secret |

**Missing with no fallback (blocks execution):** none.
**Missing with fallback (planner should choose):** Trivy, Gitleaks (run in CI/containers rather than installing locally); NVD key (Trivy alternative or obtain the key).

## Validation Architecture

### Test Framework

| Property | Value |
|---|---|
| Frontend framework | `deno test -A tests/` (Deno 2.9.7), 111 tests, ~43s `[VERIFIED: this session]` |
| Frontend static gates | `deno task fmt:check` (91 files), `deno task lint` (87 files), `deno task check` (type-check), `deno task build` |
| Backend framework | JUnit 5 + `spring-boot-starter-test` + Testcontainers PostgreSQL, run via `./mvnw -B verify` |
| Config files | `frontend/deno.json` (tasks), `backend/pom.xml`, `.redocly.yaml`, `.github/workflows/ci.yml` |
| Quick run command | `cd frontend && deno task fmt:check && deno task lint && deno task test` |
| Full suite command | `cd backend && ./mvnw -B verify` + the frontend quick command + `cd frontend && deno task build` |

### Phase Requirements → Test Map

| Req ID | Behaviour | Test type | Automated command | Exists? |
|---|---|---|---|---|
| PORT-06 | Semantic markup, keyboard, responsive | automated (new) + manual | `cd frontend && npx playwright test tests/accessibility.spec.ts` | ❌ Wave 0 |
| PORT-07 | Title/description/OG/Twitter/canonical/JSON-LD in SSR HTML | unit (new) + curl smoke | `cd frontend && deno test -A tests/seo_test.ts`; then `curl \| grep og:image` | ⚠️ `seo_test.ts` covers `buildMetaTags` only, no route-level assertion |
| PORT-07 | Sitemap includes every published route | unit | `cd frontend && deno test -A tests/sitemap_test.ts` (new) | ❌ Wave 0 |
| PORT-08 | Contract valid + client types compatible | lint + build | `pwsh -File infra/scripts/validate-openapi.ps1`; `cd frontend && deno task openapi:generate` | ✅ |
| PORT-08 | Postman collection not stale | CI diff | `deno run -A scripts/sync-postman.ts && git diff --exit-code contracts/postman/` | ✅ (CI) |
| PORT-09 | Fresh checkout starts via Compose | integration | `docker compose --env-file infra/.env -f infra/compose.yaml up --build --wait` | ⚠️ manual today; no CI job |
| CMS-01 | Login/session/CSRF/logout, cookie attributes | integration (new) + browser | `./mvnw -B verify` + `npx playwright test tests/launch-smoke.spec.ts` | ⚠️ backend test exists; cookie attributes unasserted |
| CMS-02 | CRUD/publish/unpublish/archive per type | integration | `./mvnw -B verify` | ✅ `AdminContentApiTest` |
| CMS-02 | Settings/analytics surfaces | integration (new) | `./mvnw -B verify` | ❌ Wave 0 |
| CMS-03 | Migrations apply; restore measured | integration + script | `./mvnw -B verify`; `pwsh -File infra/scripts/verify-backup-restore.ps1 -TargetName recovery_test_staging` | ❌ script missing |
| CMS-04 | Drafts/archives invisible publicly | integration | `./mvnw -B verify` | ✅ `PublicContentApiTest` |
| CMS-05 | Live contact values render; no submission endpoint | unit + review | `cd frontend && deno task test`; `pwsh -File infra/scripts/validate-openapi.ps1` | ⚠️ falls back to hard-coded values today |
| — | Inquiry honeypot/429 + XFF spoof rejection | integration (new) | `./mvnw -B verify` | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `cd frontend && deno task fmt:check && deno task lint && deno task test` (fast, ~50s) and `cd backend && ./mvnw -q -DskipTests compile` for backend-only edits.
- **Per wave merge:** backend `./mvnw -B verify` + frontend `fmt:check`/`lint`/`check`/`test`/`build` + `deno audit --level=critical`.
- **Phase gate:** full suite green + accessibility spec green + restore drill recorded + `/gsd-verify-work` UAT before the hosting checkpoint is exercised.

### Wave 0 Gaps (must be created before dependent work)

- [ ] `frontend/tests/accessibility.spec.ts` — axe + Playwright, WCAG 2.0/2.1/2.2 A+AA tags.
- [ ] `frontend/tests/launch-smoke.spec.ts` — cookie attributes, CSRF rejection, direct-slug 404, hydrated fetch against one origin.
- [ ] `frontend/tests/sitemap_test.ts` — sitemap ⊇ published route inventory.
- [ ] `backend/src/test/java/.../PublicInquiryApiTest.java` — honeypot, 429, forged `X-Forwarded-For`.
- [ ] `backend/src/test/java/.../AdminSettingsApiTest.java` and `AdminAnalyticsApiTest.java`.
- [ ] `infra/scripts/verify-backup-restore.ps1` (+ `.sh`) with disposable-target guard.
- [ ] `docs/runbooks/release-readiness.md`, `rollback.md`, `incident-response.md`.
- [ ] `infra/nginx/portfolio.conf` (or the selected host's ingress equivalent).
- [ ] CI: a11y job, SCA job (Trivy or dependency-check), Gitleaks job, SHA-pin `setup-deno`.
- [ ] De-duplicate the snake_case/kebab-case test pairs so the suite does not silently double-run.

## Security Domain

`security_enforcement` is enabled (no override found in `.planning/config.json`), so this section is required. Framework reference: **OWASP ASVS 5.0.0** `[CITED: https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release]`. Chapter numbering below is v5-era; confirm exact requirement IDs against the published document at execution.

### Applicable ASVS Categories

| ASVS category | Applies | Current control (verified) | Gap to close in Phase 6 |
|---|---|---|---|
| V2 Authentication | Yes | App-managed email/password, `BCryptPasswordEncoder(12)`, one-time owner bootstrap, no registration endpoint | Bootstrap secret currently travels in `wget --post-data` argv (Pitfall 7); no lockout/backoff evidence |
| V3 Session Management | **Yes — highest risk** | Spring Security session + `SpaCsrfTokenFilter`; `SessionCreationPolicy` set in `SecurityConfig` | `Secure`/`SameSite` unset (Pitfall 3); no browser assertion of cookie attributes |
| V4 Access Control | Yes | `AdminContentController`/`AdminSettingsController`/`AdminAnalyticsController` behind owner auth; anonymous `/public/**` only | Missing integration tests for settings/analytics surfaces |
| V5 Input Validation | Yes | Bean Validation on DTOs; inquiry honeypot; contract-typed client | `X-Forwarded-For` spoofing defeats the IP throttle (Pitfall 4) |
| V6 Cryptography | Yes (indirect) | BCrypt for passwords; no custom crypto | Do not hand-roll; keep BCrypt and TLS-only transport |
| V7 Error Handling & Logging | Yes | Structured-ish Spring logs; no log-scrubbing verification | Not verified that inquiries/session ids are not logged (Pitfall 8 in prior research) |
| V8 Data Protection | Yes | Published-only reads; private DB; `.env` git-ignored | Backup artifacts must be encrypted at rest and never contain production data in fixtures |
| V9 Communications | Yes | TLS terminated at the edge (per deployment doc) | No HSTS/CSP verification; ZAP baseline should assert headers |
| V12 Files & Resources | Yes | `MediaController` upload, 5 MB/6 MB multipart limits, `ImageUploadField` | No scan on uploaded media; confirm content-type allowlist |
| V13 API & Web Services | Yes | `/api/v1`, Redocly lint, Postman drift gate, exact-origin CORS | Actuator `metrics` exposure (Pitfall 6) |
| V14 Configuration | **Yes** | `application.yml` exposes `health,info,metrics`; `show-details: always` | Tighten per profile; digest-pin base images; finish SHA pinning |

### Known Threat Patterns for this stack (Spring Boot 3.4 + React Router SSR + Deno)

| Pattern | STRIDE | Standard mitigation | Phase 6 action |
|---|---|---|---|
| Spoofed `X-Forwarded-For` bypasses IP-based throttling | Spoofing | Trust only configured proxies; use `server.forward-headers-strategy` | Pitfall 4 + test |
| Session cookie without `Secure`/`SameSite` (MITM / cross-site send) | Information disclosure / Tampering | Set attributes explicitly; single-origin topology | Pitfall 3 + browser assertion |
| Actuator information leak (`/metrics`, health details) | Information disclosure | Scope exposure; `show-details: when-authorized` | Pitfall 6 |
| CSRF on state-changing CMS calls | Tampering | Cookie→header double-submit (already implemented) | Assert rejection in browser test |
| Stored XSS via Markdown/HTML in CMS content | Tampering / Elevation | Sanitize on render; `isSafeExternalUrl` exists for links | Hostile-HTML fixture test (already partly covered) |
| Secret in image layer, argv, or CI log | Information disclosure | No build secrets; env/secret-manager injection; `--redact` | Pitfall 7 + Gitleaks |
| Vulnerable transitive dependency shipped to prod | Tampering | `deno audit` baseline + ratchet; Trivy on images | C18 + SCA gate |
| Mutable CI action / floating base image | Supply chain | SHA pins, digest pins | C14 |
| Backup restored into the wrong database | Tampering / DoS | Disposable-target guard in the restore script | Pitfall 5 |
| Open S3-like exposure of backups | Information disclosure | Private bucket, encrypted, no public ACL | Hosting gate criteria |

## Decision Checkpoint at the End of Phase 6 Evidence

This replaces the old "Decision Checkpoint After Phase 3 Local Acceptance" section — that gate is now satisfied. The remaining checkpoint is the owner's **hosting and launch go/no-go**.

The owner is asked to decide only after these artifacts exist:

1. `docs/runbooks/release-readiness.md` with dated automated + manual evidence for PORT-06/PORT-07/CMS-05.
2. A recorded, measured restore drill against a disposable target (`verify-backup-restore.ps1` output).
3. Green CI including the new a11y, SCA (and optional Gitleaks) jobs.
4. The Phase 5 security Medium findings closed or explicitly accepted in writing: XFF trust, cookie `Secure`/`SameSite`, actuator detail exposure.
5. A single-origin proxy artifact that has been exercised locally against both images.

Then, and only then, the owner supplies: provider/region, budget ceiling, RPO/RTO/retention, downtime tolerance, alert destination and owner, domain, and content/privacy approval. **Research does not choose these.** The plan must treat their absence as a stop condition, not a default.

## Sources

### Primary (HIGH confidence — official docs / registries checked this session)

- `npm view` registry results, 2026-12-13: `axe-core` 4.14.1, `@axe-core/playwright` 4.14.1, `pa11y-ci` 5.0.0, `@lhci/cli` 0.17.0, `playwright` 1.66.0, `@playwright/test` 1.66.0.
- Local environment probes, 2026-12-13: Deno 2.9.7, Java 21.0.13.1, Node 24.22.3, Docker 29.10.1, Docker Compose v5.8.1, `gh` 2.106.0, `pwsh` present, Trivy/Gitleaks absent.
- Local quality probes, 2026-12-13: `deno task fmt:check` → 91 files, exit 0; `deno task lint` → 87 files, exit 0; `deno task test` → 111 passed, 0 failed, 43s; `deno audit` → 15 advisories (1 low / 9 moderate / 5 high / 0 critical); `deno audit --level=critical` exit 0; `--level=high` exit 1; `--ignore` with GHSA ids still exit 1.
- Repository files read this session: `backend/src/main/resources/application.yml` (lines 40–56), `frontend/deno.json`, `frontend/deno.lock`, `frontend/app/lib/seo.ts`, `frontend/app/lib/viewBeacon.ts`, `frontend/app/routes.ts`, `frontend/app/routes/article.$slug.tsx`, `frontend/app/routes/projects.tsx`, `frontend/app/routes/contact.tsx`, `frontend/app/routes/sitemap[.]xml.ts`, `frontend/app/root.tsx`, `frontend/app/api/client.ts`, `frontend/vite.config.ts`, `frontend/react-router.config.ts`, `frontend/Dockerfile`, `backend/Dockerfile`, `backend/pom.xml`, `infra/compose.yaml`, `infra/compose.unified.yaml`, `infra/entrypoint-unified.sh`, `infra/scripts/*`, `.github/workflows/ci.yml`, `docs/deployment/application-delivery.md`, `docs/deployment/uat-prod-deployment-guide.md`, `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`, `.planning/phases/05-portfolio-experience/05-VERIFICATION.md`, `05-SECURITY.md`, `06-VALIDATION.md`, `PLAN-REVIEW.md`.
- https://docs.deno.com/runtime/reference/cli/audit/ — `deno audit` flags, `--ignore` = CVE ids, `--fix` from 2.8, CI guidance (`deno ci` then audit).
- https://docs.spring.io/spring-boot/3.4/api/java/org/springframework/boot/autoconfigure/web/ServerProperties.ForwardHeadersStrategy.html — `FRAMEWORK`/`NATIVE`/`NONE`.
- https://dependency-check.github.io/DependencyCheck/dependency-check-maven/plugin-info.html and `/configuration.html` — 13.0.0, `nvdApiDelay` defaults (3500 ms with key / 8000 ms without), `nvdApiKeyEnvironmentVariable` recommendation.
- https://github.com/gitleaks/gitleaks/releases and https://github.com/gitleaks/gitleaks-action — v8.30.1 tool, action v3.0.0 (Node 24; v2 EOL).
- https://github.com/aquasecurity/trivy/releases — v0.77.0 (2026-12-01).
- https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release — ASVS 5.0.0 stable.
- https://github.com/zaproxy/action-baseline/releases — v0.15.0.

### Secondary (MEDIUM confidence)

- https://www.a11yflow.dev/blog/accessibility-testing-github-actions — axe-core 4.14.1 ships exactly one WCAG 2.2 A/AA rule (`target-size`), `wcag22aa` tag required; pa11y-ci 5.0.0 / `@lhci/cli` 0.16.1 cited there (registry says 0.17.0).
- https://accessibility.build/guides/accessibility-testing-ci-cd — Deque's 57% coverage figure and the "16 of 50 criteria" framing.
- https://github.com/dequelabs/axe-core — rule counts and the 57% figure from the project README.
- https://docs.deno.com/runtime/packages/ and https://docs.deno.com/runtime/packages/supply_chain — `deno audit`, `deno approve-scripts`, minimum dependency age (default 24 h from Deno 2.9).
- https://www.npmjs.com/package/@axe-core/playwright — package metadata and weekly downloads.
- https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md — `budgetsFile` / `autorun`.

### Tertiary (LOW confidence — flagged, not load-bearing)

- Community reports that `deno audit --fix` / `--frozen-lockfile` misbehaved on 2.9.7. Our own probe confirms only the `--ignore`/GHSA limitation; treat the rest as unverified.

## Metadata

**Confidence breakdown:**
- Standard stack: **HIGH** — every version was read from a registry or an official release page this session, and the local toolchain was probed directly.
- Architecture & carry-overs: **HIGH** — each carry-over names a file and symbol verified in the working tree at `4aaa6d2`; the git SHA pins the exact state.
- Pitfalls: **HIGH** for in-repo pitfalls (verified by source read + probe), **MEDIUM** for provider-dependent pitfalls (host behaviour unknown until Q1 is answered).
- Security domain: **MEDIUM–HIGH** — ASVS mapping is v5-correct but requirement IDs need confirmation against the published document at execution; provider-side controls are unverified by design.

**Research date:** 2026-12-13  
**Valid until:** ~2027-01-12 for in-repo facts (any commit invalidates the SHAs in the carry-over table); **re-verify at the gate** for tool versions, GitHub Actions runtimes, hosting prices, and provider PostgreSQL offerings. Treat anything past 30 days as needing a fresh `deno audit` + version check before the plan is executed.
