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

## Human decisions (2026-10-13)

The owner went through all eleven findings on 2026-10-13, after the phase pause, checking each against `docs/wire-contract.md`, `docs/architecture.md`, RFC 9457, `google.rpc.Code` / AIP-193 and Nest's own `BaseExceptionFilter`. Every finding below carries a **Decision** paragraph at the top of its **Fix** section. The decision is authoritative and supersedes the reviewer's proposal wherever the two differ.

| Finding | Decision |
|---|---|
| CR-01 | fix: two families in the filter. Application errors keep the nine codes and the code→status table; transport rejections keep the transport's own status, with closed edge reasons and an RFC 9457 body. No reason→status override table. |
| WR-01 | fix, inside CR-01: log 5xx/unknown with Nest `Logger`, as `BaseExceptionFilter` does |
| WR-02 | fix: an empty value is a missing field (`FIELD_REQUIRED`); a non-canonical numeral is `WRONG_TYPE` |
| WR-03 | **do not fix**: by wire-contract §5 non-negativity is form and is checked at the edge |
| WR-04 | fix: `AppErrors` factories in kernel; `reason` stays `string`; reasons and domains only from constant sets; dead type exports removed |
| WR-05 | fix: loan declares its own narrow read port with a memory adapter; plus a mechanical import-direction check for ALL modules per architecture.md §1 |
| WR-06 | fix: keep the expected total as a guard; auto-number cases; `SMOKE FAILED` label; `try/finally`; new cases |
| IN-01 | fix: reject blank strings in the meaning step; stored data is not trimmed — **superseded 2026-10-14**: normalization becomes its own mandatory level before the rules, see the IN-01 addendum |
| IN-02 | fix: rename to `findByBookId` — **superseded 2026-10-14** by the symmetry review: own reading port `existsByBookId`, see the IN-02 addendum |
| IN-03 | fix, inside CR-01: neutral `detail` for transport 400 |
| IN-04 | fix: canonical-form check of the page token |

Suggested order: WR-04 first (the factories), because CR-01, WR-02, WR-05 and WR-06 build on them; then CR-01 together with WR-01 and IN-03 (one file); then WR-05, WR-02, IN-01, IN-02, IN-04; WR-06 last, since it adds the smoke cases that exercise everything above.

Verification for every fix: `npm --prefix nest-library run build` and `npm --prefix nest-library run smoke` must both be green (the smoke runner boots the app itself on `PORT=0`). If `nest-library/node_modules` is missing in the working copy (fresh worktree), run `npm ci --prefix nest-library` first. Do not rely on `npx tsc --noEmit <file>` alone: it ignores the project `tsconfig.json`.

Project rules that apply to every fix: no comments in code (decisions live in the docs); the single `throw` stays in `http-replier.ts`; the single `new Map` stays in `memory-store.ts`; file names follow the kind catalog (`<subject>.<kind>.ts` inside modules, no kind suffix for shared machinery); contract documents are updated where a decision names them.

## Critical Issues

### CR-01: Client errors outside "400 / 404" are reported as 500 INTERNAL

**File:** `nest-library/src/shared/infrastructure/http/app-error-filter.ts:15-38`
**Issue:** `toAppError` maps only `HttpStatus.BAD_REQUEST` and `HttpStatus.NOT_FOUND` from `HttpException`; every other `HttpException` falls to `INTERNAL_ERROR`. Worse, errors raised by Express body-parser are not `HttpException`s at all. `RoutesResolver.mapExternalException` (routes-resolver.js:94-105) converts only `SyntaxError`/`URIError` (and FastifyError); everything else is returned as is. A body over the 100 kb default limit (`PayloadTooLargeError`, status 413), an unsupported charset or content encoding (415/ 400-class `http-errors`) therefore reaches the global filter as a plain `Error` and is answered `500 about:blank "Internal server error"`. The client made a request error and is told the server failed; monitoring that counts 5xx gets false alarms; and the contract says status comes from the code table, but here an input-size problem has no code at all. This is exactly the "wrong status in the error path" class, and the fallback hides any future guard (401/403) the same way.
**Fix:**
**Decision (human, 2026-10-13), supersedes the proposal below.** Root cause: our `@Catch()` filter replaced Nest's `BaseExceptionFilter`, which (a) answers `http-errors` objects thrown by Express body-parser with their own `statusCode` and (b) logs unknown exceptions. Restore both behaviours in `application/problem+json` form, with two families in the filter:

1. **Application errors** (`AppErrorException`): nine codes; `status` and `title` strictly from `HTTP_STATUS_BY_CODE` / `TITLE_BY_CODE`; `type` from the reason. Unchanged.
2. **Transport rejections**, exceptions raised before or outside the use case: Nest `HttpException` (route 404; the 400 that `mapExternalException` produces for a malformed body or path) and body-parser `http-errors` recognised by a numeric `statusCode`/`status` (413 body too large; 415 unsupported charset or encoding). Their status is the transport's own: the filter does **not** re-derive it from the code table and there is **no** reason→status override. Body per RFC 9457: `status` = that status; `title` = the standard reason phrase from `STATUS_CODES` of `node:http` (no hand-kept table); `type` = `urn:nest-library:error/<reason>` where the reason comes from a closed table keyed by status in the filter, values from `ERROR_REASONS`: `400 MALFORMED_REQUEST`, `404 ROUTE_NOT_FOUND`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE` (add the last two to `shared/kernel/error-reasons.ts`; do not invent reasons for statuses Express never produces); a generic `detail` (for 400: "Request is malformed", see IN-03); no `errors[]`. Any other 4xx → its own status, `type: about:blank`, title = reason phrase, generic detail. Any 5xx or non-HTTP exception → `500 INTERNAL about:blank` exactly as today, **plus** `Logger.error` of the original exception (`stack ?? message`); that closes WR-01.

Build every `AppError` through the `AppErrors` factories (see WR-04). The filter only shapes replies; the single `throw` stays in `http-replier.ts`.

Docs: in `docs/wire-contract.md` §9 the line "фильтр — таблица «код → статус», закрытая типом" is scoped to application errors; add one line for transport rejections (status is the transport's own, reason from the closed set, title from the status phrase, no `errors[]`). In §6 list the two new system-level reasons.

Smoke (counted in WR-06): a body over 100 kb → `413`, `application/problem+json`, `type` ending in `/PAYLOAD_TOO_LARGE`, no `errors`; `Content-Type: application/json; charset=utf-16` → `415`; unknown route → `404` and malformed JSON → `400`, both unchanged in shape.

*Reviewer's original proposal (superseded):* Resolve by status in one place instead of an open `Record<number, AppError>`: read `status`/`statusCode` from both `HttpException` and body-parser `http-errors` objects, and map the 4xx range to a closed code. Example:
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
**Fix:**
**Decision (human, 2026-10-13):** agreed; apply together with CR-01 (same file). Log only in the 5xx/unknown branch, with the original exception's `stack ?? message`; nothing in the response body changes. This is the second behaviour of Nest's `BaseExceptionFilter` that the custom filter dropped.

*Reviewer's original proposal:* Log before replying, using Nest's `Logger`, only for the INTERNAL branch:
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
**Fix:**
**Decision (human, 2026-10-13):** agreed, with one change to the reason. By wire-contract §7 "absence is not expressed by omission or emptiness", so an empty value (`skip=`, `pageSize=`) is a **missing field** → `FIELD_REQUIRED`, not `WRONG_TYPE`. A non-canonical numeral (`1e1`, `0x10`, ` 5`, `abc`) → `WRONG_TYPE`. Implementation: keep the `Transform` below (raw string kept unless `/^\d+$/`); write `@IsNotEmpty()` as the lowest decorator of the numeric query fields `pageSize` and `skip` (it fails for `""`, `null`, `undefined` → `isNotEmpty` → `FIELD_REQUIRED`; `pageToken` keeps `@IsDefined()` because the empty token is the first page); `@IsInt()` above it → `WRONG_TYPE`; `@Min(0)` → `VALUE_NOT_ALLOWED`. Decorators run bottom-up, so the presence check must be written last (contract §5). Update the §5 table row "наличие обязательного поля": for numbers `@IsNotEmpty()` too, empty string counts as absence. Smoke: `skip=` → 400 `FIELD_REQUIRED`; a missing `skip`, `pageToken`, `sortKey`, `sortDir` → 400 `FIELD_REQUIRED` each; `pageSize=1e1` → 400 `WRONG_TYPE`.

*Reviewer's original proposal (reason superseded):* Reject non-canonical numbers at the edge before the conversion, e.g. a `Transform` that returns the raw string unless it matches `/^\d+$/` (so `IsInt` gives `WRONG_TYPE`, and an empty value is refused):
```ts
@Transform(({ value }) => (typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value))
```
Keep the decorator order from the contract. Add smoke cases for `skip=`, a missing `skip`, a missing `pageToken`, and `pageSize=1e1`.

### WR-03: Negative `skip` reaches `slice()` through the use-case boundary (wraps from the end of the set)

**File:** `nest-library/src/modules/book/application/list-books.criteria.ts:12`, `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts:35-38`
**Issue:** The meaning stage (`ListBooksCriteriaSchema`) accepts `skip: z.number().int()` with no lower bound, and `readOffsetPage` validates `pageSize` and the token but not `skip`. The only guard against a negative value is the edge `@Min(0)`. Whenever the use case is reached by anything other than this HTTP DTO (another transport, a test, a future batch route) `offset = base + skip` can be negative, and `sorted.slice(-5, ...)` silently returns a window taken from the end of the data, with a `nextPageToken` encoding a negative `next` that `decodeOffsetToken` later rejects. The wire contract states the edge is form and the schema is meaning, and the same non-negativity rule is a meaning rule that currently lives only at the edge.
**Fix:**
**Decision (human, 2026-10-13): do not fix.** By wire-contract §5 "integer not less than zero" is one of the four edge (form) checks, implemented by `@Min(0)`, and the use case has a single entrance. Duplicating the rule in the schema and in `readOffsetPage` would blur the edge/meaning split that D-13 fixed. Do not touch `list-books.criteria.ts` or `memory-read.ts` for this finding; record it in REVIEW-FIX.md as `skipped` with the reason "human decision: non-negativity is a form rule and lives at the edge (wire-contract §5)".

*Reviewer's original proposal (rejected):* Put the rule in the schema and in the machinery:
```ts
page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int().min(0) })
```
and in `readOffsetPage`, refuse `!Number.isSafeInteger(page.skip) || page.skip < 0` with a `refusePage("skip", ...)`.

### WR-04: Reason sets are not enforced by type; `AppError.reason` is a plain `string`

**File:** `nest-library/src/shared/kernel/app-error.ts:15-26`; unused types at `nest-library/src/shared/kernel/error-reasons.ts:11`, `nest-library/src/modules/book/application/book.constant-error-codes.ts:10`, `nest-library/src/modules/loan/application/loan.constant-error-codes.ts:11`
**Issue:** The contract (§6) says reasons are closed `UPPER_SNAKE` sets with value equal to key. The sets exist as `as const` objects and the types `ErrorReason`, `BookErrorReason`, `LoanErrorReason`, `FieldReason` are derived, but `AppError.reason` and `AppFieldViolation.reason` are `string`. A typo such as `reason: "BOOK_NOT_FOUNDD"` compiles and goes out as `type: urn:nest-library:error/BOOK_NOT_FOUNDD`. `ErrorReason`, `BookErrorReason` and `LoanErrorReason` are exported and referenced nowhere (dead exports). Phase 6 closed the status table by type but left the reason, which is the other half of the wire identity (`type`), open.
**Fix:**
**Decision (human, 2026-10-13), supersedes the proposal below.** Keep `reason: string` and `domain: string`: closing them as a union in kernel would make `shared/kernel` import module files, against architecture.md §1, and the reference project keeps them as strings too. Uniformity comes from machinery instead:

1. Add `AppErrors` factories to `shared/kernel/app-error.ts`, one per code, named after the code in camelCase: `AppErrors.validationFailed(message, opts)`, `notFound`, `alreadyExists`, `failedPrecondition`, `aborted`, `forbidden`, `unauthorized`, `internal`, `unavailable`. Signature: `(message: string, opts: AppErrorOrigin & { fieldViolations?: ReadonlyArray<AppFieldViolation> }) => AppError`. The factory sets `code`; nothing else sets it.
2. Build **every** `AppError` in the codebase through them. Today there are nine hand-written literals: `shared/kernel/schema-check.ts:30`, `shared/infrastructure/http/validation-exception-factory.ts:49`, `shared/infrastructure/http/app-error-filter.ts:9,17,23`, `shared/infrastructure/persistence/memory/memory-read.ts:13`, `modules/book/application/get-book.query.ts:33`, `modules/loan/application/create-loan.mutation.ts:44,55`. After the fix `grep -rn 'code: "' nest-library/src` must match only `app-error.ts`.
3. `reason` and `domain` are passed only as constants from `ERROR_REASONS`, `FIELD_REASONS`, `APP_ERROR_DOMAIN`, `*_ERROR_REASONS`, `*_ERROR_DOMAIN`; no string literal for a reason or a domain anywhere outside the constant files. This is the rule a later spec will check.
4. Delete the unused type exports `ErrorReason`, `BookErrorReason`, `LoanErrorReason` (keep `FieldReason`, it is used).
5. Docs: wire-contract §10 row for `app-error.ts` becomes "модель ошибки и фабрики по коду"; §6 gets one line: an error is built only by a factory, reason and domain are constants from the sets.

*Reviewer's original proposal (superseded):* Type the reason as the union of the known sets, so the kernel stays closed while modules extend through a generic or a union exported from kernel:
```ts
export interface AppFieldViolation { field: string; reason: FieldReason; message: string }
export interface AppError { ...; reason: ErrorReason | BookErrorReason | LoanErrorReason | ... }
```
or make `AppError` generic over the reason. Delete the type exports that stay unused.

### WR-05: Loan application layer imports another module's domain and port, against the written import rule

**File:** `nest-library/src/modules/loan/application/create-loan.mutation.ts:7-9`, `nest-library/src/modules/loan/loan.module.ts:4,11`
**Issue:** `architecture.md` §1 allows `modules/*/application` to import only `shared/kernel` and its own `domain`. `create-loan.mutation.ts` imports `../../book/domain/book.entity` and `../../book/application/book.port-mutation`, and `LoanModule` imports `BookModule` to receive `BOOK_PORT_MUTATION`. The loan scenario also uses the book writing port, with a full `Book` entity, just to ask "does this book exist" (`takeById`), which §2 of the same document says a port should not be shaped by: the port is declared by whoever needs it, in the shape of the conversation. This is the one place where the "same kind, same shape" and the layering rules disagree with the code, and it will break the first mechanical import check.
**Fix:**
**Decision (human, 2026-10-13):** the first option only; the §1 exception is rejected, the import rule stays as written. The same architecture must hold in every module, so this finding also adds the mechanical check.

1. Loan declares its own narrow read port in `modules/loan/application/`, kind `port-query` (read-only "does this book exist"), named by the existing `<subject>.<kind>.ts` pattern (for example `loan-book.port-query.ts`), with its injection token constant inside, as the other ports do; one method `exists(bookId: string): Promise<boolean>`.
2. The adapter lives in `modules/loan/infrastructure/persistence/` (for example `memory-loan-book.repository-query.ts`), injects `MEMORY_STORE` and reads the `books` table by name. §1 forbids loan's infrastructure importing book's record file, so the table name constant and the minimal row shape `{ id: string }` live in loan's own record file (`memory-loan-book.record.ts`); the duplicated literal `"books"` is guarded by the smoke cases that create a book and then loan it.
3. `create-loan.mutation.ts` imports nothing from `modules/book`; it asks the new port. Wire the token in `loan.module.ts`; remove `BookModule` from `LoanModule.imports` and `exports: [BOOK_PORT_MUTATION]` from `BookModule`.
4. Mechanical check for ALL modules, implementing the architecture.md §1 table literally (the check scripted in the phase plans was softer than the document; the document is the rule): add `nest-library/test/check-imports.ts`, run from `npm run smoke` (or wire it as `npm run check:imports` and call it from the smoke script). Rules: any file under `src/modules/<m>/` except `*.module.ts` may import, relatively, only files inside the same module or under `src/shared/`; `domain` → only `shared/kernel` (packages: only `zod`); `application` → own `domain`, own `application`, `shared/kernel`; `infrastructure` → own `application`, own `domain`, the same adapter folder, `shared/kernel`, `shared/infrastructure`; `shared/kernel` → only `shared/kernel` (packages: only `zod`); `shared/infrastructure` → `shared/kernel` and `shared/infrastructure`. Fail with the offending file and import on the first violation; the run must be red on the current tree (WR-05) and green after this fix.

**Addendum (human, 2026-10-14), port form confirmed after reference research.** The planner of quick 261014-cz3 noted that `exists(bookId): Promise<boolean>` matches neither read-port form in architecture.md §4 (criterion → projection) nor the writing-port form (entity). The owner asked for evidence from corporations that police their architecture; the clones live in `/home/mr/Hellkitchen/selfspace/references/`. Findings: a dedicated presence check is a recognised form in generic data-access layers (Spring Data `CrudRepository.existsById` beside `findById`; Rails `.exists?`, used 60 times in GitLab's `app/services`; Google Nomulus `TransactionManager.exists(VKey)`), with explicit guidance to prefer it when only presence is needed; hand-written domain ports (Microsoft eShop `IOrderRepository.GetAsync`, Nomulus flows `loadByKeyIfPresent`, the owner's email-platform ports `findById`, Kubernetes `Store.GetByKey → (item, exists)`) use "get → item or nothing" because they need the entity anyway. Decision: the loan scenario needs only the fact, so the port keeps `exists(bookId): Promise<boolean>` (separation of responsibility: "get" when the entity is needed, "exists" when only presence is). architecture.md §4 gains one general sentence: a presence check is the third legitimate method form of a read port (boolean answer, used only where the entity is not needed). This is a rule, not an exception for loan. The owner's note on the document itself: `docs/architecture.md` is a working document, its rules may be revisited against the reference repositories whenever they bite.

*Reviewer's original proposal:* Declare in the loan module its own narrow port (for example `loan.port-book-lookup.ts`-style, `exists(bookId): Promise<boolean>`), with an infrastructure adapter in the loan module that reads the book table by name from `MemoryStore`. Then drop the `BookModule` import and the `exports: [BOOK_PORT_MUTATION]` from `BookModule`. If the cross-module dependency is deliberate, document it in `architecture.md` §1 as an exception instead of leaving a violated rule.

### WR-06: The smoke runner can hang, prints PASSED on failures, and under-tests the contract

**File:** `nest-library/test/smoke.ts:80-84, 179-183, 532-545`
**Issue:**
1. `send` calls `response.json()`. A non-JSON reply (an HTML 404, an empty 204) throws out of `main`; `app.close()` is skipped (no `finally`), the listening server keeps the event loop alive and the process never exits: `main().catch` only sets `exitCode`. A broken change hangs the run instead of failing it.
2. Line 540 prints `SMOKE PASSED ${passed}/${TOTAL_CASES}` unconditionally after the count check, so a run with failures prints "SMOKE PASSED 30/34" (exit code 1, but the label contradicts it). Anything that greps the label will be fooled.
3. The `TOTAL_CASES = 34` constant is hand-kept and the case number argument is hand-numbered; a renumbering mistake is not detected.
4. Coverage gaps against the claims of the phase: no case drives the INTERNAL path (`about:blank`, generic detail, no `errors[]`), which is the only security-relevant branch of the filter; only `pageSize` of the five required list fields is tested for absence (see WR-02); the case name "GET /books?pageSize out of bounds 400" (24) hides two requests in one result, so a failure of the `0` branch is reported with the `51` branch's label only through the detail string.
**Fix:**
**Decision (human, 2026-10-13):** agreed, with one change to point 3. Keep the expected total (`TOTAL_CASES`) as the guard against a silently dropped case; a counter alone loses that guard. Instead remove the hand-numbering: the runner assigns case numbers from a counter, and at the end fails when `performed !== TOTAL_CASES` or `passed !== performed`, printing `SMOKE FAILED {passed}/{TOTAL_CASES}` (never `PASSED` with failures). Wrap the body in `try { ... } finally { await app.close(); }`. Split case 24 into two. New cases: the INTERNAL path (no test routes in the app: override a provider so that it throws, via a Nest testing-module override inside `smoke.ts`; expect `500`, `type: about:blank`, generic `detail`, no `errors[]`); each missing required list field `skip`, `pageToken`, `sortKey`, `sortDir` and the empty `skip=` (WR-02); a body over 100 kb → `413` and `charset=utf-16` → `415` (CR-01); blank title → `LENGTH_OUT_OF_RANGE` (IN-01). Update `TOTAL_CASES` to the new count and the README's case count if it states one.

*Reviewer's original proposal (point 3 superseded):* wrap `main` body in `try { ... } finally { await app.close(); }`; print `SMOKE FAILED` when `passed !== TOTAL_CASES`; derive the total from a counter (or drop the constant and fail on `performed === 0`); add cases for an INTERNAL path (a test-only route is not allowed, so inject a failing provider via `Test`-style override in `createApp`, or call the filter directly), for each missing required list field, and split case 24 into two.

## Info

### IN-01: Whitespace-only text passes every check

**File:** `nest-library/src/modules/book/domain/book.entity.ts:5-6`, `nest-library/src/modules/loan/domain/loan.entity.ts:6`
**Issue:** `IsNotEmpty` at the edge and `.min(1)` in the schema accept `"   "` as a title, author or member id; the reference then stores a blank-looking book. The `author` list filter is an exact match, so a blank author can never be found by anything but itself.
**Fix:**
**Decision (human, 2026-10-13):** reject, do not normalise. The `validate` step checks data and never changes it, so the trimmed value is **not** used: write `z.string().trim().min(1).max(...)` in the schemas as the check only; `checkSchema` discards the parsed output, the stored value stays as sent, and the issue code `too_small` maps to `LENGTH_OUT_OF_RANGE` through the existing table. Apply uniformly to every text field that has a length rule: book `title` and `author`, loan `memberId`, and the list filters `author` and `search` in `list-books.criteria.ts` (a blank filter is the same defect). Smoke: `POST /books` with `title: "   "` → 400 `LENGTH_OUT_OF_RANGE`.

**Addendum (human, 2026-10-14), decision replaced: normalization is a separate, mandatory level.** While planning quick 261014-k5o the planner showed that `z.string().trim().min(1).max(N)` measures the length after trimming, so trailing spaces beyond `N` would be stored. The owner named the real issue: trimming is normalization, the length rule is a business rule, and the 2026-10-13 text mixed the two in one zod chain. References agree on where normalization lives — next to the rules, right before them, never on the wire: GitLab `strip_attributes!` on the model, `before_validation` (`app/models/concerns/strip_attribute.rb:29`), Rails `normalizes`; Kubernetes `PrepareForCreate` before `Validate`; the owner's email-platform value objects (`email.value-object.ts:23`); eShop does neither. Decision: (1) new file kind `*.normalizer.ts` in `domain` next to the entity — pure per-field normalizers for the entity's string fields that arrive from outside (book: `id`, `title`, `author`; loan: `bookId`, `memberId`), they never refuse; a list criteria normalizes its own `search` the same way; ids are trimmed too so that no scenario has an empty normalizer (orchestrator's default, the owner may drop it); (2) `Pipeline` gets the role `normalize` as a mandatory first step before `validate`, enforced by types: `Pipeline.start()` offers only `normalize`, its result offers only `validate`, so a scenario without normalization does not compile — this is the «не забыли» guard; all four scenarios (`create-book.mutation`, `get-book.query`, `list-books.query`, `create-loan.mutation`) get the step; (3) schemas stay checks only, `min(1).max(N)` without `.trim()`; a blank title becomes `""` after normalization and `min(1)` refuses it as `LENGTH_OUT_OF_RANGE` (reason unchanged); the stored value is the normalized one — this replaces «stored data is not trimmed»; (4) docs: `architecture.md` §4 (one paragraph on normalization, or a short own section), §6 row for `*.normalizer.ts` and the role list `normalize / validate / step / map`, `wire-contract.md` §5 gets the third place of a check («где нормализация»), README, the symmetry skill example. Smoke: `POST /books` with `title: "   "` → 400 `LENGTH_OUT_OF_RANGE`; `POST /books` with `title: " Dune "` → 201 and the reply/`GET` show `"Dune"` (proves the normalized value is stored).

*Reviewer's original proposal:* Either `.trim().min(1)` in the entity (note: `checkSchema` discards the parsed output, so the trimmed value would have to be used) or a refine that rejects blank strings with `LENGTH_OUT_OF_RANGE`.

### IN-02: `findActiveByBookId` returns any loan for the book

**File:** `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts:24-27`
**Issue:** The method name and the port promise an "active" loan, but a loan has no state (no `returnedAt`) and the adapter returns the first loan whose `bookId` matches. It is correct today only because loans can never end. The first return operation will silently make every returned book unloanable.
**Fix:**
**Decision (human, 2026-10-13):** rename only, no lifecycle. `findActiveByBookId` → `findByBookId` in `loan.port-mutation.ts`, in `memory-loan.repository-mutation.ts` and at the call site in `create-loan.mutation.ts`.

**Addendum (human, 2026-10-14), decision replaced after the symmetry review.** The review by `.claude/skills/symmetry/SKILL.md` (quick 261014-jfm) found that `create-loan.mutation.ts` answers the same question — «is there a record» — in two forms: `ensureBookExists` asks `LoanBookPortQuery.exists` (reading port, boolean) while `ensureBookFree` asks `LoanPortMutation.findActiveByBookId` (writing port, entity fetched and discarded); `docs/architecture.md` §4 keeps both forms in two paragraphs (the «named finder on the writing port» paragraph with exactly this example, and the «third form of the reading port» paragraph). The owner's rule: one question, one form, and method names copied from module to module with only the field swapped. Decision: (1) new `loan.port-query.ts` with `existsByBookId(bookId: string): Promise<boolean>` and token `LOAN_PORT_QUERY`, adapter `memory-loan.repository-query.ts` over the `loans` table, `ensureBookFree` asks it; `LoanPortMutation` keeps only `add`; `findActiveByBookId` removed from port and adapter; (2) `LoanBookPortQuery.exists` renamed to `existsById`, so every presence check reads `existsBy<Field>`; (3) §4: the «named finder on the writing port» paragraph removed, the third-form example becomes `existsById`; (4) `BookPortMutation.takeById` (no caller since 369369c) removed from port and adapter, so both writing ports hold `add` only. The rename alone would have kept the asymmetry.

*Reviewer's original proposal:* Rename to `findByBookId` until loans have a lifecycle, or add the state to `Loan` and filter on it in the adapter.

### IN-03: Malformed percent-encoding in the path is described as a malformed "body"

**File:** `nest-library/src/shared/infrastructure/http/app-error-filter.ts:16-21`
**Issue:** `mapExternalException` turns both `SyntaxError` (bad JSON body) and `URIError` (bad `%` escape in a path parameter, e.g. `GET /books/%FF`) into a 400 `HttpException`, and the filter answers both with `detail: "Request body is malformed"` and reason `MALFORMED_REQUEST`. For the URL case the text is wrong for the client.
**Fix:**
**Decision (human, 2026-10-13):** the neutral text "Request is malformed"; no branching on the exception text, it is fragile. Covered by the transport-rejection branch of CR-01; apply there.

*Reviewer's original proposal:* Use a neutral message ("Request is malformed") or branch on `exception.message`/`cause`.

### IN-04: Page-token decoding accepts non-canonical input

**File:** `nest-library/src/shared/infrastructure/pagination/page-token.ts:13`
**Issue:** `Buffer.from(token, "base64url")` skips characters outside the alphabet instead of failing, so many different strings (with padding, extra symbols, whitespace) decode to the same offset and are accepted as "tokens issued by this service". It does not break the contract (no signature by decision), but the error text claims more than the code checks and cache keys or logs keyed by the raw token will see aliases.
**Fix:**
**Decision (human, 2026-10-13):** agreed as proposed; a mismatch returns `undefined` and follows the existing `PAGE_TOKEN_INVALID` path.

*Reviewer's original proposal:* Require canonical form after decoding: `if (Buffer.from(JSON.stringify({ v, offset }), "utf8").toString("base64url") !== token) return undefined;`.

---

_Reviewed: 2026-10-12_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
