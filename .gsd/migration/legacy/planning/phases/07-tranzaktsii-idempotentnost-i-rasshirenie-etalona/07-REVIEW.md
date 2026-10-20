---
phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona
reviewed: 2026-10-20T06:48:43Z
depth: standard
files_reviewed: 93
files_reviewed_list:
  - .claude/skills/symmetry/examples.md
  - docs/architecture.md
  - docs/wire-contract.md
  - nest-library/package.json
  - nest-library/README.md
  - nest-library/src/modules/book/api/book.api.ts
  - nest-library/src/modules/book/application/commands/book.outcome.ts
  - nest-library/src/modules/book/application/commands/create-book.command-handler.ts
  - nest-library/src/modules/book/application/commands/create-book.context.ts
  - nest-library/src/modules/book/application/commands/withdraw-book.command-handler.ts
  - nest-library/src/modules/book/application/commands/withdraw-book.command.ts
  - nest-library/src/modules/book/application/commands/withdraw-book.context.ts
  - nest-library/src/modules/book/application/constants/book.constant-error-codes.ts
  - nest-library/src/modules/book/application/constants/book-event.constant-sort-keys.ts
  - nest-library/src/modules/book/application/ports/book-event.queries.ts
  - nest-library/src/modules/book/application/ports/book-event.repository.ts
  - nest-library/src/modules/book/application/ports/book.queries.ts
  - nest-library/src/modules/book/application/ports/book.repository.ts
  - nest-library/src/modules/book/application/queries/book-event.view.ts
  - nest-library/src/modules/book/application/queries/book.view.ts
  - nest-library/src/modules/book/application/queries/list-book-events.context.ts
  - nest-library/src/modules/book/application/queries/list-book-events.query-handler.ts
  - nest-library/src/modules/book/application/queries/list-book-events.query.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/book/domain/book.entity.ts
  - nest-library/src/modules/book/domain/book-event.entity.ts
  - nest-library/src/modules/book/infrastructure/http/book.controller.ts
  - nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts
  - nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts
  - nest-library/src/modules/book/infrastructure/http/dto/book-event.dto-response.ts
  - nest-library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts
  - nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts
  - nest-library/src/modules/book/infrastructure/persistence/constants/memory-book-event.constant-sort-columns.ts
  - nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts
  - nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts
  - nest-library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts
  - nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts
  - nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts
  - nest-library/src/modules/loan/application/commands/create-loan.context.ts
  - nest-library/src/modules/loan/application/commands/loan.outcome.ts
  - nest-library/src/modules/loan/application/commands/renew-loan.command-handler.ts
  - nest-library/src/modules/loan/application/commands/renew-loan.command.ts
  - nest-library/src/modules/loan/application/commands/renew-loan.context.ts
  - nest-library/src/modules/loan/application/commands/return-loan.command-handler.ts
  - nest-library/src/modules/loan/application/commands/return-loan.command.ts
  - nest-library/src/modules/loan/application/commands/return-loan.context.ts
  - nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts
  - nest-library/src/modules/loan/application/constants/loan.constant-tuning.ts
  - nest-library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts
  - nest-library/src/modules/loan/application/ports/loan-book.queries.ts
  - nest-library/src/modules/loan/application/ports/loan-event.queries.ts
  - nest-library/src/modules/loan/application/ports/loan-event.repository.ts
  - nest-library/src/modules/loan/application/ports/loan.queries.ts
  - nest-library/src/modules/loan/application/ports/loan.repository.ts
  - nest-library/src/modules/loan/application/queries/list-loan-events.context.ts
  - nest-library/src/modules/loan/application/queries/list-loan-events.query-handler.ts
  - nest-library/src/modules/loan/application/queries/list-loan-events.query.ts
  - nest-library/src/modules/loan/application/queries/loan-event.view.ts
  - nest-library/src/modules/loan/application/queries/loan.view.ts
  - nest-library/src/modules/loan/domain/loan.entity.ts
  - nest-library/src/modules/loan/domain/loan-event.entity.ts
  - nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts
  - nest-library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts
  - nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts
  - nest-library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts
  - nest-library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts
  - nest-library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
  - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts
  - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts
  - nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts
  - nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts
  - nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts
  - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts
  - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts
  - nest-library/src/shared/kernel/pipeline.ts
  - nest-library/src/shared/kernel/transaction.ts
  - nest-library/test/check-machinery.ts
  - nest-library/test/smoke.ts
findings:
  critical: 0
  warning: 5
  info: 5
  total: 10
status: issues_found
---

# Phase 7: Code Review Report

**Reviewed:** 2026-10-20T06:48:43Z
**Depth:** standard
**Files Reviewed:** 93
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Scope: the in-memory transaction (`MemoryTransaction`, `MemoryStore`/`MemoryTable`), the sectioned `Pipeline`, the transition commands (withdraw, return, renew), the two event journals, the routes and DTOs, the machinery and smoke tests, and the contract documents.

How the code was checked:
- Built with strict `tsc` into the scratchpad. `MACHINERY PASSED 22/22` and `SMOKE PASSED 122/122` both reproduce.
- The counts in the docs match the tree: 137 files in `src`, 27 kinds, 23 shared files, 11 routes.
- The 122 smoke case names in the README list match the run one to one.
- The 14 journal files are identical across `book` and `loan` once the subject name is replaced, as `examples.md` claims. Withdraw and return differ only in subject and state.
- The `MemoryTransaction` instance and the `MemoryStore` instance are shared by both modules (checked at runtime).
- Probes covered concurrent withdraw, loan, create and renew, and the `:withdraw`/`:return` bodies. Concurrent requests behave as documented (one 201/200, the rest get the declared refusal).

The documented limits were not re-reported, because each has a recorded reason in `docs/architecture.md`:
- withdrawing a book that is on loan (§2, D-16);
- the race between the availability check and the loan write (§2);
- dirty reads in `inspect` (§3);
- the different error codes for renew in `inspect` versus the write (§6, D-15).

No blockers. Five warnings:
- Two are latent defects in the transaction and pipeline machinery. One was reproduced: a deferred `run` lost its committed write (WR-01).
- One is a primary-key footgun in `MemoryTable`.
- One is a gap in the wire contract: a JSON array passes as an action body.
- One is the journal sort order when two events share the same millisecond.

## Warnings

### WR-01: A transaction scope stays "open" after its block ends, so a later `run` skips the queue and the snapshot, and another block's rollback can erase it

**File:** `nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts:376,382-384,390`
**Issue:** The check for a nested block is `this.scope.getStore() === true`. `AsyncLocalStorage` copies that store into every async continuation created inside `scope.run`, including timers and un-awaited promises that fire after the outer block has committed and released the queue. A `run` made from such a continuation "joins" a transaction that no longer exists. It takes no snapshot, does not wait in the queue, and runs at the same time as whatever block holds the queue now. If that block then returns `err`, its `restore(saved)` (a whole-store snapshot) erases the write the joined call already committed, after that caller has already received `ok`.

Reproduced with the compiled code. A block commits row `a` and schedules `setTimeout(() => tx.run(insert "late"))`. Another block inserts `other`, waits, and returns `err`. Final rows: `['a']`. The `late` caller got `ok`, but its row is gone.

Today no handler defers work out of `transact`, so this is latent. But `docs/architecture.md` §3 presents `MemoryTransaction` as the reference behaviour ("вложенный блок присоединяется к открытому"), and the store never marks a block as closed.
**Fix:** Keep a mutable frame in the store and close it in `finally`. Join only an open frame:
```ts
private readonly scope = new AsyncLocalStorage<{ open: boolean }>();

run<T>(work: () => AppResult<T>): AppResult<T> {
  if (this.scope.getStore()?.open === true) {
    return work();
  }
  ...
  return previous.then(() => {
    const frame = { open: true };
    return this.scope.run(frame, () => this.attempt(work, release, frame));
  });
}

// in attempt(): finally { if (!settled) restore(...); frame.open = false; release(); }
```
Add a machinery case: a `run` deferred out of a committed block must queue, not join.

### WR-02: A rejected `after` effect turns a committed write into a 500 and skips the remaining effects

**File:** `nest-library/src/shared/kernel/pipeline.ts:83-92,175-186`
**Issue:** `docs/architecture.md:320,323` states that `effect` "по типу отказать не может". The type is `(ctx) => Promise<void>`, and a `Promise<void>` can reject. `PipelineTransacted.after` awaits each effect in sequence with no handling. The first rejection rejects `run()`, the global filter answers `500 INTERNAL`, and the later effects never run. The `transact` block before it is already committed. So the client sees a failure for a write that happened, and a retry with the same `id` gets 409 `ALREADY_EXISTS`. The type does not hold the guarantee the document claims. There are no effects today, but the section is in the kernel on purpose (решение 7 плана 07-01).
**Fix:** Pick one form and record it in `docs/architecture.md` §6. The human decides:
- (a) Make the guarantee real in the kernel. Run all effects and never let a rejection replace the committed result, for example `await Promise.allSettled(effects.map((effect) => effect(ctx)))`, with failures handed to a reporter the technology injects. This adds a settle point to the kernel, so it needs an explicit exception to the one-`catch` rule.
- (b) Keep the code and change the document. State that a rejecting effect yields 500 after commit, and that anything unreliable must go through the outbox. Change "по типу отказать не может" to "по договору".

### WR-03: `MemoryTable` does not enforce primary-key uniqueness itself; `insert` silently overwrites when no `_pkey` constraint is passed

**File:** `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts:290-297,340-348`
**Issue:** `insert` checks only the constraints given to this table handle, then calls `this.rows.set(record.id, record)`. Uniqueness of `id` therefore depends on every caller declaring `<table>_pkey` and passing it. Constraints also belong to each handle, not to the table. `MemoryStore.table(name, constraints)` reuses the row `Map` but takes whatever constraints the caller passes, so a handle opened with `{}` or with a different set skips the declared keys. In both cases an existing row is replaced with no error. That is data loss in the technology that `docs/architecture.md` §3 says "исполняет объявления" in the same way Postgres enforces a primary key. Postgres enforces a primary key no matter what the caller declares.
**Fix:** Do either or both:
- Refuse an existing `id` in the technology even when no constraint matched:
  ```ts
  if (this.rows.has(record.id)) {
    return err(AppErrors.internal(`row ${record.id} of ${this.name} already exists`, { reason: ERROR_REASONS.INTERNAL_ERROR, domain: APP_ERROR_DOMAIN }));
  }
  ```
  Declared constraints keep precedence, so `books_pkey` still answers 409 because it is checked first.
- Register constraints once per table name in `MemoryStore`, and refuse a second `table(name, …)` call that passes a different object.

### WR-04: The `:withdraw` and `:return` actions accept a JSON array as the body

**File:** `nest-library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts:9`, `nest-library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts:9`, `nest-library/src/modules/book/infrastructure/http/book.controller.ts:38`, `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts:41`, `nest-library/src/app.ts:10-11`
**Issue:** `docs/wire-contract.md:132` says the action body is checked by the empty class: `{}` and an empty body pass, and an extra field gets `VALUE_NOT_ALLOWED`. Probed against the running app:
- `POST /books/{id}:withdraw` with body `[]` returns `200` and withdraws the book;
- `[{"extra":1}]` returns 400 with `errors[{ field: "0", code: "VALUE_NOT_ALLOWED" }]`, which names a field called `"0"`;
- the same holds for `POST /books` and `:renew`, which report field `"0"`.

A top-level array is the wrong body type, not "an empty object". The edge should refuse it as a type error before the class runs.
**Fix:** At the edge, refuse a non-object JSON body once for every `@Body()`, for example in the global `ValidationPipe` setup or a small body guard next to `validation-exception-factory.ts`:
```ts
if (metadata.type === "body" && value !== undefined && (Array.isArray(value) || typeof value !== "object" || value === null)) {
  // MALFORMED_REQUEST (or WRONG_TYPE on the body) per wire-contract §5
}
```
Add a smoke case `POST /books/{id}:withdraw []` → 400.

### WR-05: Journal order is not reversed for events in the same millisecond; `sortDir=desc` returns them oldest first

**File:** `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts:28`, `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts:28`
**Issue:** The sort is `direction * a[column].localeCompare(b[column])` with no tie-breaker. `occurredAt` has millisecond resolution. Some events can share one, such as a book created and withdrawn in the same millisecond by a scripted client. For those, the comparator returns 0, and the stable sort keeps insertion order in both directions. So `sortDir=desc` shows `CREATED` before `WITHDRAWN`. A journal's main promise is chronology, and the README route table promises events "по `occurredAt`". The same missing tie-breaker will make offset paging nondeterministic on the future Postgres adapter: `ORDER BY occurred_at` alone is not a total order.
**Fix:** Add a total-order tie-breaker that follows the requested direction. Use a monotonic insertion sequence for the journal (a `seq` field in the record, or the insertion index in memory). A random UUID would not preserve chronology. In memory:
```ts
const sorted = records
  .map((record, index) => ({ record, index }))
  .sort((a, b) => direction * (a.record[column].localeCompare(b.record[column]) || a.index - b.index))
  .map(({ record }) => record);
```
Record the rule in `docs/architecture.md` §4, and the matching `ORDER BY occurred_at, seq` for Postgres.

## Info

### IN-01: The samples in `docs/architecture.md` do not match the code

**File:** `docs/architecture.md:312`, `docs/architecture.md:152-158`
**Issue:**
- The pipeline sample calls `.write((ctx) => this.addEvent(ctx))`. The code uses `addLoanEvent` / `addBookEvent` in every handler.
- The "Объявления выдач (D-10)" sample shows `MEMORY_LOAN_GUARDS` with `active` only. It leaves out `activeWithDueAt(currentDueAt)` and the `satisfies MemoryConstraints<…>` / `satisfies MemoryGuard<…>` clauses that `memory-loan.record.ts:34,44` uses.

Under the symmetry rule, the document is the pattern people copy.
**Fix:** In the sample, rename to `addLoanEvent`, add `activeWithDueAt`, and add the `satisfies` clauses.

### IN-02: `currentDueAt` is the only command string field not passed through `normalize`

**File:** `nest-library/src/modules/loan/application/commands/renew-loan.command-handler.ts:49-51`, `nest-library/src/modules/loan/domain/loan.normalizer.ts`
**Issue:** Every other free-text field of every command (`id`, `bookId`, `memberId`, `title`, `author`) is trimmed by the normalizer table before `validate`, as `docs/wire-contract.md:106` describes. `currentDueAt` is not, so `" 2026-11-02T10:00:00.000Z"` returns `INVALID_FORMAT` instead of being trimmed and compared. Either outcome can be defended. The difference is not written down.
**Fix:** Either add `dueAt: normalizeText` to `loanNormalizer` and apply it to `currentDueAt`, or record in `docs/architecture.md` §6 (Продление) why the echo is compared exactly as sent.

### IN-03: The race paths are not covered end-to-end, and the queue test does not check data

**File:** `nest-library/test/check-machinery.ts:219-237`, `nest-library/test/smoke.ts`
**Issue:**
- `409 LOAN_CHANGED_CONCURRENTLY` (`ABORTED`) is tested only at the adapter level (`check-machinery.ts:378-385`). The README route table advertises it for `POST /loans/{id}:renew`, but no HTTP case reaches it.
- "transaction runs blocks one by one" checks only the order of log lines. No case asserts that a rolled-back block leaves the earlier committed block's rows alone. That property depends on the snapshot being taken after the wait in the queue (`memory-transaction.ts:390,394`). Moving the snapshot into `run` would not fail any test.
**Fix:** Add a machinery case: block A commits a row; block B is queued behind A, inserts, and returns `err`. Assert that A's row survives. For the HTTP path, consider a smoke case that drives `renew` through a handler with a slowed read port, or note in the README that `ABORTED` is covered at the adapter level only.

### IN-04: Which error a client gets on a combined violation depends silently on key order in the declared constraints

**File:** `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts:17-34`, `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts:321-333`
**Issue:** `violation()` returns the first matching constraint in `Object.values` order. A repeated `POST /loans` that reaches the write with the same `id` while the book is still loaned to that same loan breaks both `loans_pkey` and `loans_one_active_per_book`. It answers 409 `LOAN_ALREADY_EXISTS` only because `loans_pkey` is declared first. Swapping the two keys would turn that into 400 `BOOK_ALREADY_LOANED`, against `docs/architecture.md` §6 (повтор → 409). Nothing records this dependency.
**Fix:** Record in `docs/architecture.md` §3 that the technology checks constraints in declaration order and that `<table>_pkey` comes first. Optionally, have `MemoryTable` check the `*_pkey` entry first, whatever the key order.

### IN-05: `book.module.ts` imports are not in the same order as `loan.module.ts`

**File:** `nest-library/src/modules/book/book.module.ts:6-19`, `nest-library/src/modules/loan/loan.module.ts:5-18`
**Issue:** `loan.module.ts` imports the ports as one group (repository, queries, event repository, event queries), then the handlers, then the adapters. `book.module.ts` mixes them: `BOOK_REPOSITORY`, `BOOK_EVENT_REPOSITORY`, `BOOK_EVENT_QUERIES`, then the command handlers, then `BOOK_QUERIES` and `BookQueries`, then the query handlers. The behaviour is the same, but the form differs between two files of the same kind, which the symmetry rule counts as a difference.
**Fix:** Reorder the imports in `book.module.ts` to match `loan.module.ts`, with the extra `BOOK_API` / `BookApi` imports at the top.

---

_Reviewed: 2026-10-20T06:48:43Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
