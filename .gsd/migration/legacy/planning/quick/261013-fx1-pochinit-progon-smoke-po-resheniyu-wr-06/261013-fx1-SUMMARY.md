---
phase: 261013-fx1
plan: 01
subsystem: nest-library smoke runner
tags: [smoke, wr-06, nestjs-testing, internal-path]
status: complete
requirements: [QUICK-261013-fx1, WR-06]
key-files:
  modified:
    - nest-library/test/smoke.ts
    - nest-library/src/app.ts
    - nest-library/package.json
    - nest-library/package-lock.json
    - nest-library/README.md
    - docs/architecture.md
  created:
    - .planning/quick/261013-fx1-pochinit-progon-smoke-po-resheniyu-wr-06/probe-smoke-failures.cjs
    - .planning/quick/261013-fx1-pochinit-progon-smoke-po-resheniyu-wr-06/check-readme-cases.cjs
decisions:
  - "@nestjs/testing pinned exactly at 11.2.7 as a dev dependency; imported only by test/smoke.ts"
  - "configureApp extracted in src/app.ts so the test app gets the same pipe and filter as the real one"
commits: 3
plan_head_before: ec8802b78176513dbe17ccf66f46d39b6c8fcf20
plan_head_after: 9dd1782
actuals:
  tasks: 3
  commits: 3
---

# Quick 261013-fx1: smoke runner fixed per WR-06 decision

The smoke run now numbers cases itself, always closes its apps in `finally`, ends with `SMOKE FAILED <passed>/<TOTAL_CASES>` and exit code 1 on any failure, and covers the INTERNAL path (500, `about:blank`, generic detail, no exception text, no `errors`) on a second app with an overridden `BOOK_PORT_QUERY`. Final line: `SMOKE PASSED 36/36`.

## Commits

- 0820f8b test(quick-261013-fx1): drive the INTERNAL path through an overridden book query port
- a659e07 fix(quick-261013-fx1): runner numbers cases, guards the total, labels any failure SMOKE FAILED
- 9dd1782 docs(quick-261013-fx1): smoke runs 36 cases, list matches the runner output

## Verification

- `npm --prefix nest-library run build`: exit 0
- `npm --prefix nest-library run smoke`: last line `SMOKE PASSED 36/36`, exit 0
- `probe-smoke-failures.cjs`: PROBE OK clean, guard, failing, thrown
- `check-readme-cases.cjs`: DOCS OK
- `git diff --stat ec8802b..HEAD -- nest-library/src`: only `app.ts`; no `@nestjs/testing` import in `src`

## Deviations from Plan

None - plan executed exactly as written. The worktree had no `node_modules`, so `npm ci --prefix nest-library` was run first as the plan allowed.

## Known Stubs

None.

## Self-Check: PASSED

Three commits present on the branch, key files exist, build and smoke green.
