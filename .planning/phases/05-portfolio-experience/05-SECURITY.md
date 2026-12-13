---
phase: 05-portfolio-experience
status: OPEN_THREATS
date: 2026-12-13
commit: 7993803383102bc614ba138f14f951f8622b86eb
branch: codex/issue-59-phase-05-closure
auditor: gsd-security-auditor
blocking_threats: 0
---

# Phase 5 — Portfolio Experience: Security Audit

## Scope & Method
Static/code audit of Phase 5 surfaces (public content + view beacon, inquiry form, owner
admin CMS/settings/inquiries/analytics, image upload, Markdown/Mermaid rendering, theme
DOM writes, JSON-LD, API base-URL injection). Verified each declared mitigation by locating
the actual call/guard in source (`file:line`). No runtime browser checks (cookie flags over
TLS, CORS preflight, live upload/XSS UAT) were executed; those are listed as Phase 6/7
residual items. `infra/.env` is confirmed untracked (`git ls-files` shows only `.env.example`;
`.gitignore` ignores `.env`/`.env.*`).

## Phase 5 threat register (primary)
| Threat | Mitigation expected | Code evidence (file:line) | Verdict | Notes |
|---|---|---|---|---|
| T-05-01 DOM Injection | Strict allowlists before writing DOM attrs | `frontend/app/lib/theme.ts:34-102`; `frontend/app/root.tsx:104-114` | MITIGATED | `sanitize*` allowlists + `THEME_INIT_SCRIPT` dictionary lookups; `theme_test.tsx` covers T-05-01. |
| T-05-02 Inquiry Flood / Bots | `websiteUrl` honeypot + bounded salted-IP rate limit | `VisitorInquiryServiceImpl.java:41-42,59-75,184-226`; `VisitorInquiryInput.java:15`; `PublicInquiryController.java:35-41` | PARTIAL | Honeypot + 3/10-min limiter present, but client IP is taken from unvalidated `X-Forwarded-For`, so the per-IP limit is trivially bypassed when the backend is directly exposed (`infra/compose.yaml:34-35`). |
| T-05-03 Docker Host Leak | Browser gets only public API URL, scheme-validated, `</script>`-escaped | `frontend/app/root.tsx:54-67,96-101`; `frontend/app/api/client.ts:16-40` | MITIGATED | Loader reads only `PUBLIC_API_BASE_URL`/`VITE_API_BASE_URL`; `__ENV__` JSON `.replace(/</g,"\u003c")`. Internal `API_BASE_URL` used server-side only. |
| T-05-04 XSS in JSON-LD | Escape `<` in JSON-LD script | `frontend/app/lib/seo.ts:69-71` | MITIGATED | `serializeJsonLd` escapes `<`; `seo_test.ts:83-86` asserts `\u003c/script>`. |
| T-05-05 Privilege Escalation (admin) | Session + ROLE_OWNER + CSRF on settings/inquiries/analytics | `SecurityConfig.java:44-52,83`; `Admin{Settings,Inquiry,Analytics}Controller.java` mappings | MITIGATED | All admin routes under `/api/v1/admin/**` → `hasRole("OWNER")`; CSRF enabled except 3 public POSTs. (No repo test covers these admin guards — see Finding 4.) |
| T-05-06 Native Sort SQL Crash | Explicit ORDER BY + countQuery; unsorted PageRequest | `ContentEntryRepository.java:31-39`; `ContentService.java:246-248` | MITIGATED | Native JSONB query pins ORDER BY and pairs a countQuery; pagination is unsorted for that path. |

## Inherited baseline register (Phase 2) — surfaces touched by Phase 5
| Threat | Mitigation expected | Code evidence (file:line) | Verdict | Notes |
|---|---|---|---|---|
| Anonymous accesses drafts/admin writes | deny-by-default, owner role, published-only | `SecurityConfig.java:64-87`; `ContentService.java:170-335`; `ContentEntryRepository.java:41-43` | MITIGATED | `PublicContentApiTest` proves DRAFT/ARCHIVED hidden and 404 on direct lookup; view increments PUBLISHED-only. |
| Session theft / fixation | Secure+HttpOnly+SameSite, rotation, logout invalidation, TLS | `AuthController.java:91-99,153-161`; `SecurityConfig.java:54-57`; `application.yml:1-56` | PARTIAL | Fixation rotation + logout invalidation + `IF_REQUIRED` present. No `server.servlet.session.cookie.*` config → `Secure` absent (HttpOnly/SameSite=Lax are container defaults); TLS deferred. |
| CSRF against CMS writes | Spring CSRF on state-changing ops | `SecurityConfig.java:44-52`; `SpaCsrfTokenFilter.java:20-24`; `AdminContentApiTest.java:69-83` | MITIGATED | Missing token → 403 verified. |
| XSS from CMS Markdown | sanitize raw HTML + safe URL policy | `frontend/app/components/MarkdownBody.tsx` (rehype-raw→rehype-sanitize, `defaultUrlTransform`); `markdown_comprehensive_test.tsx:178-193`, `public_routes_test.tsx:25-81` | MITIGATED | Hostile `<script>/onerror/javascript:/<iframe>` fixtures asserted inert. See hardening note (F7). |
| CORS mistaken for access control | exact origins, server-side authz | `SecurityConfig.java:93-117` | MITIGATED | Exact origin list, no wildcard, `allowCredentials(true)`; authorization enforced independently. |
| SQL injection / invalid transitions | parameterized queries, DTO validation, state machine | `ContentEntryRepository.java`; `ContentService.java:47-114`; `ContentInput`/`VisitorInquiryInput` | MITIGATED | Bound params, unique-slug conflict handling, explicit publish/unpublish/archive rules. |
| Malicious / mislabeled image upload | owner+CSRF, 5 MB, decode+re-encode, UUID key, path outside web root, reject SVG | `MediaController.java:36,46-115,117-132`; `V6` migration CHECKs | MITIGATED | Magic-byte + dims (<12000px, ≤40 MP) + ImageIO re-encode + `nosniff/inline/immutable`; endpoint under `/admin` (OWNER+CSRF). |
| Credential / secret exposure | no secrets in Git/images/logs | `.gitignore`; `git ls-files` → only `.env.example`; `OwnerBootstrapCommand.java`; BCrypt cost 12 | MITIGATED | `.env.example` uses placeholders; runtime `.env` unwritten to repo; logs emit owner email only (no passwords). |
| Actuator / database exposure | minimal health, no dependency details | `SecurityConfig.java:66-67`; `application.yml:38-52`; `infra/compose.yaml:16` | PARTIAL | `show-details: always` + `metrics` exposure; anonymous `/actuator/health` leaks dependency detail. DB port bound to `127.0.0.1`. |
| Supply-chain compromise | dependency review / vuln scan / pinned Actions | — (CI out of scope) | PARTIAL | Phase 5 added `mermaid`, `rehype-raw`, `katex`; no dependency-audit evidence in this static pass. |
| Lost owner account / lockout | documented recovery, no public reset | `OwnerBootstrapCommand.java:40,53-56,84-88`; `AuthController.java:122-135` | PARTIAL | One-time bootstrap guarded (`count()==0`); recovery procedure not documented/rehearsed. |

## Findings
1. **[Medium] Inquiry rate limit bypass via spoofed `X-Forwarded-For` (T-05-02).** `PublicInquiryController.java:35-41` trusts the first `X-Forwarded-For` value; backend is published directly on the host (`infra/compose.yaml:34-35`), so a bot can rotate the header to evade the 3/10-min cap and flood `/api/v1/public/inquiries`. Remediation: resolve the client IP from the trusted proxy only (framework `ForwardedHeaderFilter`/`server.forward-headers-strategy=framework` + `server.tomcat.remoteip.internal-proxies`), or use `getRemoteAddr()` when not proxied; add a coarse global cap.
2. **[Medium] Session cookie `Secure`/`SameSite` not explicitly configured.** No `server.servlet.session.cookie.*` in `application.yml`; defaults leave `Secure=false` (HttpOnly=true, SameSite=Lax). Baseline requires `Secure` for the session cookie. Remediation: set `server.servlet.session.cookie.secure=true`, explicit `same-site`, and enforce HTTPS in production (Phase 7).
3. **[Medium] Actuator health leaks dependency details.** `application.yml:38-52` sets `show-details: always` and exposes `metrics`; `/actuator/health` is anonymous (`SecurityConfig.java:67`). Remediation: `show-details: when-authorized` (or `never`), remove `metrics` from `exposure.include`, keep liveness/readiness.
4. **[Medium — verification integrity] Claimed security integration tests are absent.** `05-VALIDATION.md`/summaries cite `InquiryAndViewCounterIntegrationTest.java`, `SiteSettingsAndPaginationIntegrationTest.java`, `content_settings_api_test.ts`, `inquiry-and-view-counter_test.ts`. None exist in the working tree or git history (7 backend tests, 17 frontend tests). Honeypot/429/view/settings/admin-guard behavior is therefore *not* covered by repo tests. Remediation: add the tests or correct the verification claims.
5. **[Low] View counter has no server-side abuse control.** `PublicContentController.java:76-88` increments on every POST; the client dedupe in `viewBeacon.ts` is bypassable. Remediation: per-IP/window cap or a signed dedupe token.
6. **[Low] Predictable IP-hash salt.** `VisitorInquiryServiceImpl.java:215-226` salts with the UTC date, making stored IPv4 hashes brute-forceable. Remediation: HMAC with a server secret and periodic purge (data minimization).
7. **[Low/Informational] Markdown sanitizer allows `style` on all elements.** The custom rehype-sanitize schema adds `style` to `*` (CSS injection / DOM-clobbering hardening surface). Owner-authored only; recommend dropping `style` or restricting to a safe subset.
8. **[Informational] Login has no throttling/lockout.** `AuthController.java:70-103` (pre-existing Phase 2 gap; baseline "add login throttling" unmet). Recommend per-IP/account rate limiting before production.
9. **[Informational] In-memory rate limiter is per-instance.** `VisitorInquiryServiceImpl.java:47` resets on restart and does not share across replicas. Acceptable for single-instance v1.
10. **[Informational] Mermaid SVG via `dangerouslySetInnerHTML`.** `MermaidDiagram.tsx` relies on `securityLevel:"strict"`; owner-authored only — keep under residual review.
11. **[Informational — non-security] Inquiry status update mismatch.** `updateAdminInquiryStatus` uses `PATCH` while `AdminInquiryController.java:30` maps `PUT /{id}/status` → 405.

## Residual / manual (Phase 6/7)
- Browser-verified cookie attributes and TLS (`Secure`, `SameSite`, HSTS) once HTTPS is in place.
- CORS preflight from the real production origin.
- Live owner upload (oversize, non-image bytes, SVG polyglot) and stored-XSS UAT through the running stack.
- Dependency vulnerability scan for newly added frontend libs (mermaid/rehype/katex).
- Rehearse owner recovery/reset before production.

## Verdict
**OPEN_THREATS** — all Phase 5 threats have code mitigations present, but T-05-02 (rate-limit bypass) plus baseline session-cookie and actuator detail exposure are incomplete. All findings are **Medium or lower**; there are **no High/Critical** issues, so under the default `block_on: high` this is **non-blocking** (`blocking_threats: 0`). Phase 5 primary tally: **5 MITIGATED / 1 PARTIAL / 0 OPEN**.
