# Symmetry of decisions: examples from nest-library

Paths are from the repository root, following the layout after quick task `261015-cxd` (2026-10-15, kind-family folders). The code is described as of after quick task `261016-lba` (2026-10-16: step contexts in their own kind `*.context.ts`) and after quick task `261018-l9w` (2026-10-18: route paths in their own kind `*.constant-routes.ts`).

## 1. Existence check: a separate "does it exist" method versus "fetch the entity and discard it"

Question: does a record exist. The recorded shape is the third shape of a read port method: a separate method that answers yes or no, named `existsBy<Field>` (`docs/architecture.md`, §4, paragraph "The third shape of a read port method").

This is how it is done. The command handler `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts` asks this question twice, both times in the same shape. The step `ensureBookExists` asks the port `LoanBookQueries` (`nest-library/src/modules/loan/application/ports/loan-book.queries.ts`) via the method `existsById(id: string): Promise<boolean>`; this port has no adapter in the loan module: its implementation comes from the wiring in `nest-library/src/app.module.ts`, from the public book API `nest-library/src/modules/book/api/book.api.ts`, behind which stands the method `existsById` of the book read port `nest-library/src/modules/book/application/ports/book.queries.ts`: books solve the same question in the same shape. The step `ensureBookFree` asks the port `LoanQueries` (`nest-library/src/modules/loan/application/ports/loan.queries.ts`) via the method `existsByBookId(bookId: string): Promise<boolean>`; the adapter is `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`. Both are read ports, both answer yes or no, and the names follow one pattern, only the field changes. The `book` and `loan` write ports hold only `add`.

The shape of the violation is how it was before quick task `261014-k5o`. The step `ensureBookFree` asked the loan write port (today `LoanRepository`) using a finder of the active loan by book, `findActiveByBookId(bookId: string): Promise<Loan | undefined>`; the adapter built a whole loan entity, and the use case only checked whether it came back and discarded it. The neighboring method was called `exists` with no field. §4 held both shapes: the paragraph about a deliberately named finder on the write port and the paragraph about the third shape. One question in one module was solved in two shapes.

Fixed by a single decision, code and §4 together: the human's addition of 2026-10-14 to IN-02 in `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`. The same decision removed from the book write port the fetch of a book by id that nobody called, a dead shape, and after it the dead mapper methods.

## 2. One question, the same kinds of files in `book` and `loan`

Questions: record, give one, give a list. Both modules answer each with the same set of kinds from §6 of `docs/architecture.md`, the names follow one pattern, only the subject changes.

| Kind | `book` | `loan` |
|---|---|---|
| `entity` | `nest-library/src/modules/book/domain/book.entity.ts` | `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `command` | `nest-library/src/modules/book/application/commands/create-book.command.ts` | `nest-library/src/modules/loan/application/commands/create-loan.command.ts` |
| `command-handler` | `nest-library/src/modules/book/application/commands/create-book.command-handler.ts` | `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts` |
| `context` | `nest-library/src/modules/book/application/commands/create-book.context.ts` | `nest-library/src/modules/loan/application/commands/create-loan.context.ts` |
| `outcome` | `nest-library/src/modules/book/application/commands/book.outcome.ts` | `nest-library/src/modules/loan/application/commands/loan.outcome.ts` |
| `repository` (port) | `nest-library/src/modules/book/application/ports/book.repository.ts` | `nest-library/src/modules/loan/application/ports/loan.repository.ts` |
| `query` | `nest-library/src/modules/book/application/queries/get-book.query.ts` | `nest-library/src/modules/loan/application/queries/get-loan.query.ts` |
| `query` | `nest-library/src/modules/book/application/queries/list-books.query.ts` | `nest-library/src/modules/loan/application/queries/list-loans.query.ts` |
| `query-handler` | `nest-library/src/modules/book/application/queries/get-book.query-handler.ts` | `nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts` |
| `query-handler` | `nest-library/src/modules/book/application/queries/list-books.query-handler.ts` | `nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts` |
| `context` | `nest-library/src/modules/book/application/queries/get-book.context.ts` | `nest-library/src/modules/loan/application/queries/get-loan.context.ts` |
| `context` | `nest-library/src/modules/book/application/queries/list-books.context.ts` | `nest-library/src/modules/loan/application/queries/list-loans.context.ts` |
| `view` | `nest-library/src/modules/book/application/queries/book.view.ts` | `nest-library/src/modules/loan/application/queries/loan.view.ts` |
| `queries` (port) | `nest-library/src/modules/book/application/ports/book.queries.ts` | `nest-library/src/modules/loan/application/ports/loan.queries.ts` |
| `constant-error-codes` | `nest-library/src/modules/book/application/constants/book.constant-error-codes.ts` | `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts` |
| `constant-sort-keys` | `nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts` | `nest-library/src/modules/loan/application/constants/loan.constant-sort-keys.ts` |
| `record` | `nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts` | `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts` |
| `mapper-persistence` | `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts` | `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts` |
| `repository` (adapter) | `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts` | `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts` |
| `queries` (adapter) | `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts` | `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts` |
| `constant-sort-columns` | `nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts` | `nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts` |
| `dto-response` | `nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts` |
| `mapper-request` | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts` | `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts` |
| `mapper-response` | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts` | `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts` |
| `controller` | `nest-library/src/modules/book/infrastructure/http/book.controller.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |

A violation would be a similar but not identical shape: the loan use case in a file of a different kind or under a name that does not follow the pattern, the use case output in `dto` instead of `outcome`, the read projection in `dto` instead of `view`, step contexts in the use case header instead of `*.context.ts`, a custom page slice instead of `readOffsetPage`, a custom way of failing instead of the `AppErrors` factories from `nest-library/src/shared/kernel/app-error.ts`.

## 3. Not a violation: the read side of loans has the same shape, a different subject

Questions: give one, give a list. Until 2026-10-14 loans had none: `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` answered only loan creation, and the absence of the kinds `query`, `query-handler`, `view`, `constant-sort-keys` and `constant-sort-columns` in `loan` was not an asymmetry: creating files without a question would have been cargo cult. The human's decision of 2026-10-14: "give a loan" and "list of loans" are real questions for the library, sorting is mandatory, and with it the keys, the columns and the limit. Quick task `261015-j00` answered them in the same shape as books: the same kinds and pattern-based names (the table of example 2), the same chain `normalize` → `validate` → step → `map`, the same failure `AppErrors.notFound` with its own reason `LOAN_NOT_FOUND` and the domain `loan`, the same page slice `readOffsetPage` (since quick task `261016-dth` the page limit of both lists is one for the whole application, from `shared`). Converting the query number to an integer was needed by the second list query class and moved to the shared file `nest-library/src/shared/infrastructure/http/canonical-integer.ts` rather than being copied.

Not a violation: differences that follow from the subject, not from the shape:

- filters: books have `author` and `search`, loans have `bookId` and `memberId`; loans have no search, so the loan list use case does not normalize its own read query field with a kernel primitive, the way `search` is for books;
- sort keys: books have `title` and `author`, loans have `issuedAt` and `memberId`: each set is typed from its own projection, the columns from its own record;
- loans have one more read port: `nest-library/src/modules/loan/application/ports/loan-book.queries.ts` answers a different question, whether the book exists (example 1), and remains a loan port with no counterpart in books; it has no adapter in loans: the implementation is provided by the wiring from the book API. Conversely, books have `nest-library/src/modules/book/api/book.api.ts` with no counterpart in loans: an API exists only for a module that has a consumer, and neighbors do not ask loans any questions (`docs/architecture.md` §2, "Links between modules").
