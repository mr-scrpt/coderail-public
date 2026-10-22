---
id: T04
parent: S08
milestone: M001
key_files:
  - nest-library/src/app.ts
  - nest-library/test/smoke.ts
  - docs/wire-contract.md
  - nest-library/README.md
  - docs/architecture.md
key_decisions:
  - Top-level array body is refused at the edge as a transport refusal 400 MALFORMED_REQUEST without errors[], via ArrayBodyPipe in app.ts before ValidationPipe (human decision D080, 2026-10-20)
  - throw is allowed in two places: the replier (value → exception on output) and the body-shape check at the edge in app.ts; the same wording is used in wire-contract §9/§10/§11 and in the README
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: A top-level array body on any @Body is now refused at the edge (ArrayBodyPipe in app.ts, before ValidationPipe) as 400 MALFORMED_REQUEST without errors[]; three smoke cases cover POST /books, :return and :withdraw (SMOKE PASSED 125/125)

**A top-level array body on any @Body is now refused at the edge (ArrayBodyPipe in app.ts, before ValidationPipe) as 400 MALFORMED_REQUEST without errors[]; three smoke cases cover POST /books, :return and :withdraw (SMOKE PASSED 125/125)**

## What Happened

Followed the human decision D080 (override 2026-10-20). Before this change, `[]` on :withdraw or :return returned 200 and changed state, and `[{...}]` on POST /books returned VALIDATION_FAILED for field "0".

1. nest-library/src/app.ts: added a small `ArrayBodyPipe` (PipeTransform) in the same file. When `metadata.type === "body"` and the value is an array, it throws `new BadRequestException()`; otherwise it returns the value unchanged. It is registered as the first argument of `app.useGlobalPipes`, before ValidationPipe. The existing AppErrorFilter already turns this into 400 MALFORMED_REQUEST, detail "Request is malformed", with no errors[]. No new file was created.
2. Checked the parser assumption with a throwaway script against the built app (PORT=1): JSON bodies `"x"`, `1` and `null` are all refused by the body parser as 400 MALFORMED_REQUEST. `{}` and an empty body pass through to the DTO class (REQUEST_VALIDATION_FAILED on POST /books, as before). So no stop was needed and the check was not widened.
3. nest-library/test/smoke.ts: TOTAL_CASES 122 → 125. Added three cases through the existing checkProblem, each placed next to its route's cases:
   - `POST /books array body 400`, right after malformed json;
   - `POST /loans/:id:return array body 400`, on returnPath just before the successful return;
   - `POST /books/:id:withdraw array body 400`, on withdrawPath just before the successful withdraw.
   Placing the last two before the 200 case means a state change from the array body would also make the next case fail. postJson already sends arrays, since `body` is typed `unknown`.
   Proved the cases catch the bug: temporarily removed the pipe from the registration and ran smoke. It printed SMOKE FAILED 120/125: all three new cases failed (VALIDATION_FAILED field "0"; 200 RETURNED; 200 WITHDRAWN), and the following `return 200` / `withdraw 200` cases failed with ALREADY_RETURNED / ALREADY_WITHDRAWN. Then restored app.ts and rebuilt.
4. docs/wire-contract.md:
   - §5: a new bullet "Тело-массив" with the rule, the WR-04 / D080 reference, and the Nomulus and Vault references.
   - §9: an edge step added to the error-path diagram. The "ЕДИНСТВЕННОЕ место с throw" line was rewritten to name two places. The paragraph about the single throw now lists both places, with the reason (the Nest mechanism understands only exceptions). The D-11 sentence notes the second allowed place.
   - Under symmetry, also aligned the two table rows in §10 and §11 that said "единственное место с throw".
5. nest-library/README.md:
   - 122 → 125 in the PASSED/FAILED lines and in the word counts (three places).
   - The numbered smoke list was rebuilt from the live run log; a script asserts the names match the log one-to-one, 1..125.
   - The transport-refusal line now includes "тело — массив (400)".
   - The "Единственный throw" paragraph and the http-replier.ts and app.ts file-list entries now use the same two-place wording.

## Verification

npm --prefix nest-library run build exits 0. npm --prefix nest-library run smoke exits 0 and prints IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125. Negative control: with the pipe removed, smoke printed SMOKE FAILED 120/125, failing exactly the three new cases and the two cases after them. Primitive bodies were checked by a script: "x", 1 and null give 400 MALFORMED_REQUEST.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `npm --prefix nest-library run build` | 0 | pass | 875ms |
| 2 | `npm --prefix nest-library run smoke` | 0 | pass | 621ms |

## Deviations

docs/architecture.md line 12 was not in the task's file list, but its status line said `SMOKE PASSED 122/122`. It was updated to 125/125 to stay consistent with the run; this is a count-only change. Apart from §5/§9, the wire-contract §10 and §11 table rows that said "единственное место с throw" were also aligned. The plan's grep step asked for this kind of alignment, and it is recorded here.

## Known Issues

None. WR-02, WR-03 and IN-01..IN-04 were not touched, as the plan says.

## Files Created/Modified

- `nest-library/src/app.ts`
- `nest-library/test/smoke.ts`
- `docs/wire-contract.md`
- `nest-library/README.md`
- `docs/architecture.md`
<!-- gsd:state-version=271:1 -->
