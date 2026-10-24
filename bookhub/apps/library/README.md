# @apps/library

An application of the monorepo [bookhub/](../../) and the golden mini-project of the architecture: NestJS 11, TypeScript strict, in-memory storage. The subjects live here — books and loans; the shared machinery lives in the `@packages/*` packages (section "Layers and import direction"). The README describes finished code: how the contract was laid onto files. The contract itself is two documents:

- [`docs/architecture.md`](../../../docs/architecture.md) — layers, ports, storage, reads and writes, terminology, the catalog of kinds, configuration, the monorepo layout.
- [`docs/wire-contract.md`](../../../docs/wire-contract.md) — the conversation across the process boundary: request, successful response, error, which check is where.

**The project has conformed to both documents since phase 7.** Section 13 of the wire contract is kept as the history of phase 6: it is a list of what that phase closed, not a list of what remains.

## How to build and run

Commands are run from the monorepo root [bookhub/](../../):

```
pnpm install --frozen-lockfile
npx nx run-many -t build lint test
npx nx run @apps/library:test
npx nx run @apps/library:test:memory
PORT=3000 pnpm --filter @apps/library start
```

`npx nx run-many -t build lint test` builds all packages with strict `tsc` into their `dist/`, runs ESLint with the package boundary check, and runs the `test` task of each package. `npx nx run @apps/library:test` runs only the application's `test` task; before it Nx builds the application and the packages it depends on (`dependsOn` in [nx.json](../../nx.json)). `pnpm --filter @apps/library start` starts the application for manual checking, but only if the `PORT` environment variable is set: without it the application fails deliberately instead of silently substituting a port (section 7 of [architecture.md](../../../docs/architecture.md)). The application variables are listed in [.env.example](.env.example) — one per field of the `env.schema-config` schema; for a manual run, copy it next to it as `.env` (the file is not committed to git) and set your own values. `start` reads `.env` if it exists (`node --env-file-if-exists=.env`), but a variable set on the command line takes precedence over the file: `PORT=3001 pnpm --filter @apps/library start` listens on 3001 regardless of what is in `.env`. The end-to-end checks do not read the file: `PORT=0` is set for them by the `e2e` project in [vitest.config.mts](vitest.config.mts).

The `test` task is composed of the tasks `test:unit`, `test:architecture` and `test:memory` (the `nx.targets` field in [package.json](package.json)); the check levels, their folders and Nx tasks are the common shape of all packages, [architecture.md](../../../docs/architecture.md) §1, "Layout of checks". `test:unit` — Vitest tests of the domain and command use cases in [bookhub/apps/library/test/unit/](test/unit/), the use cases are built via `new` with substituted ports. `test:memory` — the contract check of the storage ports in [bookhub/apps/library/test/contract/](test/contract/) and the end-to-end checks of the application in [bookhub/apps/library/test/e2e/](test/e2e/) on the `PERSISTENCE=memory` variant; the variant is chosen by [persistence-variant.ts](test/contract/support/persistence-variant.ts), and without `PERSISTENCE` or with an unknown value the run fails. `test:architecture` — permanent samples of ESLint rule violations as Vitest tests (D095): layer rules — one directory per rule in [bookhub/apps/library/test/architecture/cases/layers/](test/architecture/cases/layers/), test [layers.test.ts](test/architecture/layers.test.ts); package boundaries for `@nx/enforce-module-boundaries` — one directory per ban in [bookhub/apps/library/test/architecture/cases/workspace/](test/architecture/cases/workspace/), test [workspace.test.ts](test/architecture/workspace.test.ts); broken links in documents for remark-validate-links — one directory per sample in [bookhub/apps/library/test/architecture/cases/docs/](test/architecture/cases/docs/), test [doc-links.test.ts](test/architecture/doc-links.test.ts) (D096).

The application's `lint` task depends on the `lint:docs` task: remark-validate-links checks that links to repository files in the project documents are alive (D096). A file path in a document is written as a markdown link with a path relative to the document, not as code in backticks. The list of documents is the `lint:docs` script in [package.json](package.json), the configuration is [.remarkrc.mjs](.remarkrc.mjs); `npx nx run @apps/library:lint:docs` runs only it.

The machinery of the packages themselves is checked by the package's `test` task: it is composed of the `test:unit` task — Vitest tests in the package's `test/unit/`. The in-memory table (`insert`, `update`, declared keys and conditions) and the in-memory transaction (`write` — snapshot and return, queue, nested block, a write deferred from a closed block joins the queue; `read` — the same queue without a snapshot, sees only committed data, `read` inside `write` joins it, `write` inside `read` throws an exception) belong to the memory package, `npx nx run @packages/persistence-memory:test`, tests in [bookhub/packages/persistence/memory/test/unit/](../../packages/persistence/memory/test/unit/). The pipeline sections (in a read, `load` and `ensure` run in one `read` transaction, in a command `load`, `ensure` and `write` run in one `write`; if `ensure` fails, `write` and `after` do not run; if `transact` fails, it rolls back and `after` does not run; when the transaction retries the block, all its steps run again; `after` runs after the commit) belong to the core, on a test transaction without the memory package, `npx nx run @packages/core:test`, tests in [bookhub/packages/core/test/unit/](../../packages/core/test/unit/).

The end-to-end checks in [bookhub/apps/library/test/e2e/](test/e2e/) start the whole application via `createApp()` and `app.init()` ([app.ts](test/e2e/support/app.ts)) and send supertest requests to it, without a port. A module's routes are in the module's file: [book.test.ts](test/e2e/book.test.ts) and [loan.test.ts](test/e2e/loan.test.ts); cases outside modules are in [app.test.ts](test/e2e/app.test.ts). Within a file the cases run in sequence and share data, like an end-to-end scenario; the books the loans need are created by the loans file itself via HTTP. The RFC 9457 failure body is checked by [problem.ts](test/e2e/support/problem.ts). The storage failure case runs on a second application instance built via the Nest testing module (`@nestjs/testing`) with a substituted book read port — this checks the `INTERNAL` failure path without test routes in the application itself; the application is closed in `afterAll`.

## Layers and import direction

| Layer | What it contains | Imports | Never imports |
|---|---|---|---|
| `domain` | entities as zod schemas and field normalizers | the `zod` library; of the `@packages/*` packages, only `@packages/core` | `application`, `infrastructure`, `bootstrap` |
| `application` | use cases, inputs, outputs, all ports | `domain`, `@packages/core` | `infrastructure`, `bootstrap`, transport |
| `infrastructure` | adapters: controller, mappers, repositories | `application`, `domain`, `@packages/core`, `@packages/transport-*`, `@packages/persistence-*` | `bootstrap`, a neighboring adapter |
| `bootstrap` | modules, config, server | all layers | no restrictions |

Modules live in `bookhub/apps/library/src/modules/<module>/`: `domain/` (entity, journal entity and normalizer); `application/` is split into folders by kind family — `ports/` (write and read ports), `commands/` (command, command handler, contexts of its sections and the write output), `queries/` (read query, handler, contexts of its sections and the projection), `constants/` (failure reasons, sort keys, module numbers `*.constant-tuning.ts` — today the loan period of loans); `infrastructure/http/` — the controller at the root, `dto/` (request classes and responses), `mappers/` (wire mappers), `constants/` (route paths); `infrastructure/persistence/` — `repositories/` (storage adapters), `mappers/` (persistence mappers), `records/` (record shapes with table declarations), `constants/` (sort columns); `<module>.module.ts` and the `api/` folder (the public API of the module: the interface and token of what the module gives to its neighbors; only a module that has a consumer has one — today it is books) live at the module root. A kind-family folder is named in the plural and appears together with the first file of its kind. The module tree is in [architecture.md](../../../docs/architecture.md) §1.

Shared machinery lives in the monorepo packages: `@packages/core` ([bookhub/packages/core/](../../packages/core/)) — result, error, sectioned pipeline, transaction contract, schema helper, text normalization, page, reason sets; `@packages/transport-http` ([bookhub/packages/transport/http/](../../packages/transport/http/)) — the HTTP edge: replier, filter, error body, conversion of a request number to an integer; `@packages/persistence-memory` ([bookhub/packages/persistence/memory/](../../packages/persistence/memory/)) — an in-memory store with tables and declared guarantees, the transaction adapter, page machinery. The parts of the monorepo, their labels and links are described by the monorepo README [`bookhub/README.md`](../../README.md) (a table of parts generated from the `package.json` of the parts and [eslint.config.mjs](../../eslint.config.mjs)) and by [architecture.md](../../../docs/architecture.md) §1 (subsections "Layout of the monorepo [bookhub/](../../)" and "Packages `@packages/*` and the import rule").

`modules/*/domain`, `modules/*/application` and `modules/*/api` take only `@packages/core` from the `@packages/*` packages; `modules/*/infrastructure` also takes `@packages/transport-*`, `@packages/persistence-*` and the project passport `@packages/identity`; `*.module.ts`, [app.ts](src/app.ts), [main.ts](src/main.ts) and `bootstrap/` may take anything, but a package only through the entry point `@packages/<name>` (D085). The direction is checked by the `lint` task (eslint-plugin-boundaries and `no-restricted-imports` in [eslint.config.mjs](../../eslint.config.mjs), D095) across all of `src`: module layers and packages per the table above, importing from another module or from a neighboring adapter is forbidden, a module `api/` file is imported only by assembly files (importing its own `api/` from a layer of its own module is `api-only-from-module`), `test/` is not covered by the table; every violation is an ESLint error with the rule name at the start of the message; the rules by name are in [architecture.md](../../../docs/architecture.md) §1 (D086). Boundaries between parts — which package depends on which — are held by the ESLint rule `@nx/enforce-module-boundaries` in [eslint.config.mjs](../../eslint.config.mjs). Environment variables are read in one place — [app-config.module-config.ts](src/bootstrap/config/app-config.module-config.ts).

## Eleven routes

| Route | What it does |
|---|---|
| `POST /books` | creates a book with status `AVAILABLE` using the client-supplied `id`; the book and the `CREATED` log event are written in one `transact` block; repeating the same `id` gives 409 `BOOK_ALREADY_EXISTS` from the key `books_pkey` |
| `GET /books/:id` | reads one book through the read port, the read query and the projection |
| `GET /books` | a list with an author filter, search, sorting by a closed set of keys and a token-based page |
| `POST /books/:id:withdraw` | withdraws the book: the `transact` block loads it, checks that it is available, and writes the `markWithdrawn` transition under the `available` condition and the `WITHDRAWN` event in one write transaction; a repeat gives 400 `BOOK_ALREADY_WITHDRAWN` |
| `GET /books/:id/events` | the book log as a page: the book exists (otherwise 404), then the `CREATED`, `WITHDRAWN` events by `occurredAt` |
| `POST /loans` | loans a book to a reader by a client-supplied `id`: in one `transact` block — four checks, then the loan with status `ACTIVE` and due date `dueAt` and the `ISSUED` event |
| `GET /loans/:id` | reads one loan through the read port, the read query and the projection |
| `GET /loans` | a list with filters by book and by member, sorting by a closed set of keys and a token-based page |
| `POST /loans/:id:return` | returns the loan: load it, check that it is active, write `markReturned` under the `active` condition and the `RETURNED` event; a repeat gives 400 `LOAN_ALREADY_RETURNED` |
| `POST /loans/:id:renew` | renews the loan by a period using the due-date echo `currentDueAt`: a mismatch before the write gives 400 `LOAN_DUE_DATE_MISMATCH`, a race on the write under the `activeWithDueAt` condition gives 409 `LOAN_CHANGED_CONCURRENTLY` (`ABORTED`) |
| `GET /loans/:id/events` | the loan log as a page: the loan exists (otherwise 404), then the `ISSUED`, `RETURNED`, `RENEWED` events by `occurredAt` |

An action on a resource goes through a colon, a child collection through a slash (Google AIP-136, [architecture.md](../../../docs/architecture.md) §6): paths live in `*.constant-routes.ts` (`withdraw: ":id\\:withdraw"`, `events: ":id/events"`), an action answers 200 (`@HttpCode(HttpStatus.OK)`) and validates both the path and the body at the edge: a pair of classes `<Question>PathDtoRequest` and `<Question>DtoRequest`; for `:return` and `:withdraw` the body class is empty, so an extra body field is a `VALUE_NOT_ALLOWED` failure.

The loan creation use case asks four questions, all at the start of the `transact` block, inside the write transaction, and all in one check shape `exists…By<Field>` that answers yes or no on a read port: `existsById` of the loan on [loan.queries.ts](src/modules/loan/application/ports/loan.queries.ts) ("no loan with this `id` exists yet", otherwise 409 `LOAN_ALREADY_EXISTS`), `existsById` and `existsAvailableById` of the book on [loan-book.queries.ts](src/modules/loan/application/ports/loan-book.queries.ts) ("the book exists", otherwise 404 `BOOK_NOT_FOUND`; "the book is available", otherwise 400 `BOOK_WITHDRAWN`), `existsActiveByBookId` on [loan.queries.ts](src/modules/loan/application/ports/loan.queries.ts) ("the book has no active loan", otherwise 400 `BOOK_ALREADY_LOANED`). The status word sits between `exists` and `By` ([architecture.md](../../../docs/architecture.md) §4). The port is declared by whoever needs it (section 2): books expose to loans only the public API [book.api.ts](src/modules/book/api/book.api.ts) (methods `existsById` and `existsAvailableById`, backed by the book read port), the binding of the loan port to this API is done by the assembly [app.module.ts](src/app.module.ts) (`LoanModule.register`), the loan module imports nothing from the book module and does not know the book status vocabulary, and the books table is read only by the book module (subsection "Links between modules" of section 2 of [architecture.md](../../../docs/architecture.md)).

Checks (`ensure` in the `transact` block) are preconditions for the sake of a clear error, not guarantees. Guarantees are held by the write: the declarations in `*.record.ts` — the keys `books_pkey`, `loans_pkey`, `loans_one_active_per_book` (partial: the `bookId` key only for an active loan), `book_events_pkey`, `loan_events_pkey` and the write conditions `active`, `activeWithDueAt` for loans and `available` for books; they are enforced by the in-memory store table, the adapter checks nothing by hand. The write use case is `Pipeline.command`, with sections `accept` (`normalize`, `validate`) → `transact` (`load`, `ensure`, then `write`) → `map`; the `after` section (`effect`) exists in the core but has no usages — there are no effects. Writing the subject and writing the event of its journal go in one `transact` block: a failure of either rolls back both. The differences from the question are recorded (D-20): book creation has no `ensure` in `transact` — a repeat immediately hits `books_pkey`; a book has no renewal and no guard of the form "if the current value matched"; a loan has no "available" question.

The read side of loans has the same shape as that of books: the same file kinds, the same use case chain `Pipeline.query`: `accept` → `transact` (`load`, `ensure` in a read-only transaction) → `map`, the same `NOT_FOUND` failure with its own reason, the same page slice `memoryStore.readPage` with a shared limit; only the subject, filters and sort keys differ. The journals of the two modules are the same set of fourteen files with the subject replaced.

### List request

All four lists, `GET /books`, `GET /loans`, `GET /books/:id/events` and `GET /loans/:id/events`, accept one request shape. All fields are required except the filters:

| Field | What it is | Required |
|---|---|---|
| `pageSize` | how many records per page | yes |
| `pageToken` | opaque page token; an empty string means the first page | yes |
| `skip` | how many records to skip; `0` means no skip | yes |
| `sortKey` | a sort key from the closed set of its list: `title`, `author` for books; `issuedAt`, `memberId` for loans; `occurredAt`, `kind` for logs | yes |
| `sortDir` | `asc` or `desc` | yes |
| `author` | book list: exact match on the author | no |
| `search` | book list: substring match on title and author | no |
| `bookId` | loan list: exact match on the book | no |
| `memberId` | loan list: exact match on the member | no |

Logs have no filters in the query string: the parent is set by the path (`bookId` or `loanId` in the read query), and a nonexistent parent gives 404.

An empty value of a required field is the same as a missing field: a `FIELD_REQUIRED` failure; the exception is `pageToken`, where an empty string means the first page. The numbers `pageSize` and `skip` are accepted only in the canonical integer form — `0` or digits without a leading zero: `1e1`, `0x10`, `007`, `-0` and a number with a space give a `WRONG_TYPE` failure, a negative number gives `VALUE_NOT_ALLOWED`. The conversion is done by one function for all list request classes — `toCanonicalInteger` from [canonical-integer.ts](../../packages/transport/http/src/canonical-integer.ts).

Example URLs:

- `GET /books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc&author=Tolkien`
- `GET /loans?pageSize=20&pageToken=&skip=0&sortKey=issuedAt&sortDir=desc&memberId=member-1`
- `GET /loans/{id}/events?pageSize=20&pageToken=&skip=0&sortKey=occurredAt&sortDir=asc`

The response: `{ items, nextPageToken, totalSize }`. On the last page `nextPageToken` is an empty string, not `null`. The token is opaque: the client does not parse it, and when following it sends `skip=0`. The page size limit is one for the whole application — 100 (`PAGINATION.maxPageSize` in [pagination-bounds.ts](../../packages/core/src/pagination-bounds.ts)), a list has no limit of its own; a size outside `1..100` is a `PAGE_SIZE_OUT_OF_BOUNDS` failure.

## Errors

Nine codes are closed by the `AppErrorCode` type; two tables (code → status and code → title) are closed over the same set, so a missing code does not compile.

| Code | Status | Title |
|---|---|---|
| `VALIDATION_FAILED` | 400 | `Validation failed` |
| `NOT_FOUND` | 404 | `Resource not found` |
| `ALREADY_EXISTS` | 409 | `Resource already exists` |
| `FAILED_PRECONDITION` | 400 | `Precondition failed` |
| `ABORTED` | 409 | `Operation aborted` |
| `FORBIDDEN` | 403 | `Operation not permitted` |
| `UNAUTHORIZED` | 401 | `Authentication required` |
| `INTERNAL` | 500 | `Internal server error` |
| `UNAVAILABLE` | 503 | `Service temporarily unavailable` |

`ALREADY_EXISTS` is used when a create is repeated with the same `id` (keys `books_pkey` and `loans_pkey`), `ABORTED` when a renewal race is lost at write time (condition `activeWithDueAt`, "re-read and retry"). `FORBIDDEN`, `UNAUTHORIZED` and `UNAVAILABLE` are declared, but no use case uses them yet.

The error response body has the five RFC 9457 fields: `type`, `status`, `title`, `detail`, `instance`; plus `errors[]` only for field-level rejections (`field`, `code`, `message`). The content type is `application/problem+json`. `type` is `urn:bookhub:error/<reason>`; for an `INTERNAL` failure it is `about:blank` and its `detail` is generic, with no specifics. The `domain` field lives in the error model and is not emitted in the body: the reason is visible in `type`.

A transport rejection means the request was rejected before the use case: no route (404), the body or path could not be parsed, the body is an array (400), the body is larger than 100 KB (413), the body encoding is not supported (415). The status of such a rejection is the transport's own status, not from the code table; `type` is `urn:bookhub:error/<reason>` with reason `ROUTE_NOT_FOUND`, `MALFORMED_REQUEST`, `PAYLOAD_TOO_LARGE` or `UNSUPPORTED_MEDIA_TYPE`; `title` is the standard status phrase (`Not Found`, `Bad Request`, `Payload Too Large`, `Unsupported Media Type`); `detail` is generic; there is no `errors[]`. Any other 4xx rejection keeps its own status and `about:blank`. Any 5xx and any unknown exception produce `500 INTERNAL`, and the filter writes the exception itself to the log through the Nest `Logger`.

Where each check lives:

| Stage | What it checks | Reasons |
|---|---|---|
| edge: the `*.dto-request.ts` class and the global pipe setup | shape only | `WRONG_TYPE`, `FIELD_REQUIRED`, `VALUE_NOT_ALLOWED` |
| `accept` section, `normalize` role: the `*.normalizer.ts` normalizer | checks nothing: trims surrounding whitespace, lowercases identifiers too (`normalizeUuid`), and never rejects; the rules further on measure the normalized value, and that same value is what gets stored | — |
| `accept` section, `validate` role: the schema | meaning: lengths, format, bounds | `LENGTH_OUT_OF_RANGE`, `INVALID_UUID`, `INVALID_FORMAT` |
| page machinery | page size, token and offset | `PAGE_SIZE_OUT_OF_BOUNDS`, `PAGE_TOKEN_INVALID`, `VALUE_NOT_ALLOWED` (field `skip`) |
| `transact` section | state: precondition — `ensure` in the block, guarantee — the write (`write`) in the same block | `NOT_FOUND`, `ALREADY_EXISTS`, `FAILED_PRECONDITION`, `ABORTED` |

The first three steps and the page machinery produce `VALIDATION_FAILED` and status 400. `throw` appears in the project in two places, because the Nest mechanism understands only exceptions: in [http-replier.ts](../../packages/transport/http/src/http-replier.ts) — the controller hands the use case result to the replier in one line, and the replier returns the projection or throws an `AppErrorException`, which `AppErrorFilter` turns into the body; and in the body shape check at the edge in [array-body-pipe.ts](../../packages/transport/http/src/array-body-pipe.ts) — an array body is rejected with `BadRequestException` before `ValidationPipe`, as the transport failure `400 MALFORMED_REQUEST` (D080). `catch` stands only at three boundaries — [main.ts](src/main.ts), [app-error-filter.ts](../../packages/transport/http/src/app-error-filter.ts) and [page-token.ts](../../packages/persistence/memory/src/page-token.ts); `try` without `catch` (`try/finally`) is in [memory-transaction.ts](../../packages/persistence/memory/src/memory-transaction.ts), to restore the snapshot on any outcome. There is no accumulation of failures: the response carries the first failure, but `errors[]` remains an array.

Rejection reasons of a module's own live in `*.constant-error-codes.ts`: for books `BOOK_INVALID`, `BOOK_NOT_FOUND`, `BOOK_ALREADY_EXISTS`, `BOOK_ALREADY_WITHDRAWN`; for loans `LOAN_INVALID`, `LOAN_NOT_FOUND`, `BOOK_NOT_FOUND`, `BOOK_WITHDRAWN`, `BOOK_ALREADY_LOANED`, `LOAN_ALREADY_EXISTS`, `LOAN_ALREADY_RETURNED`, `LOAN_DUE_DATE_MISMATCH`, `LOAN_CHANGED_CONCURRENTLY` (all in the `loan` domain). A collision of a log entry `id` is `INTERNAL`: that `id` is generated by the server.

## Run cases

The list of cases is the test names in [bookhub/apps/library/test/e2e/](test/e2e/), one file per module; they are listed by `npx vitest list --project e2e` from [bookhub/apps/library/](./).

## Catalog of file kinds

The kind is determined by the second-to-last dot-separated element of the file name: `<name>.<kind>.ts`. The only exception is the module file (`*.module.ts`). Files without a compound name part ([main.ts](src/main.ts), [app.ts](src/app.ts)) are not kinds by the rule itself, not by a list of exceptions ([wire-contract.md](../../../docs/wire-contract.md) §12). The catalog counts the files of [bookhub/apps/library/src](src); files of the `@packages/*` packages are not included. Phase 7 produced no new kinds: journals, transitions and actions fit into the existing kinds.

### Write side

| Kind | Layer | What it holds |
|---|---|---|
| `*.command.ts` | `application` | the command is the input of a write use case: a schema built from entity fields (`.pick`) and the type derived from it; for renewal, `.pick` and `.extend` with a `currentDueAt` field carrying the `dueAt` field rule |
| `*.command-handler.ts` | `application` | command handler: a write use case on `Pipeline.command` with sections `accept` → `transact` → `map`; in the `transact` block first `load` and `ensure`, then `write`, in the write transaction; `transact` is required by type; constructor dependencies are in section order: `transaction: Transaction`, read ports, write ports; nothing in the header, contexts are in `*.context.ts` alongside |
| `*.outcome.ts` | `application` | the output of a command handler, one type per subject: the state of the subject after the write; the file is named after the subject |
| `*.repository.ts` | `application`, `infrastructure` | two roles by layer: in `application/ports/` the write port, an interface and its token, with methods returning `Promise<Result<…>>` (`add`, the transitions `markReturned`, `renew`, `markWithdrawn`; log ports have only `add`); in `infrastructure/persistence/repositories/` the adapter, a class with the technology at the start of the file name, which calls `insert` or `update` on the table with the declared condition and returns their `Result` |

### Read side

The read side exists in both modules and has one shape: a read query and a query handler for the questions "get one", "get a list" and "get the journal", with a projection for the subject and for the journal event. In addition, the loan command handler asks about the book through its own narrow read port [loan-book.queries.ts](src/modules/loan/application/ports/loan-book.queries.ts), so the `queries` kind of loans has one more port; this port has no adapter in the loan module — the implementation is provided by the assembly from the public API of books.

| Kind | Layer | What it holds |
|---|---|---|
| `*.query.ts` | `application` | the read query: a schema with read rules and the type derived from it |
| `*.query-handler.ts` | `application` | read query handler: a read use case on `Pipeline.query` with sections `accept` → `transact` → `map`; in the `transact` block only `load` and `ensure`, in a read-only transaction; for the journal first `ensure` "the parent exists", then `load` of the page; constructor dependencies — `transaction: Transaction`, read ports; nothing in the header, contexts are in `*.context.ts` alongside |
| `*.view.ts` | `application` | the read projection |
| `*.queries.ts` | `application`, `infrastructure` | two roles by layer: in `application/ports/` the read port, an interface and its token; its methods are "get one", "get a list" and the existence check `exists…By<Field>`; in `infrastructure/persistence/repositories/` the adapter, a class with the technology at the start of the file name |

### Both sides

| Kind | Layer | What it holds |
|---|---|---|
| `*.context.ts` | `application` | the section contexts of one use case, the file is named after the use case and sits next to it; the first context is the input under its key, the following ones are intersections, each adding what the `load` or `write` role produced |

### Domain, storage, dictionaries

| Kind | Layer | What it holds |
|---|---|---|
| `*.entity.ts` | `domain` | the zod schema of the entity and the `z.infer` type derived from it, the single source of rules; status is an enum (`ACTIVE`, `RETURNED` for a loan; `AVAILABLE`, `WITHDRAWN` for a book); log entities are the same kind |
| `*.normalizer.ts` | `domain` | normalization of entity fields: a field → core primitive table (trimming, plus lowercase for identifiers); pure functions that never reject |
| `*.record.ts` | `infrastructure` | the record shape of one adapter, the name of its table and declarations: the constraints `MEMORY_*_CONSTRAINTS` (primary key `<table>_pkey`, partial `loans_one_active_per_book`) and the write conditions `MEMORY_*_GUARDS` (`active`, `activeWithDueAt`, `available`), each with an error of its own module |
| `*.mapper-persistence.ts` | `infrastructure` | entity to storage record and record to what the adapter returns; only the directions the adapter calls; paired with the adapter |
| `*.constant-sort-keys.ts` | `application` | the closed set of sort keys of its projection |
| `*.constant-sort-columns.ts` | `infrastructure` | the mapping of a sort key to a field |
| `*.constant-error-codes.ts` | `application` | the closed set of rejection reasons of its module and the domain of the module |

### HTTP

| Kind | Layer | What it holds |
|---|---|---|
| `*.dto-request.ts` | `infrastructure` | the class of a request body, path parameters or query string with shape checks; one file per question; for a route with two sources, a pair of classes `<Question>PathDtoRequest` and `<Question>DtoRequest` (actions and logs); a create body starts with the `id` field |
| `*.dto-response.ts` | `infrastructure` | the shape of the response body and of a page |
| `*.mapper-request.ts` | `infrastructure` | wire request to command or read query, only copies fields over |
| `*.mapper-response.ts` | `infrastructure` | use case output to response |
| `*.controller.ts` | `infrastructure` | imports and one class; the route body is one line through the replier |
| `*.constant-routes.ts` | `infrastructure` | the route paths of the module: the collection root, the item template, the child collection `:id/events` and the actions `:id\\:<verb>`, `as const`; the controller takes paths only from here |

### Public API of a module

| Kind | Layer | What it holds |
|---|---|---|
| `*.api.ts` | `api` (module folder) | the interface and token of what the module offers to its neighbors, own types, the only project import is `@packages/core`, imported only by assembly files; one member: an API exists only in a module that has a consumer — books answer loans "does the book exist" (`existsById`) and "is it available" (`existsAvailableById`) |

### Assembly

| Kind | Layer | What it holds |
|---|---|---|
| `*.schema-config.ts` | `bootstrap` | the zod schema of the environment; one member, one schema for the whole application |
| `*.module-config.ts` | `bootstrap` | building the config and providing it through a token; one member, one config |
| `*.constant-token.ts` | `bootstrap` | tokens that have no port of their own; one member: tables are taken from the storage by name, and neither books nor loans have a table token |
| `*.constant-tuning.ts` | `bootstrap`, `application` | constants in code: for the assembly — host, shutdown timeout and the application passport `APP` (application name), for a module — its own numbers in `application/constants/` (the loan period `LOAN_PERIOD`, 14 days); numbers that are the same for the whole application live in the `@packages/*` packages |

## Files outside the kind catalog

`src` files that belong to no kind are modules and entry points; `*.ts` files directly in `test/` are check runners.

Modules and entry points:

- [main.ts](src/main.ts) — process entry point: takes the config, starts the application, listens for `SIGTERM`
- [app.ts](src/app.ts) — builds the Nest application instance from `AppModule` (`NestFactory.create`); the edge pipes and the error filter come from `HttpTransportModule.register(...)` in `AppModule`, so a test run module with a replaced provider gets the same setup without a separate function
- [app.module.ts](src/app.module.ts) — the root module and the only place of links between modules: assembles `AppConfigModule`, the transport connection `HttpTransportModule.register(...)` and the store `MemoryPersistenceModule.register(...)` with the project passport values `PROJECT`, `BookModule` and `LoanModule.register(...)`, where the loans' book port is bound by the factory `(bookApi: BookApi): LoanBookQueries => bookApi` to the public books API `BOOK_API`; the factory type annotations make the compiler check that the shapes match
- [book.module.ts](src/modules/book/book.module.ts) — the book module: binding of the book and book journal ports to adapters, the replier; binding of the public API `BOOK_API` to the book read port and its export, the only export of the module
- [loan.module.ts](src/modules/loan/loan.module.ts) — the loan module, dynamic: `register` accepts from the assembly the source modules and the binding of the external book port; binding of the loan and loan journal ports to adapters, the replier

`test/` files:

- [bookhub/apps/library/test/architecture/](test/architecture/) — permanent samples of violations of ESLint rules and of document links: [layers.test.ts](test/architecture/layers.test.ts) — layer rules by the samples in `cases/layers/<rule>/src/`, [workspace.test.ts](test/architecture/workspace.test.ts) — package boundary bans by the samples in `cases/workspace/<ban>/`; [doc-links.test.ts](test/architecture/doc-links.test.ts) — broken links in documents by the samples in `cases/docs/<sample>/doc.md` via remark-validate-links; the shared linter code is [eslint.ts](test/architecture/support/eslint.ts)
- [bookhub/apps/library/test/contract/](test/contract/) — contract check of the storage ports over the `src` tree: the declared guarantees of the book and loan repositories (keys, partial key, write conditions) and the order of the book and loan logs on a tie in `occurredAt`; the port implementations are provided by [persistence-variant.ts](test/contract/support/persistence-variant.ts) according to `PERSISTENCE`
- [bookhub/apps/library/test/unit/](test/unit/) — unit tests following the `src` tree: schemas and normalizers of books and loans, command use cases on replaced ports
- [bookhub/apps/library/test/e2e/](test/e2e/) — end-to-end checks of the application over the eleven routes via supertest, one file per module (section "Run cases")

## What the project does not have and why

Not unfinished work but the human's decisions on scope, recorded in `.gsd/migration/legacy/planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-CONTEXT.md` and `.gsd/migration/legacy/planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-CONTEXT.md` (the deferred section), and in §8 of [architecture.md](../../../docs/architecture.md):

- **DDD**: value objects, invariants, specifications, a separate type for the domain error, accumulation of failures; the meaning lives in the `validate` role by schema and the `ensure` role in the `transact` block;
- **cursor page**: the container and the versioned token are ready to accept it as a separate member, but only the offset page is built;
- **a second storage adapter, including Postgres**: one adapter per side, in memory; the place for Postgres is ready — `pgRun` with a single `catch`, indexes named from the declarations of `*.record.ts`, `UPDATE … WHERE` built from the write conditions, a retry of the block on database failures, the connection from `AsyncLocalStorage`;
- **AIP-160 filter language**: named filters only — `author` and `search` for books, `bookId` and `memberId` for loans;
- **bookmark signature**: the page token is not signed, the client must not parse it, but it cannot tell a forgery from one issued by the service;
- **request trace in `instance`**: it holds the request path, there is no request id;
- **transports other than HTTP**: no gRPC, no queues, no their repliers;
- **request key table and `Idempotency-Key`**: a repeated create is protected by the client-supplied `id` and the key `<table>_pkey`; the table is needed only if "a repeat must return exactly the same response" becomes a requirement ([wire-contract.md](../../../docs/wire-contract.md) §11);
- **outbox**: the place exists — the event is written in `transact`, sending would go in `after`; it will be built when the first external recipient appears;
- **loan cancellation**: it is a return under another name and gives no new shape;
- **ban on writing off a loaned book**: it requires feedback from books to loans, and that is a cycle between modules; it is recorded as a constraint ([architecture.md](../../../docs/architecture.md) §2) and not worked around — writing off a loaned book goes through;
- **explicit `.commit()`, locking read inside a transaction, an entity assembly section before the write**: added without breaking changes when needed (D-04); there will be no second transaction in a use case — two transactions are two use cases linked by an event (D108);
- **multi-tenancy and roles**: the current constraints are recorded in §8 of [architecture.md](../../../docs/architecture.md) — the scope binding is declared in `*.record.ts`, with no `if` on roles and tenants in adapters;
- **`member` module**: the reader stays a `memberId` string in the command;
- **open remarks of the phase 5 review** unrelated to the contract are handled separately: WR-01 (the `SIGTERM` handler has no error branch on shutdown), IN-01 (the `author` filter compares exactly and case-sensitively, the `search` search is a case-insensitive substring match);
- **file kind specs and a corpus of files with seeded violations**: the subject of the next phases.
