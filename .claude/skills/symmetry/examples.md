# Symmetry of decisions: examples from nest-library

Paths are from the repository root, following the layout after quick task `261015-cxd` (2026-10-15, kind-family folders). The code is described as of the state after quick task `261015-pts` (2026-10-15).

## 1. Existence check: a separate "does it exist" method versus "fetch the entity and discard it"

The question: is there a record. The recorded shape is the third shape of a reading port method: a separate method answering yes or no, named `existsBy<Field>` (`docs/architecture.md`, §4, paragraph "The third shape of a reading port method").

This is how it is done. The use case `nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts` asks this question twice, both times with one shape. The step `ensureBookExists` asks the port `LoanBookPortQuery` (`nest-library/src/modules/loan/application/ports/loan-book.port-query.ts`) with the method `existsById(id: string): Promise<boolean>`; this port has no adapter in the loan module: it gets its implementation in the assembly `nest-library/src/app.module.ts` from the public API of books `nest-library/src/modules/book/api/book.api.ts`, behind which stands the `existsById` method of the read port of books `nest-library/src/modules/book/application/ports/book.port-query.ts`: books solve the same question with the same shape. The step `ensureBookFree` asks the port `LoanPortQuery` (`nest-library/src/modules/loan/application/ports/loan.port-query.ts`) with the method `existsByBookId(bookId: string): Promise<boolean>`; the adapter is `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts`. Both ports are read ports, both answer yes or no, the names are built on one pattern, and only the field changes. The write ports of `book` and `loan` hold only `add`.

The shape of a violation is what it was before quick `261014-k5o`. The step `ensureBookFree` asked the writing port `LoanPortMutation` with a finder of the active loan by book, `findActiveByBookId(bookId: string): Promise<Loan | undefined>`; the adapter built a whole loan entity, and the use case only looked at whether it came back and discarded it. The neighboring method was called `exists` with no field. §4 held both shapes: the paragraph about a deliberately named finder on the writing port and the paragraph about the third shape. One question in one module was solved with two shapes.

Fixed with one decision, code and §4 together: the human's addition of 2026-10-14 to IN-02 in `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`. The same decision removed from the writing port of books the fetch of a book by identifier, which nobody called (a dead shape), and after it the dead mapper methods.

## 2. One question, the same kinds of files in `book` and `loan`

Questions: record, give one, give a list. Both modules answer each with the same set of kinds from §6 of `docs/architecture.md`, the names follow one pattern, only the subject changes.

| Kind | `book` | `loan` |
|---|---|---|
| `entity` | `nest-library/src/modules/book/domain/book.entity.ts` | `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `command` | `nest-library/src/modules/book/application/mutations/create-book.command.ts` | `nest-library/src/modules/loan/application/mutations/create-loan.command.ts` |
| `mutation` | `nest-library/src/modules/book/application/mutations/create-book.mutation.ts` | `nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts` |
| `outcome` | `nest-library/src/modules/book/application/mutations/created-book.outcome.ts` | `nest-library/src/modules/loan/application/mutations/created-loan.outcome.ts` |
| `port-mutation` | `nest-library/src/modules/book/application/ports/book.port-mutation.ts` | `nest-library/src/modules/loan/application/ports/loan.port-mutation.ts` |
| `criteria` | `nest-library/src/modules/book/application/queries/get-book.criteria.ts` | `nest-library/src/modules/loan/application/queries/get-loan.criteria.ts` |
| `criteria` | `nest-library/src/modules/book/application/queries/list-books.criteria.ts` | `nest-library/src/modules/loan/application/queries/list-loans.criteria.ts` |
| `query` | `nest-library/src/modules/book/application/queries/get-book.query.ts` | `nest-library/src/modules/loan/application/queries/get-loan.query.ts` |
| `query` | `nest-library/src/modules/book/application/queries/list-books.query.ts` | `nest-library/src/modules/loan/application/queries/list-loans.query.ts` |
| `view` | `nest-library/src/modules/book/application/queries/book.view.ts` | `nest-library/src/modules/loan/application/queries/loan.view.ts` |
| `port-query` | `nest-library/src/modules/book/application/ports/book.port-query.ts` | `nest-library/src/modules/loan/application/ports/loan.port-query.ts` |
| `constant-error-codes` | `nest-library/src/modules/book/application/constants/book.constant-error-codes.ts` | `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts` |
| `constant-sort-keys` | `nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts` | `nest-library/src/modules/loan/application/constants/loan.constant-sort-keys.ts` |
| `constant-tuning` | `nest-library/src/modules/book/application/constants/list-books.constant-tuning.ts` | `nest-library/src/modules/loan/application/constants/list-loans.constant-tuning.ts` |
| `record` | `nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts` | `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts` |
| `mapper-persistence` | `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts` | `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts` |
| `repository-mutation` | `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-mutation.ts` | `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-mutation.ts` |
| `repository-query` | `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts` | `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts` |
| `constant-sort-columns` | `nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts` | `nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts` |
| `dto-response` | `nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts` |
| `mapper-request` | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts` | `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts` |
| `mapper-response` | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts` | `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts` |
| `controller` | `nest-library/src/modules/book/infrastructure/http/book.controller.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |

A violation would be a similar but not identical shape: a loan use case in a file of another kind or under a name that does not follow the sample, a use case output in `dto` instead of `outcome`, a read projection in `dto` instead of `view`, a custom page slice instead of `readOffsetPage`, a custom way of failing instead of the `AppErrors` factories from `nest-library/src/shared/kernel/app-error.ts`.

## 3. Not a violation: the read side of loans has the same shape, a different subject

Questions: get one, get a list. Until 2026-10-14 loans had none: `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` answered only loan creation, and the absence of the kinds `criteria`, `query`, `view`, `constant-sort-keys` and `constant-sort-columns` in `loan` was not an asymmetry — creating files without a question would be cargo cult. The human's decision of 2026-10-14: "get a loan" and "list of loans" are real questions for the library, sorting is mandatory, and with it the keys, columns and limit. Quick task `261015-j00` answered them with the same shape as books: the same kinds and sample-based names (table of example 2), the same chain `normalize` → `validate` → step → `map`, the same failure `AppErrors.notFound` with its own reason `LOAN_NOT_FOUND` and domain `loan`, the same page slice `readOffsetPage` with its own limit `LIST_LOANS`. Converting the query number to an integer was needed by the second list query class and moved to the shared file `nest-library/src/shared/infrastructure/http/canonical-integer.ts` instead of being copied.

Not a violation: differences that follow from the subject, not from the shape:

- filters: books have `author` and `search`, loans have `bookId` and `memberId`; loans have no search, so the loan list use case does not normalize its criterion field with a kernel primitive, as `search` does for books;
- sort keys: books have `title` and `author`, loans have `issuedAt` and `memberId`: each set is typed from its own projection, the columns from its own record;
- loans have one more reading port: `nest-library/src/modules/loan/application/ports/loan-book.port-query.ts` answers a different question — whether the book exists (example 1) — and remains a loan port, with no twin in books; loans have no adapter for it — the implementation comes from the assembly out of the books API. Conversely, books have `nest-library/src/modules/book/api/book.api.ts` with no twin in loans: only a module that has a consumer has an API, and neighbors do not ask loans questions (`docs/architecture.md` §2, "Links between modules").
