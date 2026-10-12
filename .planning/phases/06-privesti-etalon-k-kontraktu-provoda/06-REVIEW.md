---
phase: 06-privesti-etalon-k-kontraktu-provoda
reviewed: 2026-10-12T00:00:00Z
depth: standard
files_reviewed: 53
files_reviewed_list:
  - nest-library/package.json
  - nest-library/src/app.module.ts
  - nest-library/src/app.ts
  - nest-library/src/modules/book/application/book.constant-error-codes.ts
  - nest-library/src/modules/book/application/book.port-query.ts
  - nest-library/src/modules/book/application/create-book.command.ts
  - nest-library/src/modules/book/application/create-book.mutation.ts
  - nest-library/src/modules/book/application/get-book.criteria.ts
  - nest-library/src/modules/book/application/get-book.query.ts
  - nest-library/src/modules/book/application/list-books.constant-tuning.ts
  - nest-library/src/modules/book/application/list-books.criteria.ts
  - nest-library/src/modules/book/application/list-books.query.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/book/domain/book.entity.ts
  - nest-library/src/modules/book/infrastructure/http/book.controller.ts
  - nest-library/src/modules/book/infrastructure/http/book.dto-response.ts
  - nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts
  - nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts
  - nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts
  - nest-library/src/modules/loan/application/create-loan.command.ts
  - nest-library/src/modules/loan/application/create-loan.mutation.ts
  - nest-library/src/modules/loan/application/loan.constant-error-codes.ts
  - nest-library/src/modules/loan/domain/loan.entity.ts
  - nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/shared/infrastructure/http/app-error-exception.ts
  - nest-library/src/shared/infrastructure/http/app-error-filter.ts
  - nest-library/src/shared/infrastructure/http/http-replier.ts
  - nest-library/src/shared/infrastructure/http/problem-details.ts
  - nest-library/src/shared/infrastructure/http/validation-exception-factory.ts
  - nest-library/src/shared/infrastructure/pagination/page-token.ts
  - nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts
  - nest-library/src/shared/kernel/app-error.ts
  - nest-library/src/shared/kernel/app-result.ts
  - nest-library/src/shared/kernel/error-reasons.ts
  - nest-library/src/shared/kernel/field-reasons.ts
  - nest-library/src/shared/kernel/page.ts
  - nest-library/src/shared/kernel/pipeline.ts
  - nest-library/src/shared/kernel/schema-check.ts
  - nest-library/src/shared/kernel/sort-direction.ts
  - nest-library/test/smoke.ts
findings:
  critical: 1
  warning: 6
  info: 4
  total: 11
status: issues_found
---

# Phase 6: Code Review Report

**Reviewed:** 2026-10-12
**Depth:** standard
**Files Reviewed:** 53 (the 52 files of the scope list were read in full; the files `src/main.ts`, `src/bootstrap/*`, and the `*.view`, `*.outcome`, `*.port-mutation`, `*.mapper-persistence`, `*.constant-sort-*`, loan `mapper-*`/`dto-response` siblings were also read as context)
**Status:** issues_found

## Summary

Docs `docs/wire-contract.md` and `docs/architecture.md` were read first; nothing below contradicts a decision written there. `npm run build` is clean and `npm run smoke` gives 34/34 on the current tree.

Closure of the prior findings:

- **CR-01 of phase 5 (bodies of POST /books and POST /loans not validated): closed.** Both bodies go through a class-validator DTO and the global `ValidationPipe` (edge: type, presence, extra fields), then through `checkSchema` as the first `validate` step (meaning: length, UUID). Smoke cases 2-5 and 31-33 cover both stages and both modules. I also traced the awkward body shapes (`null`, `[]`, `[{...}]`) through `ValidationPipe`; they land in `FIELD_REQUIRED` 400, not a crash.
- **WR-02 of phase 5 (status table not closed by type): closed for the code-to-status direction.** `HTTP_STATUS_BY_CODE` and `TITLE_BY_CODE` are `Record<AppErrorCode, ...>`, and `AppErrorCode` derives from `APP_ERROR_CODES`. A missing code does not compile. The reverse direction (HTTP exception status to `AppError`) is still an open table with a silent fallback; that is CR-01 below, and it is the incomplete part of the WR-02 closure.

No security issue found in the INTERNAL path: `INTERNAL` emits `about:blank`, a fixed detail and no `errors[]`, and the exception text never reaches the body. `__proto__`-style body keys are stripped by `ValidationPipe`/class-transformer. Body and URL sizes are bounded by Node/body-parser defaults.

Claims about the body-parser path (CR-01, WR-01) come from reading `node_modules/@nestjs/core/router/routes-resolver.js`, not from executing a request, because only build and smoke were allowed.

## Critical Issues

### CR-01: Client errors outside "400 / 404" are reported as 500 INTERNAL

**File:** `nest-library/src/shared/infrastructure/http/app-error-filter.ts:15-38`
**Issue:** `toAppError` maps only `HttpStatus.BAD_REQUEST` and `HttpStatus.NOT_FOUND` from `HttpException`; every other `HttpException` falls to `INTERNAL_ERROR`. Worse, errors raised by Express body-parser are not `HttpException`s at all. `RoutesResolver.mapExternalException` (routes-resolver.js:94-105) converts only `SyntaxError`/`URIError` (and FastifyError); everything else is returned as is. A body over the 100 kb default limit (`PayloadTooLargeError`, status 413), an unsupported charset or content encoding (415/ 400-class `http-errors`) therefore reaches the global filter as a plain `Error` and is answered `500 about:blank "Internal server error"`. The client made a request error and is told the server failed; monitoring that counts 5xx gets false alarms; and the contract says status comes from the code table, but here an input-size problem has no code at all. This is exactly the "wrong status in the error path" class, and the fallback hides any future guard (401/403) the same way.
**Fix:** Resolve by status in one place instead of an open `Record<number, AppError>`: read `status`/`statusCode` from both `HttpException` and body-parser `http-errors` objects, and map the 4xx range to a closed code. Example:
```ts
function statusOf(exception: unknown): number | undefined {
  if (exception instanceof HttpException) return exception.getStatus();
  const candidate = exception as { status?: unknown; statusCode?: unknown } | null;
  const value = candidate?.status ?? candidate?.statusCode;
  return typeof value === "number" ? value : undefined;
}
// then: 413 -> VALIDATION_FAILED / PAYLOAD_TOO_LARGE reason (add to ERROR_REASONS),
// 401 -> UNAUTHORIZED, 403 -> FORBIDDEN, other 4xx -> VALIDATION_FAILED / MALFORMED_REQUEST,
// only real 5xx and unknown values -> INTERNAL.
```
Add a smoke case that posts a body larger than 100 kb and expects 400-class `application/problem+json`, not 500.

## Warnings

### WR-01: Every INTERNAL failure is swallowed without a trace

**File:** `nest-library/src/shared/infrastructure/http/app-error-filter.ts:30-48`
**Issue:** `@Catch()` replaces Nest's built-in exception handler, which is the thing that logs unhandled errors. For any non-`AppErrorException` that is not a 400/404, `toAppError` returns the constant `INTERNAL_ERROR` and the original exception (stack, message) is dropped. A throwing `step`/`map` in a pipeline, a bug in a mapper, a failing adapter: the client gets a generic 500 (correct per contract) and the operator gets nothing. The contract hides the text from the client, not from the log.
**Fix:** Log before replying, using Nest's `Logger`, only for the INTERNAL branch:
```ts
private readonly logger = new Logger(AppErrorFilter.name);
...
const appError = toAppError(exception);
if (appError.code === "INTERNAL") {
  this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : String(exception));
}
```

### WR-02: Empty or whitespace numeric query values are silently coerced to 0 (`skip=`, `pageSize=`)

**File:** `nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts:9-23`
**Issue:** `@Type(() => Number)` turns `""`, `" "` into `0` (`Number("") === 0`), and also `"0x10"` into 16 and `"1e1"` into 10. `IsDefined`, `IsInt` and `Min(0)` all pass. Consequences against `wire-contract.md` §7 ("everything except filters is required; absence is not expressed by omission or emptiness; only `pageToken` may be empty"):
- `GET /books?...&skip=&...` returns 200 as if `skip=0` was sent, although `skip` is mandatory. Only `pageToken` is allowed to be empty.
- `pageSize=` becomes 0 and is reported as `PAGE_SIZE_OUT_OF_BOUNDS` (machinery family) instead of the edge family `FIELD_REQUIRED`/`WRONG_TYPE`, so the client cannot tell which stage refused it.
Smoke case 21 checks only a missing `pageSize`; no case sends an empty or missing `skip`, `pageToken`, `sortKey` or `sortDir`, so this passed unnoticed.
**Fix:** Reject non-canonical numbers at the edge before the conversion, e.g. a `Transform` that returns the raw string unless it matches `/^\d+$/` (so `IsInt` gives `WRONG_TYPE`, and an empty value is refused):
```ts
@Transform(({ value }) => (typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value))
```
Keep the decorator order from the contract. Add smoke cases for `skip=`, a missing `skip`, a missing `pageToken`, and `pageSize=1e1`.

### WR-03: Negative `skip` reaches `slice()` through the use-case boundary (wraps from the end of the set)

**File:** `nest-library/src/modules/book/application/list-books.criteria.ts:12`, `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts:35-38`
**Issue:** The meaning stage (`ListBooksCriteriaSchema`) accepts `skip: z.number().int()` with no lower bound, and `readOffsetPage` validates `pageSize` and the token but not `skip`. The only guard against a negative value is the edge `@Min(0)`. Whenever the use case is reached by anything other than this HTTP DTO (another transport, a test, a future batch route) `offset = base + skip` can be negative, and `sorted.slice(-5, ...)` silently returns a window taken from the end of the data, with a `nextPageToken` encoding a negative `next` that `decodeOffsetToken` later rejects. The wire contract states the edge is form and the schema is meaning, and the same non-negativity rule is a meaning rule that currently lives only at the edge.
**Fix:** Put the rule in the schema and in the machinery:
```ts
page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int().min(0) })
```
and in `readOffsetPage`, refuse `!Number.isSafeInteger(page.skip) || page.skip < 0` with a `refusePage("skip", ...)`.

### WR-04: Reason sets are not enforced by type; `AppError.reason` is a plain `string`

**File:** `nest-library/src/shared/kernel/app-error.ts:15-26`; unused types at `nest-library/src/shared/kernel/error-reasons.ts:11`, `nest-library/src/modules/book/application/book.constant-error-codes.ts:10`, `nest-library/src/modules/loan/application/loan.constant-error-codes.ts:11`
**Issue:** The contract (§6) says reasons are closed `UPPER_SNAKE` sets with value equal to key. The sets exist as `as const` objects and the types `ErrorReason`, `BookErrorReason`, `LoanErrorReason`, `FieldReason` are derived, but `AppError.reason` and `AppFieldViolation.reason` are `string`. A typo such as `reason: "BOOK_NOT_FOUNDD"` compiles and goes out as `type: urn:nest-library:error/BOOK_NOT_FOUNDD`. `ErrorReason`, `BookErrorReason` and `LoanErrorReason` are exported and referenced nowhere (dead exports). Phase 6 closed the status table by type but left the reason, which is the other half of the wire identity (`type`), open.
**Fix:** Type the reason as the union of the known sets, so the kernel stays closed while modules extend through a generic or a union exported from kernel:
```ts
export interface AppFieldViolation { field: string; reason: FieldReason; message: string }
export interface AppError { ...; reason: ErrorReason | BookErrorReason | LoanErrorReason | ... }
```
or make `AppError` generic over the reason. Delete the type exports that stay unused.

### WR-05: Loan application layer imports another module's domain and port, against the written import rule

**File:** `nest-library/src/modules/loan/application/create-loan.mutation.ts:7-9`, `nest-library/src/modules/loan/loan.module.ts:4,11`
**Issue:** `architecture.md` §1 allows `modules/*/application` to import only `shared/kernel` and its own `domain`. `create-loan.mutation.ts` imports `../../book/domain/book.entity` and `../../book/application/book.port-mutation`, and `LoanModule` imports `BookModule` to receive `BOOK_PORT_MUTATION`. The loan scenario also uses the book writing port, with a full `Book` entity, just to ask "does this book exist" (`takeById`), which §2 of the same document says a port should not be shaped by: the port is declared by whoever needs it, in the shape of the conversation. This is the one place where the "same kind, same shape" and the layering rules disagree with the code, and it will break the first mechanical import check.
**Fix:** Declare in the loan module its own narrow port (for example `loan.port-book-lookup.ts`-style, `exists(bookId): Promise<boolean>`), with an infrastructure adapter in the loan module that reads the book table by name from `MemoryStore`. Then drop the `BookModule` import and the `exports: [BOOK_PORT_MUTATION]` from `BookModule`. If the cross-module dependency is deliberate, document it in `architecture.md` §1 as an exception instead of leaving a violated rule.

### WR-06: The smoke runner can hang, prints PASSED on failures, and under-tests the contract

**File:** `nest-library/test/smoke.ts:80-84, 179-183, 532-545`
**Issue:**
1. `send` calls `response.json()`. A non-JSON reply (an HTML 404, an empty 204) throws out of `main`; `app.close()` is skipped (no `finally`), the listening server keeps the event loop alive and the process never exits: `main().catch` only sets `exitCode`. A broken change hangs the run instead of failing it.
2. Line 540 prints `SMOKE PASSED ${passed}/${TOTAL_CASES}` unconditionally after the count check, so a run with failures prints "SMOKE PASSED 30/34" (exit code 1, but the label contradicts it). Anything that greps the label will be fooled.
3. The `TOTAL_CASES = 34` constant is hand-kept and the case number argument is hand-numbered; a renumbering mistake is not detected.
4. Coverage gaps against the claims of the phase: no case drives the INTERNAL path (`about:blank`, generic detail, no `errors[]`), which is the only security-relevant branch of the filter; only `pageSize` of the five required list fields is tested for absence (see WR-02); the case name "GET /books?pageSize out of bounds 400" (24) hides two requests in one result, so a failure of the `0` branch is reported with the `51` branch's label only through the detail string.
**Fix:** wrap `main` body in `try { ... } finally { await app.close(); }`; print `SMOKE FAILED` when `passed !== TOTAL_CASES`; derive the total from a counter (or drop the constant and fail on `performed === 0`); add cases for an INTERNAL path (a test-only route is not allowed, so inject a failing provider via `Test`-style override in `createApp`, or call the filter directly), for each missing required list field, and split case 24 into two.

## Info

### IN-01: Whitespace-only text passes every check

**File:** `nest-library/src/modules/book/domain/book.entity.ts:5-6`, `nest-library/src/modules/loan/domain/loan.entity.ts:6`
**Issue:** `IsNotEmpty` at the edge and `.min(1)` in the schema accept `"   "` as a title, author or member id; the reference then stores a blank-looking book. The `author` list filter is an exact match, so a blank author can never be found by anything but itself.
**Fix:** Either `.trim().min(1)` in the entity (note: `checkSchema` discards the parsed output, so the trimmed value would have to be used) or a refine that rejects blank strings with `LENGTH_OUT_OF_RANGE`.

### IN-02: `findActiveByBookId` returns any loan for the book

**File:** `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts:24-27`
**Issue:** The method name and the port promise an "active" loan, but a loan has no state (no `returnedAt`) and the adapter returns the first loan whose `bookId` matches. It is correct today only because loans can never end. The first return operation will silently make every returned book unloanable.
**Fix:** Rename to `findByBookId` until loans have a lifecycle, or add the state to `Loan` and filter on it in the adapter.

### IN-03: Malformed percent-encoding in the path is described as a malformed "body"

**File:** `nest-library/src/shared/infrastructure/http/app-error-filter.ts:16-21`
**Issue:** `mapExternalException` turns both `SyntaxError` (bad JSON body) and `URIError` (bad `%` escape in a path parameter, e.g. `GET /books/%FF`) into a 400 `HttpException`, and the filter answers both with `detail: "Request body is malformed"` and reason `MALFORMED_REQUEST`. For the URL case the text is wrong for the client.
**Fix:** Use a neutral message ("Request is malformed") or branch on `exception.message`/`cause`.

### IN-04: Page-token decoding accepts non-canonical input

**File:** `nest-library/src/shared/infrastructure/pagination/page-token.ts:13`
**Issue:** `Buffer.from(token, "base64url")` skips characters outside the alphabet instead of failing, so many different strings (with padding, extra symbols, whitespace) decode to the same offset and are accepted as "tokens issued by this service". It does not break the contract (no signature by decision), but the error text claims more than the code checks and cache keys or logs keyed by the raw token will see aliases.
**Fix:** Require canonical form after decoding: `if (Buffer.from(JSON.stringify({ v, offset }), "utf8").toString("base64url") !== token) return undefined;`.

---

_Reviewed: 2026-10-12_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
