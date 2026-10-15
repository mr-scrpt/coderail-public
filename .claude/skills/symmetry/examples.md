# Symmetry of decisions: examples from nest-library

Paths are from the repository root, following the layout after quick task `261015-cxd` (2026-10-15, kind family folders). The code is described as of quick task `261014-k5o` (2026-10-14).

## 1. Existence check: a separate "does it exist" method versus "fetch the entity and discard it"

The question: is there a record. The recorded shape is the third shape of a reading port method: a separate method answering yes or no, named `existsBy<Field>` (`docs/architecture.md`, §4, paragraph "The third shape of a reading port method").

This is how it is done. The use case `nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts` asks this question twice, both times with the same shape. The step `ensureBookExists` asks the port `LoanBookPortQuery` (`nest-library/src/modules/loan/application/ports/loan-book.port-query.ts`) via the method `existsById(id: string): Promise<boolean>`; the adapter is `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts`. The step `ensureBookFree` asks the port `LoanPortQuery` (`nest-library/src/modules/loan/application/ports/loan.port-query.ts`) via the method `existsByBookId(bookId: string): Promise<boolean>`; the adapter is `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts`. Both ports are read ports, both answer yes or no, the names follow a single sample, only the field changes. The write ports of `book` and `loan` hold only `add`.

The shape of a violation is what it was before quick `261014-k5o`. The step `ensureBookFree` asked the writing port `LoanPortMutation` with a finder of the active loan by book, `findActiveByBookId(bookId: string): Promise<Loan | undefined>`; the adapter built a whole loan entity, and the use case only looked at whether it came back and discarded it. The neighboring method was called `exists` with no field. §4 held both shapes: the paragraph about a deliberately named finder on the writing port and the paragraph about the third shape. One question in one module was solved with two shapes.

Fixed with one decision, code and §4 together: the human's addition of 2026-10-14 to IN-02 in `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`. The same decision removed from the writing port of books the fetch of a book by identifier, which nobody called (a dead shape), and after it the dead mapper methods.

## 2. One question, the same kinds of files in `book` and `loan`

The question: write. Both modules answer it with one set of kinds from §6 of `docs/architecture.md`, the names follow one sample, and only the subject changes.

| Kind | `book` | `loan` |
|---|---|---|
| `entity` | `nest-library/src/modules/book/domain/book.entity.ts` | `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `command` | `nest-library/src/modules/book/application/mutations/create-book.command.ts` | `nest-library/src/modules/loan/application/mutations/create-loan.command.ts` |
| `mutation` | `nest-library/src/modules/book/application/mutations/create-book.mutation.ts` | `nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts` |
| `outcome` | `nest-library/src/modules/book/application/mutations/created-book.outcome.ts` | `nest-library/src/modules/loan/application/mutations/created-loan.outcome.ts` |
| `port-mutation` | `nest-library/src/modules/book/application/ports/book.port-mutation.ts` | `nest-library/src/modules/loan/application/ports/loan.port-mutation.ts` |
| `constant-error-codes` | `nest-library/src/modules/book/application/constants/book.constant-error-codes.ts` | `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts` |
| `record` | `nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts` | `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts` |
| `mapper-persistence` | `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts` | `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts` |
| `repository-mutation` | `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-mutation.ts` | `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-mutation.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts` |
| `dto-response` | `nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts` | `nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts` |
| `mapper-request` | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts` | `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts` |
| `mapper-response` | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts` | `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts` |
| `controller` | `nest-library/src/modules/book/infrastructure/http/book.controller.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |

A violation would be a similar but not identical shape: the loan use case in a file of another kind or under a name not following the sample, the use case output in `dto` instead of `outcome`, or its own way of refusing instead of the `AppErrors` factories from `nest-library/src/shared/kernel/app-error.ts`.

## 3. Not a violation: loans have no read use case

`book` has the kinds `criteria`, `query`, `view`, `constant-sort-keys` and `constant-sort-columns`; `loan` has none of them. This is not an asymmetry: `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` answers only loan creation (`@Post()`), and the project has no "give one" or "give a list" questions about loans. Creating these files for the sake of symmetry is cargo cult. When the question appears, the files will appear too, in the same shape as for books.
