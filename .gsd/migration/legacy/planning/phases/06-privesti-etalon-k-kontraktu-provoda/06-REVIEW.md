---
phase: 06-privesti-etalon-k-kontraktu-provoda
reviewed: 2026-10-14T18:40:00Z
depth: standard
files_reviewed: 27
files_reviewed_list:
  - CLAUDE.md
  - .claude/skills/symmetry/examples.md
  - docs/architecture.md
  - docs/wire-contract.md
  - nest-library/README.md
  - nest-library/src/modules/book/application/book.port-mutation.ts
  - nest-library/src/modules/book/application/create-book.mutation.ts
  - nest-library/src/modules/book/application/get-book.query.ts
  - nest-library/src/modules/book/application/list-books.query.ts
  - nest-library/src/modules/book/domain/book.normalizer.ts
  - nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts
  - nest-library/src/modules/loan/application/create-loan.mutation.ts
  - nest-library/src/modules/loan/application/loan-book.port-query.ts
  - nest-library/src/modules/loan/application/loan.port-mutation.ts
  - nest-library/src/modules/loan/application/loan.port-query.ts
  - nest-library/src/modules/loan/domain/loan.normalizer.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-query.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/shared/infrastructure/pagination/page-token.ts
  - nest-library/src/shared/kernel/pipeline.ts
  - nest-library/src/shared/kernel/text-normalization.ts
  - nest-library/test/smoke.ts
findings:
  critical: 0
  warning: 5
  info: 4
  total: 9
status: issues_found
---

# Phase 6: Code Review Report

**Reviewed:** 2026-10-14T18:40:00Z
**Depth:** standard
**Files Reviewed:** 27
**Status:** issues_found

## Summary

Reviewed the 27 files of the scope: the normalization stage (`normalize` role, `*.normalizer.ts`, `normalizeText`), the `existsBy<Поле>` form on the reading ports, the slimmed writing ports and mappers, the list DTO, the page token, the smoke run, and the contract documents.

The build is strict-clean. I compiled the project to a scratch directory and ran the smoke run: `SMOKE PASSED 52/52`. File counts in README and `docs/architecture.md` match the tree (75 files in `src/`, 51 kind files, per-kind counts), and every `nest-library/...ts` path cited in README, the docs and `examples.md` exists. The `existsBy…` form is applied identically in both loan adapters. The page token canonical check (`encodeOffsetToken(offset) !== token`) holds up: padded, reordered and `-0` tokens are rejected.

No data-loss or security defects were found. The defects are at the seams between layers, all proven by running code:

- The `normalize` role is documented as unable to fail, but it throws.
- The page schema and the page machinery split one refusal across two answers.
- UUID lookups are case-sensitive.
- The smoke run does not cover three of the new normalization paths.
- The root `CLAUDE.md` now contradicts itself.

## Warnings

### WR-01: `normalize` role can throw, contradicting the contract "отказать не может"

**File:** `nest-library/src/shared/kernel/text-normalization.ts:1-3` (also `nest-library/src/shared/kernel/pipeline.ts:20-22`)
**Issue:** `docs/architecture.md` §6 and `docs/wire-contract.md` §5 state that `normalize` is pure and cannot refuse. `normalizeText(value: string)` calls `value.trim()` unguarded. The pipeline runs `normalize` before `validate` (`pipeline.ts:21`), so the schema never sees a wrongly typed field. A non-string or missing field reaches `.trim()` first. Reproduced by calling `ListBooksQuery.execute` directly with `author: 5`: it throws `value.trim is not a function`. `CreateBookMutation` and `CreateLoanMutation` throw the same way for a missing `title` or `memberId`.

The scenario then fails with an exception, which the filter turns into `500 INTERNAL`, instead of `VALIDATION_FAILED` with `WRONG_TYPE`. That mapping already exists in `schema-check.ts:12` and is now unreachable for every normalized text field. The HTTP edge masks this today, because `@IsString` runs first. Safety of the scenario layer rests entirely on the edge, and the scenarios are an API of their own (a queue consumer or a gRPC replier would skip the edge).
**Fix:** Make the primitive total, so that the type check stays with the schema:
```ts
export function normalizeText<T>(value: T): T {
  return (typeof value === "string" ? value.trim() : value) as T;
}
```
The normalizer tables (`bookNormalizer`, `loanNormalizer`) and the `search`/`author` calls in `list-books.query.ts:37-38` keep working unchanged.

### WR-02: Page fields are only half-guarded by the criteria schema, and one refusal gets two different answers

**File:** `nest-library/src/modules/book/application/list-books.criteria.ts:12` with `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts:29-36`
**Issue:** `page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int() })` has no lower bound on `skip`. `readOffsetPage` then computes `offset = base + page.skip` (`memory-read.ts:36`) without checking it.

Reproduced with a direct call to the scenario, `skip: -1`, three books, `pageSize: 2`. The result is `ok` with `items: []`, `totalSize: 3` and `nextPageToken` for offset 1. `Array.slice(-1, 1)` silently returns nothing, and the token skips the first record. Only the edge's `@Min(0)` protects this today.

The same schema produces a wire answer that disagrees with `docs/wire-contract.md` §7. Over HTTP, `pageSize=51` gives `PAGE_REQUEST_INVALID`, `PAGE_SIZE_OUT_OF_BOUNDS`, field `pageSize`. But `pageSize=99999999999999999999` is an integer at the edge, and zod's safe-integer check rejects it, so it gives `BOOK_INVALID`, `LENGTH_OUT_OF_RANGE`, field `page.pageSize`. `skip=99999999999999999999` gives field `page.skip`. Those are internal criteria paths, not request parameter names. The "oversized page" refusal is thus answered two ways, and the reason `LENGTH_OUT_OF_RANGE` is a length code applied to a number.
**Fix:** Give page fields one owner. Either make the schema plain (`pageSize: z.number()`, `skip: z.number()`) and have `readOffsetPage` own all checks, with `skip` added as `Number.isSafeInteger(page.skip) && page.skip >= 0` refusing with field `"skip"`. Or keep the schema and add `.min(0)` to `skip`, `.min(1)` to `pageSize`, and map zod paths `page.*` to wire names in `checkSchema`. The first option keeps the contract rule "размер вне 1..предел → PAGE_SIZE_OUT_OF_BOUNDS" in one place.

### WR-03: UUID lookups are case-sensitive; the new normalizer does not canonicalize ids

**File:** `nest-library/src/modules/book/domain/book.normalizer.ts:4`, `nest-library/src/modules/loan/domain/loan.normalizer.ts:4`, `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts:17`
**Issue:** `z.uuid()` accepts upper-case hex, and UUIDs are case-insensitive (RFC 9562). The lookups use exact keys of lower-case ids issued by `randomUUID()`. Reproduced against the running app:
- `POST /loans` with `bookId` upper-cased from an existing book gives `404 BOOK_NOT_FOUND`: "book 917B95B7-… not found". The same lowercase request gives 201 or `BOOK_ALREADY_LOANED`.
- `GET /books/<UPPER>` for an existing book follows the same path (`MemoryBookRepositoryQuery.getBook`, `this.table.get(criteria.id)`).

The phase introduced the `normalize` stage precisely to bring input to a norm, and ids are normalized with the same trim-only primitive. A valid reference to an existing record answers "not found".
**Fix:** Add a UUID primitive next to `normalizeText` (for example `normalizeUuid = (v) => v.trim().toLowerCase()`, total as in WR-01) and point `bookNormalizer.id` and `loanNormalizer.bookId` at it. Record it in `docs/architecture.md` §6, which today says every field uses `normalizeText`.

### WR-04: Smoke run does not exercise three of the new normalization paths

**File:** `nest-library/test/smoke.ts:681-704` (cases 49-51), and `nest-library/test/smoke.ts:611-680` (cases 42-48)
**Issue:** The padded-input cases cover only `POST /books` (title, author) and `GET /books?author`. Nothing covers `loanNormalizer.bookId`, `loanNormalizer.memberId`, or `bookNormalizer.id`. Case 50 builds the path from the unpadded id (`/books/${paddedReply.body.id}`, line 692), so it never reaches the trimming in `get-book.query.ts:32`. I reproduced the trimmed paths by hand (`GET /books/%20<id>%20` gives 200; `POST /loans` with a padded `bookId` and `memberId` gives a trimmed 201). If `loan.normalizer.ts`, or the `normalize` call in `get-book.query.ts` or `create-loan.mutation.ts`, were deleted, `SMOKE PASSED 52/52` would still print for any of those removals, because no case sends a padded id or padded loan field and still expects success. README lists these paths as part of the contract (section "Где какая проверка").
**Fix:** Add cases that send padded values and expect a trimmed success, then update `TOTAL_CASES`, the README case list and the counts:
```ts
const paddedId = await send<BookBody>(baseUrl, `/books/%20${dune?.id}%20`);       // expects 200
const paddedLoan = await postJson<LoanBody>(baseUrl, "/loans",
  { bookId: ` ${duneMessiah?.id} `, memberId: " member-6 " });                    // expects 201, memberId === "member-6"
```

### WR-05: Root `CLAUDE.md` contradicts itself on manual edits

**File:** `CLAUDE.md:3` and `CLAUDE.md:11`
**Issue:** Line 3 says "Файл ведётся вручную". The new section on line 11 says "Любое изменение файлов проекта идёт только через команду GSD … правка «вручную» запрещена". `CLAUDE.md` is a project file, so by the new rule it may not be edited by hand, and the preamble says it is. A reader (or an agent) cannot comply with both, and the new rule has no carve-out. The new section is also in tension with `.claude/CLAUDE.md` "GSD Workflow Enforcement", which allows a bypass whenever "the user explicitly asks", while the root rule requires the deviation to be recorded in SUMMARY or the continuation file.
**Fix:** Reword the preamble to say how the file is maintained under the rule (for example "правится только через `/gsd-quick`; формат — одно правило, один абзац"). State the bypass rule once (root file) and have `.claude/CLAUDE.md` point to it.

## Info

### IN-01: Table name `"books"` is a duplicated literal across two adapters

**File:** `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.record.ts:1` and `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts:1`
**Issue:** The loan module reads the book table through its own literal `"books"` and its own `MemoryLoanBookRecord`. `MemoryStore.table()` creates an empty table for an unknown name (`memory-store.ts:11-16`), so a rename in one place makes every loan answer `404 BOOK_NOT_FOUND` with no error at startup. Only smoke case 42 would notice. The architecture forbids importing the neighbouring adapter, so the coupling is by design, but nothing records it.
**Fix:** Add a comment next to the literal naming the owner of the table, or add a smoke assertion that the two names match. At minimum, mention the coupling in `docs/architecture.md` §3.

### IN-02: Type-state of `Pipeline` can be bypassed through public constructors

**File:** `nest-library/src/shared/kernel/pipeline.ts:16,29,49`
**Issue:** `PipelineNormalized`, `PipelineSteps` and `PipelineEnd` are exported with public constructors. `new PipelineSteps<In, In>(async (x) => ok(x)).map(...).run(...)` compiles and skips both `normalize` and `validate`. `docs/architecture.md` §6 says forgotten roles "не компилируются"; that holds only for code that goes through `Pipeline.start()`.
**Fix:** Mark the constructors `/** @internal */`, or keep the states module-private and export only the interfaces they implement (`PipelineStart`, `PipelineNormalized`, `PipelineSteps`, `PipelineEnd` as interfaces, classes unexported).

### IN-03: Check-then-act in the loan scenario has no guard in the write

**File:** `nest-library/src/modules/loan/application/create-loan.mutation.ts:66-86`
**Issue:** `ensureBookFree` reads `existsByBookId`, then `addLoan` writes in a separate step. On the memory adapter this is safe (20 parallel `POST /loans` for one book gave exactly one 201), because the whole chain runs in microtasks. A second adapter over a real database would double-loan, and the reference project teaches the shape with no atomic guard (a unique key on `bookId`, mapped to `ABORTED`/`ALREADY_EXISTS`, which are declared and unused). Not a defect of the current adapter, but the pattern is recorded as the reference.
**Fix:** Add one sentence to `docs/architecture.md` §4 under the third form saying that `existsBy…` is a precondition, not a guarantee, and a real adapter's `add` must enforce uniqueness itself.

### IN-04: The new root rule has no skill, unlike the rule it follows

**File:** `CLAUDE.md:9-11`
**Issue:** The preamble (line 3) promises "порядок проверки и примеры правила живут в его скиле в `.claude/skills/`". The "Симметрия решений" section ends with a link to `.claude/skills/symmetry/SKILL.md`; "Строго по GSD" has none, and `.claude/skills/` holds only `symmetry`.
**Fix:** Either add a link to where the check order lives (for example the workflow files it names) or relax the preamble sentence to "где такой скил есть".

---

_Reviewed: 2026-10-14T18:40:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
