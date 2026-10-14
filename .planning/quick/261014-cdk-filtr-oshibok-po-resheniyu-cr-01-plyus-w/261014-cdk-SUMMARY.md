---
phase: 261014-cdk
plan: 01
status: complete
subsystem: nest-library error filter
tags: [CR-01, WR-01, IN-03, rfc9457, exception-filter]
commits: 3
plan_head_before: 2cecf904db90448c396d11e2c8119a66bb6b089c
plan_head_after: e1a59a8fcf84dbaaea2d27f92732b143a65d1897
actuals:
  tasks: 3
  commits: 3
key-files:
  modified:
    - nest-library/src/shared/kernel/error-reasons.ts
    - nest-library/src/shared/infrastructure/http/problem-details.ts
    - nest-library/src/shared/infrastructure/http/app-error-filter.ts
    - nest-library/test/smoke.ts
    - docs/wire-contract.md
    - nest-library/README.md
    - docs/architecture.md
---

# Quick 261014-cdk: filter with two families (CR-01, WR-01, IN-03)

The filter now separates app errors from transport rejections. A transport 4xx keeps its own status, with a closed reason table (400, 404, 413, 415) and the `node:http` status phrase as `title`. Any 5xx or status-less exception becomes `500 INTERNAL` plus `Logger.error`. The 400 `detail` is neutral. Smoke 39/39.

## Commits

- 8b4d794 fix: filter families, `toTransportProblemDetails`, two new reasons, smoke 413 (37 cases)
- 4409d24 test: smoke 415 and `%FF` path (39 cases)
- e1a59a8 docs: wire-contract §3, §6, §9, README, architecture

## Deviations from Plan

1. Case 415 sends `charset=iso-8859-1`, not `utf-16` from the decision text. With Express 5.2.1 / body-parser 2.3.0, `utf-16` gives 400, not 415 (plan fact 3). The intent (unsupported body encoding -> 415) is kept. Reversible: one line of the test.
2. `title` of 400 and 404 transport rejections is now the status phrase (`Bad Request`, `Not Found`) per CR-01.
3. Wire-contract §3 got exactly one bullet pointing to §9 (owner instruction after planning; the decision named only §6 and §9).
4. Minor: the plan's `grep -c "семь причин" docs/wire-contract.md` expects 1, but it returns 2. Line 144 already holds "восемь причин", which contains the substring "семь причин". The check scripts anchor on §6 and pass; no document defect.
5. Environment: the plan-head ledger file was not written (the sandbox refused the compound git command); `plan_head_before` is the known spawn base 2cecf90.

## Checks

- build: exit 0; smoke: last line `SMOKE PASSED 39/39`
- check-filter.cjs: `FILTER OK`; check-docs.cjs: `DOCS OK`
- journal: exactly one `[AppErrorFilter]` record with the stack `Error: smoke storage failure marker`; no 4xx text in the journal
- `package.json` / `package-lock.json` untouched

## Known Stubs

None.

## Self-Check: PASSED
