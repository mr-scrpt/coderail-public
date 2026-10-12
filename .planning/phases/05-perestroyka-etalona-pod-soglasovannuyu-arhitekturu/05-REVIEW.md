---
phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu
reviewed: 2026-10-12T00:00:00Z
depth: standard
files_reviewed: 52
files_reviewed_list:
  - nest-library/package.json
  - nest-library/README.md
  - nest-library/src/app.module.ts
  - nest-library/src/bootstrap/config/app-config.constant-token.ts
  - nest-library/src/bootstrap/config/app-config.module-config.ts
  - nest-library/src/bootstrap/config/env.schema-config.ts
  - nest-library/src/bootstrap/config/server.constant-tuning.ts
  - nest-library/src/main.ts
  - nest-library/src/modules/book/application/book.port-mutation.ts
  - nest-library/src/modules/book/application/book.port-query.ts
  - nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts
  - nest-library/src/modules/book/application/book.view.ts
  - nest-library/src/modules/book/application/create-book.command.ts
  - nest-library/src/modules/book/application/create-book.mutation.ts
  - nest-library/src/modules/book/application/created-book.outcome.ts
  - nest-library/src/modules/book/application/get-book.criteria.ts
  - nest-library/src/modules/book/application/get-book.query.ts
  - nest-library/src/modules/book/application/list-books.constant-tuning.ts
  - nest-library/src/modules/book/application/list-books.criteria.ts
  - nest-library/src/modules/book/application/list-books.query.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/book/infrastructure/http/book.controller.ts
  - nest-library/src/modules/book/infrastructure/http/book.dto-response.ts
  - nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts
  - nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts
  - nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book-sort.constant-sort-columns.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book-table.constant-token.ts
  - nest-library/src/modules/loan/application/created-loan.outcome.ts
  - nest-library/src/modules/loan/application/create-loan.command.ts
  - nest-library/src/modules/loan/application/create-loan.mutation.ts
  - nest-library/src/modules/loan/application/loan.port-mutation.ts
  - nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/shared/app-error.filter.ts
  - nest-library/src/shared/app-result.ts
  - nest-library/src/shared/page.ts
  - nest-library/test/smoke.ts
findings:
  critical: 1
  warning: 2
  info: 3
  total: 6
status: issues_found
---

# Phase 05: Code Review Report

**Reviewed:** 2026-10-12T00:00:00Z
**Depth:** standard
**Files Reviewed:** 52
**Status:** issues_found

## Summary

Reviewed the rebuilt `nest-library/` reference project against `docs/architecture.md` (the human-approved contract for this phase) and the review scope notes. The contract itself — plain-interface entities, single in-memory adapter per side, `outcome`/`view`/`criteria`/`record` terminology, port-owns-its-token, comment-free files, the 24-kind catalogue — is followed consistently and is **not** re-litigated here; it is a locked decision, not this phase's bug surface.

What *is* this phase's own work, and where the defects are: the four HTTP routes accept request bodies typed only as plain TypeScript interfaces, with no runtime validation anywhere in the call chain (no `class-validator`, no `ValidationPipe`, no manual guard on `create-book`/`create-loan`). That is a real, exploitable correctness gap — it lets malformed JSON bodies through to the in-memory store and can crash the list endpoint afterward. Two further issues sit in the shutdown path and the error-to-HTTP-status mapping. The `book`/`loan` same-kind files were compared pairwise (`command`, `mutation`, `outcome`, `port-mutation`, `repository-mutation`, `dto-request`, `mapper-request`, `mapper-response`) and track each other faithfully wherever the two modules' scope genuinely overlaps; the only divergences found are explained by the documented scope difference (`loan` has no read side in this phase) and are not gratuitous.

## Critical Issues

### CR-01: POST /books and POST /loans accept unvalidated bodies, which can later crash GET /books

**File:** `nest-library/src/modules/book/infrastructure/http/book.controller.ts:21-25`, `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts:1-4`, `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts:14-16`, `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts:13-17`, `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts:1-4`, `nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts:4-8`, crash site at `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts:29-37`

**Issue:** `CreateBookDtoRequest` and `CreateLoanDtoRequest` are plain TypeScript `interface`s with no decorators, and no `ValidationPipe` is registered anywhere (`src/app.ts`, `src/main.ts`, and both `*.module.ts` files were checked — none configure one). TypeScript interfaces are erased at compile time, so `@Body() dto: CreateBookDtoRequest` performs **no runtime check at all**: whatever JSON the client sends is cast through unchanged.

`bookMapperRequest.toCreateBookCommand` and `loanMapperRequest.toCreateLoanCommand` pass the fields straight through with no guard:
```ts
toCreateBookCommand(dto: CreateBookDtoRequest): CreateBookCommand {
  return { title: dto.title, author: dto.author };
},
```
A `POST /books` with body `{}` (or `{"title": 123}`, or `{"title": null}`) is accepted, gets a `201`, and is written into the in-memory table with `title`/`author` as `undefined` (or a non-string value). The very next `GET /books` call — even with no query params — runs the default sort in `memory-book.repository-query.ts`:
```ts
const sorted = [...records].sort((a, b) => direction * a[column].localeCompare(b[column]));
```
`undefined.localeCompare` (or `(123).localeCompare`, which also doesn't exist) throws a `TypeError` synchronously. This is not caught by `AppErrorFilter` (it only catches `AppErrorException`), so Nest's default exception handler turns it into an opaque `500`, and the only way to recover is to restart the process (the record can never be sorted again). The equivalent gap exists for `POST /loans` (`memberId`/`bookId` of any type/shape are accepted and persisted).

Note that the *read* side already does this correctly — `bookMapperRequest.toListBooksCriteria` validates every field and returns a `bad-request` `Result` on bad input. The two write-side mapper-request functions are the only ones in the project that skip this.

**Fix:** Validate the two write DTOs the same way `toListBooksCriteria` validates the read one — reject non-string/empty/missing `title`, `author`, `bookId`, `memberId` with `err("bad-request", ...)` before building the command, e.g.:
```ts
toCreateBookCommand(dto: CreateBookDtoRequest): Result<CreateBookCommand> {
  if (typeof dto.title !== "string" || dto.title.length === 0) {
    return err("bad-request", "title is required");
  }
  if (typeof dto.author !== "string" || dto.author.length === 0) {
    return err("bad-request", "author is required");
  }
  return ok({ title: dto.title, author: dto.author });
},
```
and `unwrap(...)` the result in the controller, mirroring the existing `list` handler. Apply the same shape to `loanMapperRequest.toCreateLoanCommand`.

## Warnings

### WR-01: SIGTERM handler has no error path if `app.close()` rejects

**File:** `nest-library/src/main.ts:10-16`
**Issue:**
```ts
process.on("SIGTERM", () => {
  const timer = setTimeout(() => process.exit(1), SERVER.shutdownTimeoutMs);
  void app.close().then(() => {
    clearTimeout(timer);
    process.exit(0);
  });
});
```
The forced-exit `timer` is designed to cover the case where `close()` *hangs*, but there is no `.catch()` on the promise chain. If `close()` instead *rejects* (e.g. a provider's `onModuleDestroy` throws), the rejection is never handled, and under Node's default `unhandledRejection` policy (terminate the process, since Node 15) the process crashes immediately and uncontrolled, bypassing the deliberate timeout/forced-exit design entirely.
**Fix:**
```ts
void app.close().then(
  () => { clearTimeout(timer); process.exit(0); },
  (error) => { console.error(error); clearTimeout(timer); process.exit(1); },
);
```

### WR-02: `STATUS_BY_KIND` has no type binding to `AppError["kind"]`, so a missed status mapping fails silently at runtime

**File:** `nest-library/src/shared/app-error.filter.ts:5-9`
**Issue:**
```ts
const STATUS_BY_KIND = {
  "not-found": HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  "bad-request": HttpStatus.BAD_REQUEST,
};
```
This object has no declared type, so it is not checked for exhaustiveness against `AppError["kind"]`. Today the two happen to match, but if a new kind is ever added to `AppError` (`kind: "not-found" | "conflict" | "bad-request"`) without a matching entry here, `STATUS_BY_KIND[exception.error.kind]` silently evaluates to `undefined`, and `response.status(undefined)` throws inside the exception filter itself — the one place in the app that is supposed to be the final, reliable error boundary.
**Fix:**
```ts
const STATUS_BY_KIND: Record<AppError["kind"], HttpStatus> = {
  "not-found": HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  "bad-request": HttpStatus.BAD_REQUEST,
};
```
(requires importing `AppError` as a type alongside `AppErrorException`).

## Info

### IN-01: `author` filter is case-sensitive exact match, `search` is case-insensitive substring — inconsistent matching semantics on the same endpoint

**File:** `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts:24-33`
**Issue:**
```ts
if (criteria.author !== undefined) {
  records = records.filter((record) => record.author === criteria.author);
}
if (criteria.search !== undefined) {
  const needle = criteria.search.toLowerCase();
  records = records.filter((record) => record.title.toLowerCase().includes(needle) || record.author.toLowerCase().includes(needle));
}
```
`?author=frank herbert` (lowercase) will not match `"Frank Herbert"`, while `?search=frank` will. A client combining both filters gets silently different matching rules for the same field (`author`) depending on which query param they used.
**Fix:** Either document the asymmetry explicitly (it may be intentional — `author` as an exact filter vs. `search` as free text) or normalize both with `.toLowerCase()` for consistency.

### IN-02: Empty-string `sort` is rejected as invalid instead of falling back to the default, unlike empty `author`/`search`

**File:** `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts:21-48`
**Issue:** `toText()` (used for `author`/`search`) treats `""` the same as "not provided" (`value.length === 0 → ok(undefined)`). `sort` has no equivalent normalization: `?sort=` produces `dto.sort === ""`, which is `!== undefined`, fails the `BOOK_SORT_KEYS.includes("")` check, and returns a `400 bad-request` rather than falling back to the default sort key the way an *absent* `sort` param would. Minor inconsistency in how blank query parameters are treated across the same endpoint.
**Fix:** Normalize `dto.sort`/`dto.direction` through the same "blank → undefined" helper as `author`/`search` before the allowlist check, if blank-but-present should behave like absent.

### IN-03: `add()` on both mutation adapters returns the input entity directly instead of round-tripping it through the persistence mapper

**File:** `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts:12-16`, `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts:12-16`
**Issue:** Both adapters build a `record` via the mapper, store it, then `return book;` / `return loan;` — the original argument, not `memoryBookMapperPersistence.toBook(record)`. For this one in-memory adapter the shapes are identical so it is currently harmless, and both modules do it the same way (no `book`/`loan` divergence). But it breaks the round-trip pattern used everywhere else in the adapter (`takeById`, `getBook`, `findActiveByBookId` all map the stored record back out), and would silently stop reflecting any adapter-generated field (e.g. a DB-assigned timestamp on a future Postgres adapter) if one is ever added — which section 8 of the architecture contract flags as a near-term possibility.
**Fix:** `return memoryBookMapperPersistence.toBook(record);` / `return memoryLoanMapperPersistence.toLoan(record);` for symmetry with the read paths.

---

_Reviewed: 2026-10-12T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
