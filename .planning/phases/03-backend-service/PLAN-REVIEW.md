# Phase 3 Plan Review

**Phase:** 03 — Backend service foundation  
**Plans checked:** 03-01 through 03-04, `03-RESEARCH.md`, and `03-VALIDATION.md`  
**Verdict:** PASS — no blockers remain; advisory warnings are listed below. The plan was subsequently clarified so Phase 3 accepts local evidence and hands off; Phase 6 owns the hosting decision after whole-application quality/recovery checks. Parent re-reviewed that gate consolidation after the independent PASS.

## Verification summary

- All roadmap requirements for Phase 3 are claimed by plans and addressed in task actions.
- All four plans pass `verify.plan-structure` with no structural errors. Their dependency chain is acyclic and sequential (03-01 → 03-02 → 03-03 → 03-04), and wave assignments match.
- Required user decisions remain intact: PostgreSQL, one app-managed owner account, server-side session, Spring Security standard security components, CSRF, no public registration, published-only public reads, Markdown/YAML contact, no contact submissions, and hosting selection deferred to Phase 6 after local backend acceptance plus whole-application quality/recovery evidence.
- `03-RESEARCH.md` now marks its open questions resolved. `03-VALIDATION.md` exists, covers the Phase 3 requirements, and states the local `.env` precondition before Compose commands.
- 03-03 now lists 14 modified files; its lifecycle status enum is nested in `ContentEntry`. The prior scope blocker is closed.
- CMS-03's documentation paths now run from the repository root. The prior path-resolution blocker is closed.
- CMS-03 now separately asserts both `pg_dump` and `pg_restore`; the recovery-documentation gate covers both commands.
- OpenAPI validation is planned as a 03-02 task before dependent 03-03 content API work. The task creates `.redocly.yaml` and both scripts, and pins `redocly/cli:2.82.0`.
- The Redocly image tag resolves to Linux AMD64 and ARM64. Redocly's current docs support `lint --config=<path>` and Docker execution; Docker supports read-only bind mounts. The updated validation instructions distinguish PowerShell from Bash and direct Windows users to PowerShell when Bash path conversion fails. See [Redocly CLI lint](https://redocly.com/docs/cli/commands/lint), [Redocly CLI installation](https://redocly.com/docs/cli/installation), and [Docker bind mounts](https://docs.docker.com/engine/storage/bind-mounts/).

## Advisory warnings

1. **[scope_sanity] Plans 03-01 and 03-02 exceed the recommended file budget.**
   - **Required property:** Plans stay near the recommended 5–8 modified files.
   - **Evidence:** 03-01 has 13 `files_modified` paths; 03-02 has 10. Both remain below the 15-file blocker threshold and their tasks are bounded, but they exceed the 10-file warning threshold.
   - **Example improvement:** Reduce cross-cutting files per plan where that can be done without weakening the migration/Compose and auth/validator vertical slices.

## Plan summary

| Plan | Tasks | Modified files | Wave | Result |
|---|---:|---:|---:|---|
| 03-01 | 2 | 13 | 1 | Valid; advisory file-budget warning |
| 03-02 | 2 | 10 | 2 | Valid; advisory file-budget warning |
| 03-03 | 3 | 14 | 3 | Valid; prior scope blocker closed |
| 03-04 | 3 | 8 | 4 | Valid; accepts local backend evidence and hands off hosting decision to Phase 6 |

## Structured issues

```yaml
issues:
  - plan: "03-01"
    dimension: scope_sanity
    severity: warning
    required_property: "Plans stay near the recommended 5-8 modified files"
    description: "Plan 03-01 lists 13 modified files, above the 10-file warning threshold but below the 15-file blocker threshold."
    fix_hint: "Consider narrowing its file ownership where doing so preserves the foundation tracer."
  - plan: "03-02"
    dimension: scope_sanity
    severity: warning
    required_property: "Plans stay near the recommended 5-8 modified files"
    description: "Plan 03-02 lists 10 modified files, meeting the 10-file warning threshold but below the 15-file blocker threshold."
    fix_hint: "Consider narrowing its file ownership where doing so preserves the auth and validator outputs."
```

**Recommendation:** Phase 3 planning is ready to proceed. The two remaining file-budget warnings are advisory and do not block execution.
