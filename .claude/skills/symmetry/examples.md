# Symmetry of decisions: examples from nest-library

Paths are from the repository root. The code is described as of commit `48c9bea` (2026-10-14).

## 1. Existence check: a separate "does it exist" method versus "fetch the entity and discard it"

The question: does the record exist. The recorded shape is the third shape of a reading port method: a separate method with a yes or no answer (`docs/architecture.md`, §4, paragraph "The third shape of a reading port method").

This is how it is done. The port `LoanBookPortQuery` in `nest-library/src/modules/loan/application/loan-book.port-query.ts` declares `exists(bookId: string): Promise<boolean>`. The adapter `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts` answers `this.table.has(bookId)`. The step `ensureBookExists` in `nest-library/src/modules/loan/application/create-loan.mutation.ts` receives only yes or no.

The shape of the violation. In the same use case the step `ensureBookFree` asks a question of the same kind — whether there is a loan of this book — through the writing port: `findActiveByBookId(bookId: string): Promise<Loan | undefined>` in `nest-library/src/modules/loan/application/loan.port-mutation.ts`. The adapter `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts` builds a whole loan entity, and the use case only checks whether it came back and discards it. One question — "does the record exist" — is solved in one module with two shapes. The reason recorded in §4 for the finder on the writing port ("the decision by a business rule is made on the entity") does not fit this place: the use case does not read the entity. §4 itself holds both shapes — the paragraph about the "deliberately named finder" with an example exactly about the active loan and the paragraph about the third shape; this is the same divergence, only in the document.

Not fixed at `48c9bea`: the decision is made by the human during the symmetry check of the golden module. It should be fixed with a single decision — the code and §4 together, not just one place.

## 2. One question, the same kinds of files in `book` and `loan`

The question: write. Both modules answer it with one set of kinds from §6 of `docs/architecture.md`, the names follow one sample, and only the subject changes.

| Kind | `book` | `loan` |
|---|---|---|
| `entity` | `nest-library/src/modules/book/domain/book.entity.ts` | `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `command` | `nest-library/src/modules/book/application/create-book.command.ts` | `nest-library/src/modules/loan/application/create-loan.command.ts` |
| `mutation` | `nest-library/src/modules/book/application/create-book.mutation.ts` | `nest-library/src/modules/loan/application/create-loan.mutation.ts` |
| `outcome` | `nest-library/src/modules/book/application/created-book.outcome.ts` | `nest-library/src/modules/loan/application/created-loan.outcome.ts` |
| `port-mutation` | `nest-library/src/modules/book/application/book.port-mutation.ts` | `nest-library/src/modules/loan/application/loan.port-mutation.ts` |
| `constant-error-codes` | `nest-library/src/modules/book/application/book.constant-error-codes.ts` | `nest-library/src/modules/loan/application/loan.constant-error-codes.ts` |
| `record` | `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts` | `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts` |
| `mapper-persistence` | `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts` | `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts` |
| `repository-mutation` | `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts` | `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts` |
| `dto-response` | `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts` |
| `mapper-request` | `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts` |
| `mapper-response` | `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts` |
| `controller` | `nest-library/src/modules/book/infrastructure/http/book.controller.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |

A violation would be a similar but not identical shape: the loan use case in a file of another kind or under a name not following the sample, the use case output in `dto` instead of `outcome`, or its own way of refusing instead of the `AppErrors` factories from `nest-library/src/shared/kernel/app-error.ts`.

## 3. Not a violation: loans have no read use case

`book` has the kinds `criteria`, `query`, `view`, `constant-sort-keys` and `constant-sort-columns`; `loan` has none of them. This is not an asymmetry: `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` answers only loan creation (`@Post()`), and the project has no "give one" or "give a list" questions about loans. Creating these files for the sake of symmetry is cargo cult. When the question appears, the files will appear too, in the same shape as for books.
