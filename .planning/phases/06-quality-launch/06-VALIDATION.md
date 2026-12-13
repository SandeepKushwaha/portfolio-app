# Phase 6 — Quality and Launch Validation

**Status:** Replanned 2026-12-13 from refreshed `06-RESEARCH.md` (SHA `4aaa6d2`). Phase 5 shipped `VERIFIED_WITH_GAPS` — 14 PASS / 5 PARTIAL (PORT-07, PORT-12, CMS-05, CMS-06, CMS-07) / 0 FAIL (`05-VERIFICATION.md`), security Mediums carried here (`05-SECURITY.md`).
**Ordering (locked):** 06-01 carry-overs in code → 06-02 automated gates/supply chain → 06-03 recovery drill + runbooks + owner hosting checkpoint → 06-04 conditional staging/deploy (no-op if deferred).

## Carry-over ownership (C1–C20, exactly one owner each)

| ID | Item | Owner |
|---|---|---|
| C1, C2 | `buildMetaTags()`/`serializeJsonLd()` unwired; no canonical/OG/Twitter/JSON-LD | 06-01 Task 1 |
| C3 | Sitemap omits projects | 06-01 Task 1 (guard test 06-02 Task 2) |
| C4 | Project view tracking dead / no detail route (Q5=BUILD) | 06-01 Task 1 |
| C5 | Contact ignores live `location`/`socialLinks` | 06-01 Task 3 |
| C6 | `X-Forwarded-For` trusted blindly | 06-01 Task 2 |
| C7 | Session cookie Secure/SameSite unset + `APP_SESSION_SECURE_COOKIE` doc drift (Q8=Lax) | 06-01 Task 2 |
| C8 | Actuator over-exposure (`metrics`, `show-details: always`) | 06-01 Task 2 |
| C9 | Missing inquiry/settings/analytics integration tests (+ pagination/JSONB counts) | 06-01 Tasks 2–3 |
| C10 | Restore never demonstrated; `verify-backup-restore.ps1` missing | 06-03 Task 1 |
| C11 | No runbooks (`docs/runbooks/` absent) | 06-03 Task 2 (skeleton 06-02 Task 2) |
| C12 | No a11y automation | 06-02 Tasks 1–2 |
| C13 | No dependency/SBOM scan in CI | 06-02 Task 3 |
| C14 | Pinning inconsistency (`setup-deno@v2`, floating base images) | 06-02 Task 3 |
| C15 | No single-origin proxy artifact | 06-04 Task 2 |
| C16 | Unified compose browser origin `localhost:8080` | 06-04 Task 2 |
| C17 | Env-var drift (`PUBLIC_API_BASE_URL`/`PORTFOLIO_API_BASE_URL`/`API_BASE_URL`/`VITE_API_BASE_URL`) | 06-04 Task 2 |
| C18 | 15 `deno audit` advisories (Q7 block-critical + baseline) | 06-02 Task 3 |
| C19 | Duplicate snake/kebab frontend test files | 06-01 Task 3 |
| C20 | Bootstrap password in argv (`entrypoint-unified.sh:73`) | 06-04 Task 2 |

**Explicit non-gaps (do not plan work):** `frontend/Dockerfile` exists (two-stage, non-root, HEALTHCHECK) — only the "planned in Phase 6" sentence in `docs/deployment/application-delivery.md` is stale (fixed 06-01 Task 3). `infra/scripts/validate-openapi.ps1`/`.sh` exist. `seo.ts`/`viewBeacon.ts` implementations exist — wiring only.

## Requirement → evidence matrix

Commands are PowerShell-7 compatible and reuse repo-verified entry points (`frontend/deno.json` tasks, `backend/mvnw.cmd`). Manual evidence is recorded as **human evidence, never labelled a test**. "Status at Phase 5 ship" = state in `05-VERIFICATION.md` at `4aaa6d2`, before Phase 6 execution.

| Req / gate | Observable acceptance | Runnable command(s) | Failing direction | Manual / owner evidence | Status at Phase 5 ship | Owning plan |
|---|---|---|---|---|---|---|
| PORT-06 accessible/responsive | Axe zero violations (Chromium+Firefox+WebKit, wcag2a/2aa/21a/21aa/22aa) on all public routes incl. project detail | `cd frontend/e2e && npx playwright test accessibility.spec.ts` (Node 24 CI) | Non-zero exit / any violation | Q6 manual: 1 desktop browser (exact version+date) keyboard traversal, 1 mobile viewport, 1 screen-reader spot-check (SR+version+date) — `docs/runbooks/release-readiness.md` | PARTIAL (no a11y automation, no evidence file) | 06-02 T1–T2; manual 06-03 T2 |
| PORT-07 metadata/crawlable (C1–C4) | SSR HTML has canonical, og:image, twitter:card, JSON-LD; sitemap ⊇ published inventory incl. projects; project detail 200, draft 404 | `cd frontend && deno task test` (seo/sitemap tests) `&& deno task build`; smoke grep on served HTML | Build/test non-zero; sitemap missing fixture; meta absent in initial HTML | Direct-URL crawler-style inspection recorded (fixture slug only) | PARTIAL (seo.ts built, zero call sites; no project route) | 06-01 T1; guard 06-02 T2 |
| PORT-08 contract/independent dev (C13, C14, C18) | Redocly lint clean; Postman sync no diff; `deno audit --level=critical` exit 0; Trivy+SBOM+gitleaks green; all actions SHA-pinned | `pwsh -File infra/scripts/validate-openapi.ps1`; `deno run -A scripts/sync-postman.ts && git diff --exit-code contracts/postman/`; `cd frontend && deno audit --level=critical` | Any non-zero; mutable `@v` action remains (grep gate) | CI run URL + digest/SBOM refs in release-readiness (no secrets) | PASS for contract; SCA/pinning absent | 06-02 T3 (contract checks 06-01 T2) |
| PORT-09 local dev/Docker (C15–C17) | Compose unified starts; browser origin same-origin via nginx; hydrated fetch hits one origin | `docker compose --env-file infra/.env -f infra/compose.unified.yaml config --quiet`; `cd frontend/e2e && npx playwright test launch-smoke.spec.ts` | Config invalid; cross-origin browser API call observed | Local login+CMS write through nginx proof (06-04 T2) | PASS locally; browser-origin defect latent | 06-04 T2 |
| CMS-01 auth/session (C6–C8) | Login Set-Cookie Secure+HttpOnly+SameSite=Lax; CSRF rejected without token; anonymous admin denied; actuator health details hidden, metrics unreachable | `cd backend && .\mvnw.cmd verify` (OwnerAuthentication/PublicInquiry/Health tests); Playwright launch-smoke | Any test non-zero; cookie attr missing; forged XFF resets throttle | Browser cookie-attr inspection (names only, never values) | PASS auth flow; PARTIAL? — verification PASS, security Mediums open (cookie/XFF/actuator) | 06-01 T2; browser proof 06-02 T2 / 06-04 T2 |
| CMS-02 content ops (C9) | CRUD/publish/unpublish/archive per type; settings + analytics owner-only, CSRF-enforced | `cd backend && .\mvnw.cmd verify` (AdminContent + new AdminSettings/AdminAnalytics tests) | Non-zero; anonymous/wrong-CSRF request succeeds | CMS walkthrough per type (06-01, recorded in summary) | PASS content; settings/analytics untested | 06-01 T3 |
| CMS-03 persistence/recovery (C10) | Flyway clean; restore into disposable target matches checksum/counts; duration measured | `cd backend && .\mvnw.cmd verify`; `pwsh -File infra/scripts/verify-backup-restore.ps1 -TargetName recovery_test_staging` | Non-zero; checksum mismatch; guard accepts production-like target (negative test) | Dated drill record in `docs/runbooks/backup-restore.md`; owner RPO/RTO later (A2, 06-03 checkpoint) | PASS migrations; restore script missing — unproven | 06-03 T1 |
| CMS-04 published-only (C4) | Draft/archive invisible on list+direct routes; project/article view increments recorded once/session | `cd backend && .\mvnw.cmd verify`; `cd frontend && deno task test` | Draft fixture visible; view count unchanged after beacon | Direct-slug checks with fixture slugs/status only | PASS privacy; project counters structurally dead | 06-01 T1/T3 |
| CMS-05 contact content (C5) | /contact renders live `location`/`socialLinks`/`availabilityStatus`; no hard-coded city/profile fallbacks; no submission endpoint added | `cd frontend && deno task test`; `git grep Bengaluru -- frontend/app/routes/contact.tsx` (expect 0 matches) | Non-zero; hard-coded fallback match present | Change fixture via CMS, reload, observe (06-01 T3) | PARTIAL (hard-coded fallbacks) | 06-01 T3 |
| PORT-12 / CMS-06 / CMS-07 (Phase 5 partials) | Experience/settings/view-tracking behaviours behind C3–C5, C9 pass with tests | Same commands as PORT-07/CMS-05/CMS-02 rows | As above | As above | PARTIAL ×3 | 06-01 |
| Release/supply-chain gate (C13, C14) | PR jobs least-privilege, no deploy secrets; SBOM+provenance+scan per image digest | `gh run list --workflow ci.yml --limit 1` (inspect) + CI internal jobs | No green run for SHA; missing SBOM; mutable action grep hit | Runbook records SHA, both digests, SBOM refs | Absent | 06-02 T3 |
| Hosting decision gate (Q1–Q4, A2) | Packet dated w/ primary sources; ADR-0003 selected w/ provider/region/budget/RPO/RTO/retention/alert/domain OR explicit defer | `git diff --check HEAD -- docs/deployment/hosting-decision.md .planning/decisions/0003-hosting-choice.md` | Invented values present; undated claims | Owner checkpoint decision (06-03 T3, blocking) | Pending (gate now open) | 06-03 T3 |
| Staging/promote gate (C15–C17, C20) | Digest-pair staging; smoke+ZAP baseline triaged; isolated restore + paired rollback vs ADR targets; owner launch approval | `pwsh -File infra/scripts/verify-backup-restore.ps1 -TargetName recovery_test_staging`; deploy smoke via `frontend/e2e` | Non-zero; digest mismatch; unapproved promotion attempted; ADR defer → no-op | Owner public-launch approval of exact digest pair (06-04 T3) | Not started (no proxy artifact) | 06-04 T1–T3 |

## SCA baseline (Q7, C18)

At 2026-12-13 / `4aaa6d2`: `deno audit` = 15 advisories (1 low, 9 moderate, 5 high, 0 critical), all transitive; `--level=critical` exits 0, `--level=high` exits 1, `--ignore <GHSA>` verified ineffective (GHSA-only findings, flag takes CVE ids). Gate blocks on `critical` now; ratchet to `high` only after triage/acceptance recorded in `docs/runbooks/release-readiness.md` (06-02 Task 3). Assumption A3 (highs unreachable in SSR path) remains an assumption until triaged.

## Assumptions register (A1–A8 — none promoted without owner gate)

A1 single public origin (06-04 nginx; if two-origin chosen, cookie/CSRF redesign required) · A2 RPO/RTO/retention/budget/region are owner inputs, never invented · A3 transitive-advisory reachability · A4 Playwright under Node 24 CI acceptable · A5 frontend `PORT` honoured (verify in 06-04 staging) · A6→resolved Q5 BUILD · A7 ZAP permitted by host (fallback: self-hosted staging) · A8 automated a11y is partial; manual evidence required (Q6).

## Release gates

1. **06-01 gate:** backend `verify` + frontend tasks green; C1–C9/C19 closed.
2. **06-02 gate:** CI green incl. Playwright/axe (3 browsers), smoke, Lighthouse budgets, Trivy/SBOM, Gitleaks, audit-critical; zero mutable actions.
3. **06-03 gate:** measured disposable restore; runbooks; manual Q6 evidence dated; hosting checkpoint decided or deferred.
4. **06-04 gate (conditional):** ADR selected → nginx/env/entrypoint fixes → staging by digest → ZAP/restore/rollback → owner-only promotion. ADR defer/missing → verified no-op.

## Sources

`06-RESEARCH.md` (2026-12-13 refresh) · `05-VERIFICATION.md` / `05-SECURITY.md` · `frontend/deno.json` tasks · `backend/mvnw.cmd` · `infra/scripts/validate-openapi.ps1` · `.github/workflows/ci.yml` · ADR-0003 (created by 06-03).
