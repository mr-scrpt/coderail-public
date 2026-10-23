# @project/library

An application of the `bookhub/` monorepo and the golden mini-project of the architecture: NestJS 11, TypeScript strict, in-memory storage. The domain entities live here — books and loans; the shared machinery lives in the `@project/*` packages (section «Layers and import direction»). The README describes the finished code: how the contract maps onto files. The contract itself is two documents:

- [`docs/architecture.md`](../../../docs/architecture.md) — layers, ports, storage, reads and writes, terminology, the catalog of kinds, configuration, the monorepo layout.
- [`docs/wire-contract.md`](../../../docs/wire-contract.md) — the conversation across the process boundary: request, successful response, error, which check is where.

**The project has conformed to both documents since phase 7.** Section 13 of the wire contract is kept as the history of phase 6: it is a list of what that phase closed, not a list of what remains.

## How to build and run

Commands are run from the root of the `bookhub/` monorepo:

```
pnpm install --frozen-lockfile
npx nx run-many -t build lint test
npx nx run @project/library:test
PORT=3000 pnpm --filter @project/library start
```

`npx nx run-many -t build lint test` builds all parts with strict `tsc` into their `dist/`, runs ESLint with the part boundary check, and runs the `test` task of each part. `npx nx run @project/library:test` runs only the `test` task of the application; before it Nx builds the application and the packages it depends on (`dependsOn` in `bookhub/nx.json`). `pnpm --filter @project/library start` starts the application for manual checks, but only if the `PORT` environment variable is set: without it the application fails deliberately instead of silently substituting a port (section 7 of `docs/architecture.md`). The application variables are listed in `bookhub/apps/library/.env.example` — one per field of the `env.schema-config` schema; for a manual start copy it next to itself as `.env` (the file is not committed to git) and set your own values. `start` reads `.env` if it exists (`node --env-file-if-exists=.env`), but a variable set on the command line wins over the file: `PORT=3001 pnpm --filter @project/library start` listens on 3001 whatever `.env` says. End-to-end tests do not read the file: the `e2e` project sets `PORT=0` for them in `bookhub/apps/library/vitest.config.mts`.

The `test` task is composed of the tasks `test:unit`, `test:memory` and `test:legacy` (the `nx.targets` field in `bookhub/apps/library/package.json`). `test:unit` — Vitest tests of the domain and command use cases in `bookhub/apps/library/test/unit/`; use cases are built through `new` with substituted ports. `test:memory` — contract check of the storage ports in `bookhub/apps/library/test/contract/` and end-to-end checks of the application in `bookhub/apps/library/test/e2e/` on the `PERSISTENCE=memory` variant; the variant is chosen by `bookhub/apps/library/test/contract/support/persistence-variant.ts`, and without `PERSISTENCE` or with an unknown value the run fails. `test:legacy` — a chain of scripts from `bookhub/apps/library/package.json`; it stops at the first script that fails, with a non-zero exit code. Each script also runs on its own: `pnpm --filter @project/library <script>`.

1. `check:imports:cases` — permanent violation samples of the import check, one directory per rule in `bookhub/apps/library/test/import-cases/` (D086);
2. `check:boundaries:cases` — permanent violation samples of the part boundaries for `@nx/enforce-module-boundaries`, one directory per prohibition in `bookhub/apps/library/test/boundary-cases/` (D089);
3. `check:workspace` — the Nx graph of parts, their tags, the task cache and the settings of `bookhub/nx.json` match those declared in `bookhub/apps/library/test/check-workspace.ts`;
4. `check:docs:paths:cases` and `check:docs:paths` — paths in the project documents are alive (D090), the permanent violation samples are in `bookhub/apps/library/test/doc-path-cases/`;
5. import check `check:imports` — last (D088): `bookhub/apps/library/test/check-imports.ts`, section “Layers and import direction”.

The machinery of the packages themselves is checked by the package `test` task: it is composed from the `test:unit` task, the Vitest tests in the package `test/unit/`. The in-memory table (`insert`, `update`, declared keys and conditions) and the in-memory transaction (snapshot and rollback, queue, nested block; a run deferred from a closed block is queued) belong to the memory package, `npx nx run @project/persistence-memory:test`, tests in `bookhub/packages/persistence/memory/test/unit/`. The pipeline sections (`inspect` fails, so `transact` does not run; `transact` fails, so rollback happens and `after` does not run; `after` runs after commit) belong to the core, on a test transaction without the memory package, `npx nx run @project/core:test`, tests in `bookhub/packages/core/test/unit/`.

End-to-end checks in `bookhub/apps/library/test/e2e/` bring up the whole application through `createApp()` and `app.init()` (`bookhub/apps/library/test/e2e/support/app.ts`) and call it with supertest requests, without a port. The routes of a module live in the file of that module: `book.test.ts` and `loan.test.ts`; cases outside modules are in `app.test.ts`. Inside a file the cases run one after another and share data, like an end-to-end use case; the loans file creates the books it needs itself over HTTP. The RFC 9457 error body is checked by `bookhub/apps/library/test/e2e/support/problem.ts`. The storage failure case runs on a second instance of the application, built through the Nest testing module (`@nestjs/testing`) with a replaced book read port, so the `INTERNAL` failure path is checked without test routes in the application itself; the application is closed in `afterAll`.

## Layers and import direction

| Layer | What it contains | Imports | Never imports |
|---|---|---|---|
| `domain` | entities as zod schemas and field normalizers | the `zod` library; of the `@project/*` packages, only `@project/core` | `application`, `infrastructure`, `bootstrap` |
| `application` | use cases, inputs, outputs, all ports | `domain`, `@project/core` | `infrastructure`, `bootstrap`, transport |
| `infrastructure` | adapters: controller, mappers, repositories | `application`, `domain`, `@project/core`, `@project/transport-*`, `@project/persistence-*` | `bootstrap`, a neighboring adapter |
| `bootstrap` | modules, config, server | all layers | no restrictions |

Modules live in `bookhub/apps/library/src/modules/<module>/`: `domain/` (the entity, the log entity and the normalizer); `application/` is split into folders by kind family: `ports/` (write and read ports), `commands/` (the command, the command handler, the contexts of its sections and the write output), `queries/` (the read query, the handler, the contexts of its sections and the projection), `constants/` (failure reasons, sort keys, module numbers in `*.constant-tuning.ts`, today the loan period for loans); `infrastructure/http/` holds the controller at the root, `dto/` (request classes and responses), `mappers/` (wire mappers), `constants/` (route paths); `infrastructure/persistence/` holds `repositories/` (storage adapters), `mappers/` (persistence mappers), `records/` (record shapes with table declarations), `constants/` (sort columns); `<module>.module.ts` and the `api/` folder (the public API of the module: the interface and token of what the module exposes to its neighbors; it exists only in a module that has a consumer, today the book module) sit at the module root. A kind family folder is named in the plural and appears together with the first file of its kind. The module tree is in `docs/architecture.md` §1.

Shared machinery lives in the monorepo packages: `@project/core` (`bookhub/packages/core/`) holds the result, the error, the pipeline of sections, the transaction contract, the schema helper, text normalization, the page, and the reason sets; `@project/transport-http` (`bookhub/packages/transport/http/`) is the HTTP edge: the replier, the filter, the error body, and the conversion of a request number to an integer; `@project/persistence-memory` (`bookhub/packages/persistence/memory/`) is the in-memory storage with tables and declared guarantees, the transaction adapter, and the page machinery. The parts of the monorepo, their labels and links are described by the monorepo README [`bookhub/README.md`](../../README.md) (a table of parts generated from the parts' `package.json` files and `bookhub/eslint.config.mjs`) and by `docs/architecture.md` §1 (subsections "Monorepo layout `bookhub/`" and "`@project/*` packages and the import rule").

`modules/*/domain`, `modules/*/application` and `modules/*/api` take only `@project/core` from the `@project/*` packages; `modules/*/infrastructure` additionally takes `@project/transport-*`, `@project/persistence-*` and the project passport `@project/identity`; `*.module.ts`, `app.ts`, `main.ts` and `bootstrap/` may import anything, but a package only through the entry point `@project/<name>` (D085). The direction is checked by `pnpm --filter @project/library check:imports` (`bookhub/apps/library/test/check-imports.ts`) across all of `src`: module layers and packages follow the table above, importing from another module or from a neighboring adapter is forbidden, and a module `api/` file may be imported only by assembly files (importing its own `api/` from a layer of its own module is `api-only-from-module`), while `test/` is not covered by the table; each violation is a line `IMPORT VIOLATION src/<file> -> <import> (<rule>)` and a non-zero exit code; the rules by name are in `docs/architecture.md` §1 (D086). The boundaries between parts, meaning which package depends on which, are enforced by the ESLint rule `@nx/enforce-module-boundaries` in `bookhub/eslint.config.mjs`. Environment variables are read in one place only: `bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts`.

## Eleven routes

| Route | What it does |
|---|---|
| `POST /books` | creates a book with status `AVAILABLE` using the client-supplied `id`; the book and the `CREATED` log event are written in one `transact` block; repeating the same `id` gives 409 `BOOK_ALREADY_EXISTS` from the key `books_pkey` |
| `GET /books/:id` | reads one book through the read port, the read query and the projection |
| `GET /books` | a list with an author filter, search, sorting by a closed set of keys and a token-based page |
| `POST /books/:id:withdraw` | withdraws the book: `inspect` loads it and checks that it is available; `transact` writes the `markWithdrawn` transition under the `available` condition and the `WITHDRAWN` event; a repeat gives 400 `BOOK_ALREADY_WITHDRAWN` |
| `GET /books/:id/events` | the book log as a page: the book exists (otherwise 404), then the `CREATED`, `WITHDRAWN` events by `occurredAt` |
| `POST /loans` | loans a book to a member using the client-supplied `id`: four checks in `inspect`, then the loan with status `ACTIVE` and due date `dueAt` and the `ISSUED` event in one `transact` block |
| `GET /loans/:id` | reads one loan through the read port, the read query and the projection |
| `GET /loans` | a list with filters by book and by member, sorting by a closed set of keys and a token-based page |
| `POST /loans/:id:return` | returns the loan: load it, check that it is active, write `markReturned` under the `active` condition and the `RETURNED` event; a repeat gives 400 `LOAN_ALREADY_RETURNED` |
| `POST /loans/:id:renew` | renews the loan by a period using the due-date echo `currentDueAt`: a mismatch before the write gives 400 `LOAN_DUE_DATE_MISMATCH`, a race on the write under the `activeWithDueAt` condition gives 409 `LOAN_CHANGED_CONCURRENTLY` (`ABORTED`) |
| `GET /loans/:id/events` | the loan log as a page: the loan exists (otherwise 404), then the `ISSUED`, `RETURNED`, `RENEWED` events by `occurredAt` |

An action on a resource goes through a colon, a child collection through a slash (Google AIP-136, `docs/architecture.md` §6): the paths live in `*.constant-routes.ts` (`withdraw: ":id\\:withdraw"`, `events: ":id/events"`), an action responds 200 (`@HttpCode(HttpStatus.OK)`) and validates both the path and the body at the edge: a pair of classes `<Question>PathDtoRequest` and `<Question>DtoRequest`; for `:return` and `:withdraw` the body class is empty, so an extra body field is a `VALUE_NOT_ALLOWED` finding.

The loan creation use case asks four questions, all in the `inspect` section and all in one existence-check shape `exists…By<Field>` with a yes or no answer on the read port: `existsById` of the loan on `loan.queries.ts` ("a loan with this `id` does not exist yet", otherwise 409 `LOAN_ALREADY_EXISTS`), `existsById` and `existsAvailableById` of the book on `loan-book.queries.ts` ("the book exists", otherwise 404 `BOOK_NOT_FOUND`; "the book is available", otherwise 400 `BOOK_WITHDRAWN`), `existsActiveByBookId` on `loan.queries.ts` ("the book has no active loan", otherwise 400 `BOOK_ALREADY_LOANED`). The state word sits between `exists` and `By` (`docs/architecture.md` §4). The port is declared by the one who needs it (section 2): the book module gives loans only the public API `bookhub/apps/library/src/modules/book/api/book.api.ts` (methods `existsById` and `existsAvailableById`, backed by the book read port), the binding of the loan port to this API is done by the assembly `bookhub/apps/library/src/app.module.ts` (`LoanModule.register`), the loan module imports nothing from the book module and does not know the book status vocabulary, and the book table is read only by the book module (subsection "Links between modules" of section 2 of `docs/architecture.md`).

The checks in `inspect` are preconditions for the sake of a clear error, not guarantees. The guarantees are held by the write: the declarations in `*.record.ts` are the keys `books_pkey`, `loans_pkey`, `loans_one_active_per_book` (partial: the `bookId` key applies only to an active loan), `book_events_pkey`, `loan_events_pkey` and the write conditions `active`, `activeWithDueAt` for loans and `available` for books; they are enforced by the in-memory storage table, and the adapter checks nothing by hand. The write use case consists of the sections `accept` (`normalize`, `validate`) → `inspect` (`load`, `ensure`) → `transact` (`write`) → `map`; the `after` section (`effect`) exists in the core but has no usages, since there are no effects. Writing the subject and writing the event of its log happen in one `transact` block: a failure of either rolls back both. The differences from the question are recorded (D-20): book creation has no `inspect`, so a repeat runs straight into `books_pkey`; the book has no renewal and no guard "if the current value matched"; the loan has no "is available" question.

The read side of loans has the same shape as that of books: the same kinds of files, the same use case chain `accept` → `inspect` → `map`, the same `NOT_FOUND` failure with its own reason, the same page slice `memoryStore.readPage` with a shared limit; only the subject, the filters and the sort keys differ. The logs of the two modules are the same set of fourteen files with the subject replaced.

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

An empty value of a required field is the same as a missing field: a `FIELD_REQUIRED` finding; the exception is `pageToken`, where an empty string means the first page. The numbers `pageSize` and `skip` are accepted only in canonical integer notation, `0` or digits without a leading zero: `1e1`, `0x10`, `007`, `-0` and a number with whitespace give `WRONG_TYPE`, and a negative number gives `VALUE_NOT_ALLOWED`. The conversion is done by one function for all list request classes, `toCanonicalInteger` from `bookhub/packages/transport/http/src/canonical-integer.ts`.

Example URLs:

- `GET /books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc&author=Tolkien`
- `GET /loans?pageSize=20&pageToken=&skip=0&sortKey=issuedAt&sortDir=desc&memberId=member-1`
- `GET /loans/{id}/events?pageSize=20&pageToken=&skip=0&sortKey=occurredAt&sortDir=asc`

Response: `{ items, nextPageToken, totalSize }`. On the last page `nextPageToken` is an empty string, not `null`. The token is opaque: the client does not parse it and sends `skip=0` when following it. The page size limit is one for the whole app, 100 (`PAGINATION.maxPageSize` in `bookhub/packages/core/src/pagination-bounds.ts`), and a list has no limit of its own; a size outside `1..100` gives `PAGE_SIZE_OUT_OF_BOUNDS`.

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
| `inspect` and `transact` sections | state: the precondition in `inspect`, the write guarantee in `transact` | `NOT_FOUND`, `ALREADY_EXISTS`, `FAILED_PRECONDITION`, `ABORTED` |

The first three stages and the page machinery yield `VALIDATION_FAILED` and status 400. The project has `throw` in two places, because the Nest mechanism only understands exceptions: in `bookhub/packages/transport/http/src/http-replier.ts`, where the one-line controller hands the use case result to the replier, which returns the projection or throws an `AppErrorException` that `AppErrorFilter` turns into the body; and in the body shape check at the edge in `bookhub/packages/transport/http/src/array-body-pipe.ts`, where an array body is rejected with `BadRequestException` before `ValidationPipe`, as the transport rejection `400 MALFORMED_REQUEST` (D080). `catch` appears only at three boundaries: `main.ts`, `app-error-filter.ts` and `page-token.ts`; `try` without `catch` (`try/finally`) is in `memory-transaction.ts`, to restore the snapshot on any outcome. There is no accumulation of rejections: the response carries the first rejection, but `errors[]` remains an array.

Rejection reasons of a module's own live in `*.constant-error-codes.ts`: for books `BOOK_INVALID`, `BOOK_NOT_FOUND`, `BOOK_ALREADY_EXISTS`, `BOOK_ALREADY_WITHDRAWN`; for loans `LOAN_INVALID`, `LOAN_NOT_FOUND`, `BOOK_NOT_FOUND`, `BOOK_WITHDRAWN`, `BOOK_ALREADY_LOANED`, `LOAN_ALREADY_EXISTS`, `LOAN_ALREADY_RETURNED`, `LOAN_DUE_DATE_MISMATCH`, `LOAN_CHANGED_CONCURRENTLY` (all in the `loan` domain). A collision of a log entry `id` is `INTERNAL`: that `id` is generated by the server.

## Run cases

The list of cases is the test names in `bookhub/apps/library/test/e2e/`, one file per module; `npx vitest list --project e2e` from `bookhub/apps/library/` lists them.

## Catalog of file kinds

The kind is determined by the second-to-last dot-separated element of the file name: `<name>.<kind>.ts`. The only exception is the module file (`*.module.ts`). Files without a compound name part (`main.ts`, `app.ts`) are not a kind by the rule itself, not through an exception list (`docs/wire-contract.md` §12). The catalog covers the files of `bookhub/apps/library/src`; files of the `@project/*` packages are not included. Phase 7 added no new kinds: logs, transitions and actions fit the existing kinds.

### Write side

| Kind | Layer | What it holds |
|---|---|---|
| `*.command.ts` | `application` | the command is the input of a write use case: a schema built from entity fields (`.pick`) and the type derived from it; for renewal, `.pick` and `.extend` with a `currentDueAt` field carrying the `dueAt` field rule |
| `*.command-handler.ts` | `application` | the command handler: a write use case on `Pipeline` with the sections `accept` → `inspect` → `transact` → `map`; a command always has `transact`; constructor dependencies are in section order: read ports, `transaction: Transaction`, write ports; nothing in the header, the contexts are in the neighboring `*.context.ts` |
| `*.outcome.ts` | `application` | the output of a command handler, one type per subject: the state of the subject after the write; the file is named after the subject |
| `*.repository.ts` | `application`, `infrastructure` | two roles by layer: in `application/ports/` the write port, an interface and its token, with methods returning `Promise<Result<…>>` (`add`, the transitions `markReturned`, `renew`, `markWithdrawn`; log ports have only `add`); in `infrastructure/persistence/repositories/` the adapter, a class with the technology at the start of the file name, which calls `insert` or `update` on the table with the declared condition and returns their `Result` |

### Read side

Both modules have a read side, and it has the same shape: a read query and a query handler for the questions "get one", "get a list" and "get a log", with a projection per subject and per log event. In addition, the loan command handler asks about the book through its own narrow read port `loan-book.queries.ts`, so the loans have one more port of the `queries` kind; this port has no adapter in the loan module: the implementation is supplied by the assembly from the public API of books.

| Kind | Layer | What it holds |
|---|---|---|
| `*.query.ts` | `application` | the read query: a schema with read rules and the type derived from it |
| `*.query-handler.ts` | `application` | the read query handler: a read use case on `Pipeline` with the sections `accept` → `inspect` → `map`, without `transact`; for a log, `inspect` first has `ensure` "the parent exists", then `load` of the page; nothing in the header, the contexts are in the neighboring `*.context.ts` |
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
| `*.api.ts` | `api` (module folder) | the interface and token of what the module offers its neighbors, with types of its own, importing from the project only `@project/core`, and imported only by assembly files; one member: only a module that has a consumer has an API — books answer loans "does the book exist" (`existsById`) and "is it available" (`existsAvailableById`) |

### Assembly

| Kind | Layer | What it holds |
|---|---|---|
| `*.schema-config.ts` | `bootstrap` | the zod schema of the environment; one member, one schema for the whole application |
| `*.module-config.ts` | `bootstrap` | building the config and providing it through a token; one member, one config |
| `*.constant-token.ts` | `bootstrap` | tokens that have no port of their own; one member: tables are taken from the storage by name, and neither books nor loans have a table token |
| `*.constant-tuning.ts` | `bootstrap`, `application` | constants in code: for the assembly, the host, the shutdown timeout and the application passport `APP` (the application name); for a module, its own numbers in `application/constants/` (the loan period `LOAN_PERIOD`, 14 days); numbers common to the whole application live in the `@project/*` packages |

## Files outside the kind catalog

`src` files that belong to no kind are modules and entry points; `*.ts` files directly in `test/` are check runners.

Modules and entry points:

- `bookhub/apps/library/src/main.ts` — the process entry point: takes the config, starts the application, listens for `SIGTERM`
- `bookhub/apps/library/src/app.ts` — builds the Nest application instance from `AppModule` (`NestFactory.create`); the edge pipes and the error filter come from `HttpTransportModule.register(...)` in `AppModule`, so a run test module with a substituted provider gets the same setup without a separate function
- `bookhub/apps/library/src/app.module.ts` — the root module and the only place for links between modules: assembles `AppConfigModule`, the transport `HttpTransportModule.register(...)` and the storage `MemoryPersistenceModule.register(...)` with the project passport values `PROJECT`, `BookModule` and `LoanModule.register(...)`, where the book port of loans is bound by the factory `(bookApi: BookApi): LoanBookQueries => bookApi` to the public API of books `BOOK_API`; the factory type annotations make the compiler check that the shapes match
- `bookhub/apps/library/src/modules/book/book.module.ts` — the book module: binds the book and book log ports to adapters, plus the replier; binds the public API `BOOK_API` to the book read port and exports it, the only export of the module
- `bookhub/apps/library/src/modules/loan/loan.module.ts` — the loan module, dynamic: `register` accepts the source modules and the binding of the external book port from the assembly; binds the loan and loan log ports to adapters, plus the replier

`test/` files:

- `bookhub/apps/library/test/check-imports.ts` — checks the direction of imports across the whole `src` (section "Layers and import direction")
- `bookhub/apps/library/test/check-import-cases.ts` — runner for the permanent violation samples of `check-imports`: one directory per rule in `bookhub/apps/library/test/import-cases/`, each with sample files and an `expected.txt` listing the expected violation lines
- `bookhub/apps/library/test/check-boundary-cases.ts` — runner for the permanent violation samples of `@nx/enforce-module-boundaries`: one directory per prohibition in `bookhub/apps/library/test/boundary-cases/`
- `bookhub/apps/library/test/check-workspace.ts` — compares the Nx project graph, tags, task cache and the settings of `bookhub/nx.json` against the declared ones
- `bookhub/apps/library/test/contract/` — contract check of the storage ports over the `src` tree: the declared guarantees of the book and loan repositories (keys, partial key, write conditions) and the order of the book and loan journals on a tie in `occurredAt`; the port implementations come from `bookhub/apps/library/test/contract/support/persistence-variant.ts` by `PERSISTENCE`
- `bookhub/apps/library/test/unit/` — unit tests over the `src` tree: schemas and normalizers of books and loans, command use cases on replaced ports
- `bookhub/apps/library/test/e2e/` — end-to-end checks of the application over eleven routes via supertest, one file per module (section «Run cases»)
- `bookhub/apps/library/test/check-doc-paths.ts` — checks that the paths in the project documents are alive (D090)
- `bookhub/apps/library/test/check-doc-path-cases.ts` — runner for the permanent violation samples of the path check: one directory per rule in `bookhub/apps/library/test/doc-path-cases/`

## What the project does not have and why

Not unfinished work but scope decisions made by the human, recorded in `.gsd/migration/legacy/planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-CONTEXT.md` and `.gsd/migration/legacy/planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-CONTEXT.md` (deferred section), and in §8 of `docs/architecture.md`:

- **DDD**: value objects, invariants, specifications, a separate type for the domain error, accumulation of failures; the meaning lives in the `validate` role by schema and in the `inspect` section;
- **cursor page**: the container and the versioned token are ready to accept it as a separate member, but only the offset page is built;
- **a second storage adapter, including Postgres**: one adapter per side, in memory; the place for Postgres is ready — `pgRun` with a single `catch`, indexes named from the declarations of `*.record.ts`, `UPDATE … WHERE` built from the write conditions, a retry of the block on database failures, the connection from `AsyncLocalStorage`;
- **AIP-160 filter language**: named filters only — `author` and `search` for books, `bookId` and `memberId` for loans;
- **bookmark signature**: the page token is not signed, the client must not parse it, but it cannot tell a forgery from one issued by the service;
- **request trace in `instance`**: it holds the request path, there is no request id;
- **transports other than HTTP**: no gRPC, no queues, no their repliers;
- **request key table and `Idempotency-Key`**: a repeated create is protected by the client `id` and the `<table>_pkey` key; the table is needed only if "a repeat must return exactly the same response" becomes a requirement (`docs/wire-contract.md` §11);
- **outbox**: the place exists — the event is written in `transact`, sending would go in `after`; it will be built when the first external recipient appears;
- **loan cancellation**: it is a return under another name and gives no new shape;
- **ban on writing off a loaned book**: requires feedback from books to loans, which is a cycle between modules; recorded as a constraint (`docs/architecture.md` §2), not worked around — writing off a loaned book goes through;
- **a second transaction in one use case, an explicit `.commit()`, a locking read inside a transaction, an entity assembly section before the write**: they can be added without breaking anything when needed (D-04);
- **multitenancy and roles**: the current constraints are recorded in §8 of `docs/architecture.md` — the scope binding is declared in `*.record.ts`, with no `if` on roles and tenants in the adapters;
- **`member` module**: the reader stays a `memberId` string in the command;
- **open remarks of the phase 5 review** unrelated to the contract are handled separately: WR-01 (the `SIGTERM` handler has no error branch on shutdown), IN-01 (the `author` filter compares exactly and case-sensitively, the `search` search is a case-insensitive substring match);
- **file kind specs and a corpus of files with seeded violations**: the subject of the next phases.
