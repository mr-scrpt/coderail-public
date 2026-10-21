# Symmetry of decisions: examples from bookhub

Paths are from the repository root, following the layout after quick task `261015-cxd` (2026-10-15, folders of kind families). The code is described as of phase 7 (2026-10-20: pipeline in sections, guarantees in the write, transitions, journals and action routes in both modules).

## 1. Existence check: a separate "does it exist" method versus "fetch the entity and discard it"

Question: does a record exist. The recorded shape is the third shape of a read port method: a separate method that answers yes or no, named `existsBy<Field>`, and if the question is about a record in a particular state, the state word goes between `exists` and `By`, one pattern per project (`docs/architecture.md`, §4, paragraphs "The third shape of a read port method" and "Existence checks of phase 7").

This is how it is done. The command handler `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts` asks this question four times, all in the `inspect` section, all with the `ensure` role and all in the same shape:

- `ensureLoanAbsent`: port `LoanQueries` (`bookhub/apps/library/src/modules/loan/application/ports/loan.queries.ts`), `existsById(id: string): Promise<boolean>`: there is no loan with this `id` yet;
- `ensureBookExists`: port `LoanBookQueries` (`bookhub/apps/library/src/modules/loan/application/ports/loan-book.queries.ts`), `existsById`: the book exists;
- `ensureBookAvailable`: the same port `LoanBookQueries`, `existsAvailableById(id: string): Promise<boolean>`: the book exists and is available;
- `ensureBookFree`: port `LoanQueries`, `existsActiveByBookId(bookId: string): Promise<boolean>`: the book has no active loan; the adapter is `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`.

The port `LoanBookQueries` has no adapter in the loan module: its implementation comes from the wiring in `bookhub/apps/library/src/app.module.ts`, from the public book API `bookhub/apps/library/src/modules/book/api/book.api.ts`, behind which stand the methods `existsById` and `existsAvailableById` of the book read port `bookhub/apps/library/src/modules/book/application/ports/book.queries.ts`: books solve the same question in the same shape, three files in one line. All four are read ports, all answer yes or no, the names follow one pattern, only the state word and the field change. Checks with a state are named by one pattern per project: `existsActiveByBookId` for loans and `existsAvailableById` for books. Write ports carry no existence checks: they hold only `add` and named transitions.

The shape of the violation is how it was before quick task `261014-k5o`. The step `ensureBookFree` asked the loan write port (today `LoanRepository`) using a finder of the active loan by book, `findActiveByBookId(bookId: string): Promise<Loan | undefined>`; the adapter built a whole loan entity, and the use case only checked whether it came back and discarded it. The neighboring method was called `exists` with no field. §4 held both shapes: the paragraph about a deliberately named finder on the write port and the paragraph about the third shape. One question in one module was solved in two shapes.

Fixed by a single decision, code and §4 together: the human's addition of 2026-10-14 to IN-02 in `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`. The same decision removed from the book write port the fetch of a book by id that nobody called, a dead shape, and after it the dead mapper methods. In phase 7 the check "the book has a loan" gained a state word (the check is now about an active loan) and together with `existsAvailableById` of books set one name pattern for checks with a state (decisions 3 and 4 of plan 07-01).

## 2. One question, the same kinds of files in `book` and `loan`

Questions: record, give one, give a list, move the subject to another state, record a journal event, give the journal. Both modules answer each with the same set of kinds from §6 of `docs/architecture.md`, the names follow one pattern, only the subject changes. The transition is a return for loans and a withdrawal for books: the command, handler and context have the same shape (`accept` → `inspect` with `load` and `ensure` → `transact` with the transition write under a declared condition and the event write → `map`).

| Kind | `book` | `loan` |
|---|---|---|
| `entity` | `bookhub/apps/library/src/modules/book/domain/book.entity.ts` | `bookhub/apps/library/src/modules/loan/domain/loan.entity.ts` |
| `command` | `bookhub/apps/library/src/modules/book/application/commands/create-book.command.ts` | `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command.ts` |
| `command-handler` | `bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts` | `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts` |
| `context` | `bookhub/apps/library/src/modules/book/application/commands/create-book.context.ts` | `bookhub/apps/library/src/modules/loan/application/commands/create-loan.context.ts` |
| `outcome` | `bookhub/apps/library/src/modules/book/application/commands/book.outcome.ts` | `bookhub/apps/library/src/modules/loan/application/commands/loan.outcome.ts` |
| `repository` (port) | `bookhub/apps/library/src/modules/book/application/ports/book.repository.ts` | `bookhub/apps/library/src/modules/loan/application/ports/loan.repository.ts` |
| `query` | `bookhub/apps/library/src/modules/book/application/queries/get-book.query.ts` | `bookhub/apps/library/src/modules/loan/application/queries/get-loan.query.ts` |
| `query` | `bookhub/apps/library/src/modules/book/application/queries/list-books.query.ts` | `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query.ts` |
| `query-handler` | `bookhub/apps/library/src/modules/book/application/queries/get-book.query-handler.ts` | `bookhub/apps/library/src/modules/loan/application/queries/get-loan.query-handler.ts` |
| `query-handler` | `bookhub/apps/library/src/modules/book/application/queries/list-books.query-handler.ts` | `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query-handler.ts` |
| `context` | `bookhub/apps/library/src/modules/book/application/queries/get-book.context.ts` | `bookhub/apps/library/src/modules/loan/application/queries/get-loan.context.ts` |
| `context` | `bookhub/apps/library/src/modules/book/application/queries/list-books.context.ts` | `bookhub/apps/library/src/modules/loan/application/queries/list-loans.context.ts` |
| `view` | `bookhub/apps/library/src/modules/book/application/queries/book.view.ts` | `bookhub/apps/library/src/modules/loan/application/queries/loan.view.ts` |
| `queries` (port) | `bookhub/apps/library/src/modules/book/application/ports/book.queries.ts` | `bookhub/apps/library/src/modules/loan/application/ports/loan.queries.ts` |
| `constant-error-codes` | `bookhub/apps/library/src/modules/book/application/constants/book.constant-error-codes.ts` | `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-error-codes.ts` |
| `constant-sort-keys` | `bookhub/apps/library/src/modules/book/application/constants/book.constant-sort-keys.ts` | `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-sort-keys.ts` |
| `record` | `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts` |
| `mapper-persistence` | `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts` |
| `repository` (adapter) | `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts` |
| `queries` (adapter) | `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts` |
| `constant-sort-columns` | `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts` |
| `dto-request` | `bookhub/apps/library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts` |
| `dto-request` | `bookhub/apps/library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts` |
| `dto-request` | `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts` |
| `dto-response` | `bookhub/apps/library/src/modules/book/infrastructure/http/dto/book.dto-response.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts` |
| `mapper-request` | `bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts` |
| `mapper-response` | `bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts` |
| `controller` | `bookhub/apps/library/src/modules/book/infrastructure/http/book.controller.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts` |
| `command` (transition) | `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command.ts` | `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command.ts` |
| `command-handler` (transition) | `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts` | `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command-handler.ts` |
| `context` (transition) | `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.context.ts` | `bookhub/apps/library/src/modules/loan/application/commands/return-loan.context.ts` |
| `dto-request` (action) | `bookhub/apps/library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts` |
| `entity` (journal) | `bookhub/apps/library/src/modules/book/domain/book-event.entity.ts` | `bookhub/apps/library/src/modules/loan/domain/loan-event.entity.ts` |
| `repository` (journal port) | `bookhub/apps/library/src/modules/book/application/ports/book-event.repository.ts` | `bookhub/apps/library/src/modules/loan/application/ports/loan-event.repository.ts` |
| `queries` (event log port) | `bookhub/apps/library/src/modules/book/application/ports/book-event.queries.ts` | `bookhub/apps/library/src/modules/loan/application/ports/loan-event.queries.ts` |
| `query` (event log) | `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query.ts` | `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query.ts` |
| `query-handler` (event log) | `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query-handler.ts` | `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query-handler.ts` |
| `context` (event log) | `bookhub/apps/library/src/modules/book/application/queries/list-book-events.context.ts` | `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.context.ts` |
| `view` (event log) | `bookhub/apps/library/src/modules/book/application/queries/book-event.view.ts` | `bookhub/apps/library/src/modules/loan/application/queries/loan-event.view.ts` |
| `constant-sort-keys` (event log) | `bookhub/apps/library/src/modules/book/application/constants/book-event.constant-sort-keys.ts` | `bookhub/apps/library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts` |
| `constant-sort-columns` (event log) | `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/memory-book-event.constant-sort-columns.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts` |
| `record` (event log) | `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts` |
| `mapper-persistence` (event log) | `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts` |
| `repository` (event log adapter) | `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts` |
| `queries` (event log adapter) | `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts` |
| `dto-request` (event log) | `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts` |
| `dto-response` (event log) | `bookhub/apps/library/src/modules/book/infrastructure/http/dto/book-event.dto-response.ts` | `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts` |

The fourteen event log files in the table (everything except the event log entity) are one and the same file with the subject swapped: after replacing `Loan`/`loan`/`LOAN` and `Book`/`book`/`BOOK` with a single word, they match character for character, and the check in plan 07-04 compares exactly that.

A violation would be a similar but not identical shape: a loan use case in a file of a different kind or under a name that does not follow the sample, a use case output in `dto` instead of `outcome`, a read projection in `dto` instead of `view`, section contexts in the use case header instead of `*.context.ts`, a transition without a declared condition in `*.record.ts`, an event log entry outside the `transact` block of the subject, a custom page slice instead of `readOffsetPage`, a custom way of failing instead of the `AppErrors` factories from `bookhub/apps/library/src/shared/kernel/app-error.ts`.

## 3. Not a violation: the read side of loans has the same shape, a different subject

Questions: get one, get a list. Until 2026-10-14 loans had none of these: `bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts` only answered loan creation, and the absence of the kinds `query`, `query-handler`, `view`, `constant-sort-keys` and `constant-sort-columns` on `loan` was not an asymmetry — creating files without a question would have been cargo cult. The human decided on 2026-10-14: "get a loan" and "list loans" are real questions for the library, sorting is mandatory, and with it the keys, the columns and the limit. Quick task `261015-j00` answered them with the same shape as for books: the same kinds and sample-based names (the table in example 2), the same `accept` → `inspect` → `map` chain, the same `AppErrors.notFound` failure with its own reason `LOAN_NOT_FOUND` and domain `loan`, the same `readOffsetPage` page slice (since quick task `261016-dth` the page limit of both lists is a single one for the whole application, from `shared`). Converting the query number to an integer was needed by the second list query class and moved to the shared file `bookhub/apps/library/src/shared/infrastructure/http/canonical-integer.ts` instead of being copied.

Not a violation: differences that follow from the subject, not from the shape:

- filters: books have `author` and `search`, loans have `bookId` and `memberId`; loans have no search, so the loan list use case does not normalize its own read query field with a kernel primitive, the way `search` is for books;
- sort keys: books have `title` and `author`, loans have `issuedAt` and `memberId`: each set is typed from its own projection, the columns from its own record;
- loans have one more read port: `bookhub/apps/library/src/modules/loan/application/ports/loan-book.queries.ts` answers a different question — whether the book exists and is available (example 1) — and remains a loan port with no twin on the book side; it has no adapter in loans — the implementation is provided by the wiring from the book API. Conversely, books have `bookhub/apps/library/src/modules/book/api/book.api.ts` with no twin in loans: an API exists only for a module that has a consumer, and neighbors do not ask loans any questions (`docs/architecture.md` §2, "Links between modules").

## 4. Not a violation: differences from the question in phase 7

Phase 7 gave each new shape two members — the transition, the write condition, the event log, the action route, and a client-supplied `id` exist for both books and loans. Where there is no question, there is no file or section either, and this is recorded as a difference from the question (D-20 of phase 7, `docs/architecture.md` §6, the paragraph "A difference from the question is not a symmetry violation"):

- a loan has renewal — `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command-handler.ts`, `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command.ts`, `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.context.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts` — with an "if the current value matched" guard (`currentDueAt`, condition `activeWithDueAt`); a book has no due date, and these files have no twin;
- book creation has no `inspect` section: `bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts` goes `accept` → `transact` → `map`, and a repeat of the same `id` immediately hits the `books_pkey` key and yields 409; loan creation needs `inspect` because it is followed by "the book is free", which would answer a repeat with 400, so the loan `existsById` check comes first;
- a loan has no "available" question: neighbors ask loans nothing, so `existsAvailableById` exists only for books (`bookhub/apps/library/src/modules/book/application/ports/book.queries.ts`, `bookhub/apps/library/src/modules/book/api/book.api.ts`) and in the loan port to books;
- the book `CREATED` event takes its moment from `new Date()`, while the loan `ISSUED` event takes it from the loan `issuedAt`: a book has no creation moment of its own, and the rule "one now per record" holds in both.
