---
task: 261014-cdk
verified: 2026-10-14T09:20:00Z
status: passed
score: 9/9 must-haves verified
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "415 smoke case uses charset=utf-16"
    reason: "body-parser accepts any utf-* charset for JSON, so utf-16 yields 400; case uses iso-8859-1 (415 verified live)"
    accepted_by: "orchestrator"
    accepted_at: "2026-10-14"
  - must_have: "wire-contract section 3 touched only in section 6 and 9"
    reason: "exactly one bullet in section 3 pointing to section 9 (owner instruction)"
    accepted_by: "orchestrator"
    accepted_at: "2026-10-14"
gaps: []
---

# Quick 261014-cdk Verification (CR-01, WR-01, IN-03)

**Status:** passed. HEAD 3ed63fa.

## Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | build exit 0, smoke 39/39 | VERIFIED | Re-ran `npm run build` (0) and `npm run smoke` (0), last line `SMOKE PASSED 39/39` |
| 2 | Body over 100 KB gives 413 problem+json, PAYLOAD_TOO_LARGE, Payload Too Large, no errors, no leak | VERIFIED | Own live probe with a 120 KB body: 413, `application/problem+json`, the `type`, `title` and `detail` match the spec, no `errors`, no body-parser text |
| 3 | charset=iso-8859-1 gives 415 | VERIFIED | Live probe: 415, UNSUPPORTED_MEDIA_TYPE, `detail` "Request body encoding is not supported". A bad Content-Encoding also gives 415 |
| 4 | Broken JSON and `/books/%FF` give 400 MALFORMED_REQUEST "Request is malformed"; `/nope` gives 404 ROUTE_NOT_FOUND | VERIFIED | Live probe (also POST `/nope?x=1`); titles "Bad Request" and "Not Found"; `instance` has no query string; no `errors` |
| 5 | App errors unchanged; no reason-to-status table | VERIFIED | `HTTP_STATUS_BY_CODE` and `TITLE_BY_CODE` untouched in the diff against e6f7234; the filter does not reference them; `AppErrorException` goes through `toProblemDetails` first |
| 6 | Storage failure gives 500 about:blank plus one Logger.error with stack; 4xx not logged | VERIFIED | Smoke stderr has exactly one `ERROR [AppErrorFilter] Error: smoke storage failure marker`; `this.logger.error(` appears only in the non-4xx branch; check-filter.cjs reports FILTER OK |
| 7 | Docs: section 6 has seven reasons; section 9 has two rows plus a paragraph; README and architecture say 39 | VERIFIED | Read the diff: all present; check-docs.cjs reports DOCS OK |
| 8 | Section 3 has exactly one new bullet right after the two-tables bullet | VERIFIED | The diff of `docs/wire-contract.md` shows a single added line in section 3, directly after the `status`/`title` bullet |
| 9 | Invariants: one `throw`, `new Map` only in `memory-store.ts`, no comments, packages unchanged | VERIFIED | One `throw`; `new Map` hits only in `memory-store.ts` (lines 7 and 14); no `//` or `/*` in the three changed src files; empty diff for `package.json` and `package-lock.json`; changed-file scope is exactly the 7 expected files |

## Key links

- Filter calls `toTransportProblemDetails` for any 4xx, using `TRANSPORT_REJECTIONS[status] ?? OTHER_REJECTION`. The table holds exactly the four reasons.
- `title` is `STATUS_CODES[rejection.status] ?? CLIENT_ERROR_TITLE`.
- `.message` is read once, inside `describeFailure`, for the log only.

## Notes

- No stubs, no debt markers in the changed files.
- Minor: the plan's `grep -c "семь причин"` expects 1, but it matches twice because "восемь причин" contains the substring. SUMMARY already records this; it is not a defect.
- Accepted deviations (not gaps): 415 case uses iso-8859-1; section 3 has one bullet.

## Human verification

None.
