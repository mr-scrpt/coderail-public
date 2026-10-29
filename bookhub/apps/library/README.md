# @apps/library

The application of the [bookhub/](../../) monorepo and the golden mini-project of the architecture: NestJS 11, TypeScript strict, three storages to choose from — memory, PGlite and Postgres. The subjects live here — books and loans; the shared machinery lives in the `@packages/*` packages (section "Layers and import direction"). The README describes finished code: how the contract was laid onto files. The contract itself is three documents:

- [`docs/architecture.md`](../../../docs/architecture.md) — layers, ports, storage, reads and writes, terminology, the catalog of kinds, configuration, the monorepo layout.
- [`docs/wire-contract.md`](../../../docs/wire-contract.md) — the conversation across the process boundary: request, successful response, error, which check is where.
- [`docs/idempotency.md`](../../../docs/idempotency.md) — repeating the same operation: the operation key `Idempotency-Key`, the `claim` role and the key retention period.

**The project conforms to these documents.** Section 13 of the wire contract is kept as history: it is a list of what had to be done in the code on the day the contract was agreed and what has been done since, not a list of what remains.

## How to build and run

Commands are run from the root of the [bookhub/](../../) monorepo. First, dependencies and a build of all projects with checks:

```
pnpm install --frozen-lockfile
npx nx run-many -t build lint test
```

`npx nx run-many -t build lint test` builds all projects with strict `tsc` into their `dist/`, runs ESLint with the project boundary checks and the `test` task of each project; the `test:postgres` task needs a database with the `native` profile (below). Then the application is started in one of four ways — one per storage, plus the whole application in a container:

```
PERSISTENCE=memory HOST=127.0.0.1 PORT=3000 npx nx run @apps/library:start

PERSISTENCE=pglite PGLITE_DATA_DIR=./.data/pglite npx nx run @apps/library:db:migrate
PERSISTENCE=pglite PGLITE_DATA_DIR=./.data/pglite HOST=127.0.0.1 PORT=3000 npx nx run @apps/library:start

pnpm start:native

pnpm start:isolate
pnpm stop:infra
```

- **Memory** (`PERSISTENCE=memory`) — only the built code is needed; data lives in the process and disappears with it.
- **PGlite** (`PERSISTENCE=pglite`) — Postgres inside the process, data lies in the `PGLITE_DATA_DIR` folder; the path is resolved from the application directory, and the `.data/` folder is not committed to git. Before the first start and after each new migration the folder is prepared by the `db:migrate` task: with unapplied migrations the start refuses and asks to run it. The folder is held by one process: a second process on a busy folder refuses at startup.
- **Postgres with the application as a process on the host** (`PERSISTENCE=postgres`) — the database runs in Docker with the `native` profile, the application as a Node process on the host. Migrations are applied by the one-off `migrate` service under the migration role; `--build` rebuilds the image it takes them from, otherwise a new migration will not reach the database and the start will refuse. `pnpm start:native` brings up the database itself (`start:infra`), builds the application and starts it with the settings from the workspace `.env.native` (`PERSISTENCE`, `HOST`, `PORT` and `DATABASE_URL` under the application role); this is the only entry point for running on the host with Postgres: `.env.native` contains a reference to the password from `.env`, which Nx expands, while `node --env-file` and `pnpm --filter ... start` would leave a literal `${...}` in the string. After a new migration the image for `migrate` is rebuilt by `docker compose --profile native up -d --build`.
- **Entirely in a container** (`pnpm start:isolate`) — the database, migrations and the application in Docker with the `isolate` profile, Compose takes the application settings from `.env.isolate` through `env_file`; only Docker is needed on the host, and the application answers at `127.0.0.1:3000`. `pnpm stop:infra` stops everything, the database data volume stays.

The database role passwords live in the workspace `.env`, the application settings per mode in `.env.native` and `.env.isolate`, with samples [.env.example](../../.env.example), [.env.native.example](../../.env.native.example) and [.env.isolate.example](../../.env.isolate.example); the files themselves are not committed to git. Why there are three storages, what roles the database has and how migrations go is not explained by the README: see [architecture.md](../../../docs/architecture.md) §3 and §7, subsection "Storage and Compose".

The application variables are listed in [.env.example](.env.example) — one per field of the `env.config-schema` schema. The schema has no default values: without `HOST`, `PORT` or `PERSISTENCE`, without `PGLITE_DATA_DIR` for PGlite and without `DATABASE_URL` for Postgres the application deliberately fails instead of silently substituting a value — "Invalid environment" with the `z.prettifyError` text on stderr and exit code 1 (section 7 of [architecture.md](../../../docs/architecture.md), "Startup and shutdown"). For a manual start the sample can be copied next to it as `.env` (the file is not committed to git) and filled with your own values. `start` reads `.env` if it exists (`node --env-file-if-exists=.env`), but a variable set in the command wins over the file: `PORT=3001` in the command listens on 3001, whatever is in `.env`. A start through Nx (`pnpm start:native`) additionally receives the variables of the workspace `.env` and `.env.native`, so `DATABASE_URL` is not written in the command; `pnpm --filter @apps/library start` does not receive them. The end-to-end checks do not read the file: `PORT=0` and `HOST` are set for them by the `e2e` project in [vitest.config.mts](vitest.config.mts).

The `test` task is composed of the tasks `test:unit`, `test:architecture`, `test:memory`, `test:pglite`, `test:postgres` and `test:config` (the `nx.targets` field in [package.json](package.json)); the check levels, their folders and the Nx tasks are the common shape of all projects, [architecture.md](../../../docs/architecture.md) §1, "Layout of checks". Each level task can be run separately — `npx nx run @apps/library:test:pglite` or `npx nx run-many -t test:pglite -p @apps/library`; the project name is written in full because the short `library:test:pglite` is parsed by Nx as the `pglite` configuration of the `test` target.

- `test:unit` — Vitest tests of the domain, command use cases, the environment schema and the key cleanup task in [bookhub/apps/library/test/unit/](test/unit/); use cases are assembled through `new` with replaced ports.
- `test:memory`, `test:pglite` and `test:postgres` — the same contract checks of the storage ports in [bookhub/apps/library/test/contract/](test/contract/) and end-to-end checks of the application in [bookhub/apps/library/test/e2e/](test/e2e/), one task per storage. The storage is set by `PERSISTENCE` in the task script; the port implementations are chosen by it in [persistence-variant.ts](test/contract/support/persistence-variant.ts), the application environment in [app.ts](test/e2e/support/app.ts); without `PERSISTENCE` or with an unknown value the run fails. `test:memory` — `PERSISTENCE=memory`. `test:pglite` — `PERSISTENCE=pglite` and `PGLITE_DATA_DIR=memory://`: the database lives in process memory, there is no folder and no lock on it. `test:postgres` — `PERSISTENCE=postgres`, needs a database with the `native` profile (`docker compose --profile native up -d`): each run goes in its own temporary database under the application role from `DATABASE_URL`, and the run database with grants and migrations is created by the migration role at the `MIGRATION_DATABASE_URL` address ([postgres-run.ts](test/support/postgres-run.ts)); Nx takes both addresses from the workspace `.env`.
- `test:config` — starts the built process as a separate Node process in [bookhub/apps/library/test/config/](test/config/): a wrong setting is rejected before Nest starts, with the `z.prettifyError` text and exit code 1; unapplied migrations, a busy PGlite folder and an unreachable Postgres each give their own text and exit code 1; the `db:migrate` task; the application role has no right to create and drop tables. It depends on the application `build`, and the role checks need the same database with the `native` profile.
- `test:architecture` — permanent violation samples of the ESLint rules as Vitest tests: the standard linter on samples instead of custom runners, and zero violations where they are expected is a failure. Layer rules — one directory per rule in [bookhub/apps/library/test/architecture/cases/layers/](test/architecture/cases/layers/), test [layers.test.ts](test/architecture/layers.test.ts); project boundaries for `@nx/enforce-module-boundaries` — one directory per prohibition in [bookhub/apps/library/test/architecture/cases/workspace/](test/architecture/cases/workspace/), test [workspace.test.ts](test/architecture/workspace.test.ts); broken links in documents for remark-validate-links — one directory per sample in [bookhub/apps/library/test/architecture/cases/docs/](test/architecture/cases/docs/), test [doc-links.test.ts](test/architecture/doc-links.test.ts); import pointers in tests — [test-imports.test.ts](test/architecture/test-imports.test.ts).

The app's `lint` task depends on the `lint:docs` task: remark-validate-links checks that links to repository files in the project documents are alive. A standard tool was chosen over a custom path recognizer: it also checks links to files that are not markdown. A file path in a document is written as a markdown link with a path relative to the document, not as code in backticks. The list of documents is the `lint:docs` script in [package.json](package.json), the configuration is [.remarkrc.mjs](.remarkrc.mjs); `npx nx run @apps/library:lint:docs` runs only that task.

The machinery of the packages themselves is checked by the package's `test` task: for the core and the memory and PGlite packages it is composed of the `test:unit` task — Vitest tests in the package's `test/unit/`, for the Postgres package — of the `test:postgres` task, tests on a live database in `test/postgres/`. The in-memory table (`insert`, `update`, declared keys and conditions), the in-memory transaction (`write` — snapshot and rollback, queue, nested block, a write deferred from a closed block joins the queue; `read` — the same queue without a snapshot, sees only committed data, `read` inside `write` joins it, `write` inside `read` throws an exception), the empty migration list and operation keys — the memory package, `npx nx run @packages/persistence-memory:test`, tests in [bookhub/packages/persistence/memory/test/unit/](../../packages/persistence/memory/test/unit/). The database-backed table (declared keys, partial key, conditions, missing row and undeclared constraint — `INTERNAL`, an untranslatable error is passed on), the transaction (write and rollback, blocks one at a time, nested block, `read` is read-only), the page, migrations, operation keys and the data folder lock (a second holder is refused, an abandoned lock is taken over by the next one, a database in `memory://` takes no lock) — the PGlite package, `npx nx run @packages/persistence-pglite:test`, tests in [bookhub/packages/persistence/pglite/test/unit/](../../packages/persistence/pglite/test/unit/). The same on Postgres, plus what PGlite does not have: retry of the `write` block on serialization conflict and deadlock and `ABORTED` after all attempts, a dropped connection — `UNAVAILABLE` without retry, an unavailable database with no address or password in the text, concurrent `db:migrate` and concurrent `claim` of the same key — the Postgres package, which needs a database with the `native` profile, `npx nx run @packages/persistence-postgres:test`, tests in [bookhub/packages/persistence/postgres/test/postgres/](../../packages/persistence/postgres/test/postgres/). The pipeline sections (for a read, `load` and `ensure` run in one `read` transaction, for a command, `claim`, `load`, `ensure`, `write` and the `map` result run in one `write`; if `ensure` refuses, `write` and `after` do not run; if `transact` refuses, rollback happens and `after` does not run; when the transaction retries the block, all its steps, `claim` included, run again; `after` runs after commit), the `retry` mechanism, and the fingerprint and expiry of the operation key — the core, on a test transaction without a storage package, `npx nx run @packages/core:test`, tests in [bookhub/packages/core/test/unit/](../../packages/core/test/unit/).

The end-to-end checks in [bookhub/apps/library/test/e2e/](test/e2e/) bring up the whole app through `startApp()` ([app.ts](test/e2e/support/app.ts)): environment parsing with the same `envSchema`, `NestFactory.create(AppModule.register(config))` without the `runApp` launcher, then migrations by the same contract as the `db:migrate` task, and `app.init()`; they call it with supertest requests, without a port. Module routes live in the module's file: [book.test.ts](test/e2e/book.test.ts) and [loan.test.ts](test/e2e/loan.test.ts); cases outside modules are in [app.test.ts](test/e2e/app.test.ts). Within a file the cases run in sequence and share data, like an end-to-end use case; the loans file creates the books it needs itself over HTTP. The RFC 9457 failure body is checked by [problem.ts](test/e2e/support/problem.ts). The storage failure case runs on a second app instance, built through the Nest testing module (`@nestjs/testing`) with the book read port replaced, so the `INTERNAL` failure path is checked without test routes in the app itself; the app is closed in `afterAll`.

## Layers and import direction

| Layer | What it contains | Imports | Never imports |
|---|---|---|---|
| `domain` | entities as zod schemas and field normalizers | the `zod` library; of the `@packages/*` packages, only `@packages/core` | `application`, `infrastructure`, `bootstrap` |
| `application` | use cases, inputs, outputs, all ports | `domain`, `@packages/core` | `infrastructure`, `bootstrap`, transport |
| `infrastructure` | adapters: controller, mappers, repositories | `application`, `domain`, `@packages/core`, `@packages/transport-*`, `@packages/persistence-*` | `bootstrap`, a neighboring adapter |
| `bootstrap` | modules, config, server | all layers | no restrictions |

Modules live in `bookhub/apps/library/src/modules/<module>/`: `domain/` (entity, log entity and normalizer); `application/` is split into folders per kind family — `ports/` (write and read ports), `commands/` (command, command handler, contexts of its sections and the write output), `queries/` (read query, handler, contexts of its sections and projection), `config/` (token and assembly of the module config — `*.config-token.ts`, `*.config-module.ts`; today in loans), `constants/` (failure reasons, operation kinds for the operation key, sort keys, module numbers `*.constant-tuning.ts` — today the loan period in loans); `infrastructure/http/` — the controller at the root, `dto/` (request classes and responses), `mappers/` (wire mappers), `constants/` (route paths); `infrastructure/persistence/` — `repositories/` (storage adapters, one set per storage, the technology is at the start of the file name), `mappers/` (persistence mappers), `records/` (record shapes with table declarations), `constants/` (sort columns); `<module>.module.ts` and the `api/` folder (the module's public API: the interface and token of what the module gives to its neighbors; it exists only in a module that has a consumer — today in books) live at the module root. A kind-family folder is named in the plural and appears together with the first file of its kind. The module tree is in [architecture.md](../../../docs/architecture.md) §1.

Shared machinery lives in the monorepo packages: `@packages/core` ([bookhub/packages/core/](../../packages/core/)) — result, error, section pipeline, contracts for the transaction, migrations and operation key, retry mechanism, schema helper, text normalization, page, reason sets; `@packages/bootstrap` ([bookhub/packages/bootstrap/](../../packages/bootstrap/)) — app startup: the `runApp` launcher, the `AppHooks` startup fragments and their composition `composeHooks`, the `defineFailure` failures and the `failureText` text choice, without project packages; `@packages/transport-http` ([bookhub/packages/transport/http/](../../packages/transport/http/)) — the HTTP edge: replayer, filter, error body, conversion of a request number to an integer, operation key header; `@packages/persistence-memory` ([bookhub/packages/persistence/memory/](../../packages/persistence/memory/)) — in-memory storage with tables and declared guarantees, transaction adapter, empty migration runner, table of processed operations, page machinery; `@packages/persistence-pglite` ([bookhub/packages/persistence/pglite/](../../packages/persistence/pglite/)) — PGlite storage via Drizzle: a database in a folder under a lock, the `PGLITE_HOOKS` startup failures, table, transaction, table of processed operations, migration runner, page machinery; `@packages/persistence-postgres` ([bookhub/packages/persistence/postgres/](../../packages/persistence/postgres/)) — Postgres storage via Drizzle: connection pool, the `POSTGRES_HOOKS` startup failures, table, transaction with retry, table of processed operations, migration runner under a lock, page machinery and run databases for checks. The parts of the monorepo, their labels and links are described by the monorepo README [`bookhub/README.md`](../../README.md) (the table of parts, generated from the parts' `package.json` and [eslint.config.mjs](../../eslint.config.mjs)) and by [architecture.md](../../../docs/architecture.md) §1 (the subsections "Monorepo layout [bookhub/](../../)" and "The `@packages/*` packages and the import rule").

`modules/*/domain`, `modules/*/application` and `modules/*/api` take only `@packages/core` from the `@packages/*` packages; `modules/*/infrastructure` also takes `@packages/transport-*`, `@packages/persistence-*` and the project passport `@packages/identity`; `*.module.ts`, [app.hooks.ts](src/app.hooks.ts), [main.ts](src/main.ts), [migrate.ts](src/migrate.ts) and `bootstrap/` may import anything, but a package only through the entry point `@packages/<name>`: the package's `exports` field holds a single entry point, so a deep import fails in both `tsc` and Node. The direction is checked by the `lint` task (eslint-plugin-boundaries and `no-restricted-imports` in [eslint.config.mjs](../../eslint.config.mjs)) across all of `src`: module layers and packages per the table above, an import from another module or from a neighboring adapter is forbidden, a module's `api/` file is imported only by assembly files (importing its own `api/` from a layer of its own module is `api-only-from-module`), `test/` is not covered by the table; each violation is an ESLint error with the rule name at the start of the message; the rules by name are in [architecture.md](../../../docs/architecture.md) §1. The boundaries between parts — which package depends on which — are held by the ESLint rule `@nx/enforce-module-boundaries` in [eslint.config.mjs](../../eslint.config.mjs). Environment variables are read in one place — the `runApp` launcher of the `@packages/bootstrap` package, using the schema [env.config-schema.ts](src/bootstrap/config/env.config-schema.ts); the ready value is handed to the assembly by [app.config-module.ts](src/bootstrap/config/app.config-module.ts).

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

Every command — five `POST` routes — requires the `Idempotency-Key` header, an operation key in the form of a UUID; reads do not require it. A retry of the same delivery with the same key and the same body returns the stored response without a second write, the same key with a different body gives 400 `OPERATION_KEY_REUSED`, a missing key gives the `FIELD_REQUIRED` failure on the `Idempotency-Key` field, a non-UUID gives `INVALID_UUID`. A repeat in the table above is a repeat under a new key: it is a second operation, and the write answers it. The key takes the `claim` role first in the `transact` block, in the same transaction as the write; keys older than the expiry are removed by a scheduled task inside the app process. How it works and why is in [idempotency.md](../../../docs/idempotency.md).

An action on a resource goes through a colon, a child collection through a slash (Google AIP-136, [architecture.md](../../../docs/architecture.md) §6): paths live in `*.constant-routes.ts` (`withdraw: ":id\\:withdraw"`, `events: ":id/events"`), an action answers 200 (`@HttpCode(HttpStatus.OK)`) and validates both the path and the body at the edge: a pair of classes `<Question>PathDtoRequest` and `<Question>DtoRequest`; for `:return` and `:withdraw` the body class is empty, so an extra body field is a `VALUE_NOT_ALLOWED` failure.

The loan creation use case asks four questions, all at the start of the `transact` block, inside the write transaction, and all in one check shape `exists…By<Field>` that answers yes or no on a read port: `existsById` of the loan on [loan.queries.ts](src/modules/loan/application/ports/loan.queries.ts) ("no loan with this `id` exists yet", otherwise 409 `LOAN_ALREADY_EXISTS`), `existsById` and `existsAvailableById` of the book on [loan-book.queries.ts](src/modules/loan/application/ports/loan-book.queries.ts) ("the book exists", otherwise 404 `BOOK_NOT_FOUND`; "the book is available", otherwise 400 `BOOK_WITHDRAWN`), `existsActiveByBookId` on [loan.queries.ts](src/modules/loan/application/ports/loan.queries.ts) ("the book has no active loan", otherwise 400 `BOOK_ALREADY_LOANED`). The status word sits between `exists` and `By` ([architecture.md](../../../docs/architecture.md) §4). The port is declared by whoever needs it (section 2): books expose to loans only the public API [book.api.ts](src/modules/book/api/book.api.ts) (methods `existsById` and `existsAvailableById`, backed by the book read port), the binding of the loan port to this API is done by the assembly [app.module.ts](src/app.module.ts) (`LoanModule.register`), the loan module imports nothing from the book module and does not know the book status vocabulary, and the books table is read only by the book module (subsection "Links between modules" of section 2 of [architecture.md](../../../docs/architecture.md)).

The checks (`ensure` in the `transact` block) are preconditions for a clear error, not guarantees. The guarantees are held by the write: the declarations in `*.record.ts` — the keys `books_pkey`, `loans_pkey`, `loans_one_active_per_book` (partial: the `bookId` key only for an active loan), `book_events_pkey`, `loan_events_pkey` and the write conditions `active`, `activeWithDueAt` for loans and `available` for books; they are enforced by the storage technology — an in-memory table or a unique index and `UPDATE … WHERE` of the database — and the adapter checks nothing by hand ([architecture.md](../../../docs/architecture.md) §3). The write use case is `Pipeline.command`, sections `accept` (`normalize`, `validate`) → `transact` (`claim`, then `load`, `ensure`, then `write`) → `map`; the `after` section (`effect`) exists in the core but has no usages — there are no effects. Writing the subject and writing the event of its journal go in one `transact` block: a failure of either rolls back both. The differences between modules are recorded: book creation has no `ensure` in `transact` — a repeat immediately hits `books_pkey`; the book has no renewal and no "if the current value matched" protection; the loan has no "is available" question.

The read side of loans has the same shape as that of books: the same kinds of files, the same `Pipeline.query` use case chain: `accept` → `transact` (`load`, `ensure` in a read-only transaction) → `map`, the same `NOT_FOUND` failure with its own reason, the same page slice `readPage` of the storage handle with a common limit; only the subject, filters and sort keys differ. The journals of the two modules are the same set of files with the subject replaced.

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

`ALREADY_EXISTS` is used by a repeated creation with the same `id` (keys `books_pkey` and `loans_pkey`), `FAILED_PRECONDITION` — also by the same operation key with a different body (`OPERATION_KEY_REUSED`), `ABORTED` — by a renewal race lost at write time (condition `activeWithDueAt`, "re-read and retry"), and on Postgres also by a block that did not succeed after all retries on a conflict with a neighboring transaction (`TRANSACTION_ABORTED`). `UNAVAILABLE` is given by a lost connection to Postgres (`STORAGE_UNAVAILABLE`). `FORBIDDEN` and `UNAUTHORIZED` are declared, but no use case uses them yet.

The error response body has the five RFC 9457 fields: `type`, `status`, `title`, `detail`, `instance`; plus `errors[]` only for field-level rejections (`field`, `code`, `message`). The content type is `application/problem+json`. `type` is `urn:bookhub:error/<reason>`; for an `INTERNAL` failure it is `about:blank` and its `detail` is generic, with no specifics. The `domain` field lives in the error model and is not emitted in the body: the reason is visible in `type`.

A transport rejection means the request was rejected before the use case: no route (404), the body or path could not be parsed, the body is an array (400), the body is larger than 100 KB (413), the body encoding is not supported (415). The status of such a rejection is the transport's own status, not from the code table; `type` is `urn:bookhub:error/<reason>` with reason `ROUTE_NOT_FOUND`, `MALFORMED_REQUEST`, `PAYLOAD_TOO_LARGE` or `UNSUPPORTED_MEDIA_TYPE`; `title` is the standard status phrase (`Not Found`, `Bad Request`, `Payload Too Large`, `Unsupported Media Type`); `detail` is generic; there is no `errors[]`. Any other 4xx rejection keeps its own status and `about:blank`. Any 5xx and any unknown exception produce `500 INTERNAL`, and the filter writes the exception itself to the log through the Nest `Logger`.

Where each check lives:

| Stage | What it checks | Reasons |
|---|---|---|
| edge: the `*.dto-request.ts` class, the operation key header class and the global pipe setting | the shape only; of the formats, only the UUID in the `Idempotency-Key` header | `WRONG_TYPE`, `FIELD_REQUIRED`, `VALUE_NOT_ALLOWED`; for the header also `INVALID_UUID` |
| `accept` section, `normalize` role: the `*.normalizer.ts` normalizer | checks nothing: trims surrounding whitespace, lowercases identifiers too (`normalizeUuid`), and never rejects; the rules further on measure the normalized value, and that same value is what gets stored | — |
| `accept` section, `validate` role: the schema | meaning: lengths, format, bounds | `LENGTH_OUT_OF_RANGE`, `INVALID_UUID`, `INVALID_FORMAT` |
| page machinery | page size, token and offset | `PAGE_SIZE_OUT_OF_BOUNDS`, `PAGE_TOKEN_INVALID`, `VALUE_NOT_ALLOWED` (field `skip`) |
| `transact` section | state: operation key — `claim`, precondition — `ensure` in the block, guarantee — the write (`write`) in the same block | `NOT_FOUND`, `ALREADY_EXISTS`, `FAILED_PRECONDITION`, `ABORTED` |

The first three steps and the page machinery give `VALIDATION_FAILED` and status 400. In the domain, use cases and adapters there is no `throw`: the result travels as a value. At the edge `throw` appears in two places, because the Nest mechanism understands only exceptions: in [http-replier.ts](../../packages/transport/http/src/http-replier.ts) — the controller hands the use case result to the replier in one line, which returns the projection or throws an `AppErrorException`, which `AppErrorFilter` turns into the body; and in the body shape check at the edge in [array-body-pipe.ts](../../packages/transport/http/src/array-body-pipe.ts) — an array body is rejected with `BadRequestException` before `ValidationPipe`, as a transport failure `400 MALFORMED_REQUEST`: an array is a wrong shape of the whole body, not a field violation, and a Nest pipe can reject only with an exception. `catch` stands only at the boundary with foreign code that throws by nature: [main.ts](src/main.ts) and [migrate.ts](src/migrate.ts) — at process start; [app-error-filter.ts](../../packages/transport/http/src/app-error-filter.ts) — the `catch` method of the Nest filter; `page-token.ts` in each storage package — bookmark parsing; in the database packages — translation of database errors into a value (`pgliteRun`, `postgresRun`), the transaction, opening the handle, the PGlite folder lock and Postgres migrations; the core retry mechanism [retry.ts](../../packages/core/src/retry.ts). The full list with reasons is in [wire-contract.md](../../../docs/wire-contract.md) §9. `try` without `catch` (`try/finally`) is in [memory-transaction.ts](../../packages/persistence/memory/src/memory-transaction.ts), to restore the snapshot on any outcome. There is no accumulation of failures: the response carries the first failure, but `errors[]` remains an array.

Rejection reasons of a module's own live in `*.constant-error-codes.ts`: for books `BOOK_INVALID`, `BOOK_NOT_FOUND`, `BOOK_ALREADY_EXISTS`, `BOOK_ALREADY_WITHDRAWN`; for loans `LOAN_INVALID`, `LOAN_NOT_FOUND`, `BOOK_NOT_FOUND`, `BOOK_WITHDRAWN`, `BOOK_ALREADY_LOANED`, `LOAN_ALREADY_EXISTS`, `LOAN_ALREADY_RETURNED`, `LOAN_DUE_DATE_MISMATCH`, `LOAN_CHANGED_CONCURRENTLY` (all in the `loan` domain). A collision of a log entry `id` is `INTERNAL`: that `id` is generated by the server.

## Run cases

The list of cases is the test names in [bookhub/apps/library/test/e2e/](test/e2e/), one file per module; they are listed by `npx vitest list --project e2e` from [bookhub/apps/library/](./).

## Catalog of file kinds

The kind is determined by the second-to-last dot-separated element of the file name: `<name>.<kind>.ts`. The only exception is the module file (`*.module.ts`). Files without a compound name part ([main.ts](src/main.ts), [migrate.ts](src/migrate.ts)) are not kinds by the rule itself, not by a list of exceptions ([wire-contract.md](../../../docs/wire-contract.md) §12). The catalog counts the files of [bookhub/apps/library/src](src); the files of the `@packages/*` packages are not included.

### Write side

| Kind | Layer | What it holds |
|---|---|---|
| `*.command.ts` | `application` | the command — the input of a write use case: a schema from the entity fields (`.pick`) and `.extend` with the operation key field `operationKey`, the type derived from it; renewal also has the field `currentDueAt` with the rule of the `dueAt` field |
| `*.command-handler.ts` | `application` | command handler: a write use case on `Pipeline.command` with sections `accept` → `transact` → `map`; in the `transact` block first the `claim` of the operation key, then `load` and `ensure`, then `write`, in the write transaction; `transact` is required by type; constructor dependencies in section order: `transaction: Transaction`, `operationKeys: OperationKeys`, read ports, write ports; nothing in the header, contexts are in `*.context.ts` alongside |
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
| `*.record.ts` | `infrastructure` | the record shape of one adapter, its table name and declarations: constraints `MEMORY_*_CONSTRAINTS`, `PGLITE_*_CONSTRAINTS`, `POSTGRES_*_CONSTRAINTS` (primary key `<table>_pkey`, partial `loans_one_active_per_book`) and write conditions `MEMORY_*_GUARDS`, `PGLITE_*_GUARDS`, `POSTGRES_*_GUARDS` (`active`, `activeWithDueAt`, `available`), each with the error of its module; the databases also have a drizzle table with unique indexes of the same names |
| `*.mapper-persistence.ts` | `infrastructure` | entity to storage record and record to what the adapter returns; only the directions the adapter calls; paired with the adapter |
| `*.constant-sort-keys.ts` | `application` | the closed set of sort keys of its projection |
| `*.constant-sort-columns.ts` | `infrastructure` | the mapping of a sort key to a field |
| `*.constant-error-codes.ts` | `application` | the closed set of rejection reasons of its module and the domain of the module |
| `*.constant-operations.ts` | `application` | the closed set of operation kinds of its module for the operation key, one per command: `create-book`, `withdraw-book` for books, `create-loan`, `return-loan`, `renew-loan` for loans ([idempotency.md](../../../docs/idempotency.md) §3) |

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
| `*.config-schema.ts` | `bootstrap` | the zod schema of the environment; one member, one schema for the whole application |
| `*.config-module.ts` | `bootstrap`, `application` | assembling the config and providing it through a token; one member, one config; for a module — in `application/config/`, the loan config is `LOAN_CONFIG` |
| `*.config-token.ts` | `bootstrap`, `application` | the token and type of the config; one member — a slice `ServerConfig` under the symbol `SERVER_CONFIG` or `LoanConfig` under `LOAN_CONFIG` |
| `*.constant-token.ts` | `bootstrap` | tokens that have no port of their own; one member: tables are taken from the storage by name, and neither books nor loans have a table token |
| `*.module-schedule.ts` | `bootstrap` | the scheduled tasks module of the application: `ScheduleModule.forRoot()` and the tasks; one member |
| `*.task-schedule.ts` | `bootstrap` | a scheduled task: a class with a method under `@Interval`; one member — cleanup of operation keys older than the retention period |
| `app.hooks.ts` | `src` root | provisional: the startup assembly point — only `composeHooks` of the system fragments (`SERVER_HOOKS`, `MIGRATE_HOOKS`), with no steps or failures of its own |
| `*.hooks-migrations.ts` | `bootstrap` | provisional: the `AppHooks` fragment of an application system, its steps and failures; one member — `MIGRATIONS_CHECK_HOOKS` and `MIGRATIONS_APPLY_HOOKS` in [bookhub/apps/library/src/bootstrap/migrations/](src/bootstrap/migrations/) |
| `*.error-migrations.ts` | `bootstrap` | provisional: the failure error of an application system; one member — `PendingMigrationsError` |
| `*.constant-tuning.ts` | `bootstrap`, `application` | constants in code: for the assembly — the shutdown timeout, the application passport `APP` (application name) and the migrations folders root `PERSISTENCE_MIGRATIONS_ROOT`, for a module — its own numbers in `application/constants/` (the loan period `LOAN_PERIOD`, 14 days); numbers that are the same for the whole application live in the `@packages/*` packages |

## Files outside the kind catalog

Files of `src` that belong to no kind are modules and entry points; files of `test/` are checks, one folder per level.

Modules and entry points:

- [main.ts](src/main.ts) — process entry point: a single `runApp` declaration with the `envSchema` schema, the `AppModule.register(config)` module, the shutdown timeout `SERVER.shutdownTimeoutMs`, and `hooks: SERVER_HOOKS`; the env check before Nest starts, the refusal on unapplied migrations, shutdown on `SIGTERM` and `SIGINT`, and the failure messages are handled by the launcher with system fragments ([architecture.md](../../../docs/architecture.md) §7, "Startup and shutdown")
- [migrate.ts](src/migrate.ts) — entry point of the `db:migrate` task and the one-off `migrate` service: a single `runApp` declaration with the storage schema `persistenceSchema`, the storage module from the same map as in `AppModule`, no HTTP, and `hooks: MIGRATE_HOOKS` — the one-off task applies unapplied migrations and exits with code 0
- [app.hooks.ts](src/app.hooks.ts) — startup assembly: `SERVER_HOOKS` and `MIGRATE_HOOKS` use `composeHooks` to combine the application migrations fragment (`MIGRATIONS_CHECK_HOOKS` or `MIGRATIONS_APPLY_HOOKS` from [migrations.hooks-migrations.ts](src/bootstrap/migrations/migrations.hooks-migrations.ts): checking for unapplied migrations in the `beforeStart` step of the created application, or applying them in the `work` step) with the failures of the storage packages `PGLITE_HOOKS` and `POSTGRES_HOOKS`; it declares no steps or failures of its own
- [app.module.ts](src/app.module.ts) — the root module and the only place for links between modules: it assembles `AppConfigModule`, the transport binding `HttpTransportModule.register(...)`, and the storage module that `selectPersistence` picks by the `PERSISTENCE` value with the values of the project passport `PROJECT`, `BookModule.register(...)`, `LoanModule.register(...)`, where the loans' book port is bound by the factory `(bookApi: BookApi): LoanBookQueries => bookApi` to the public books API `BOOK_API`, and the scheduled tasks `AppScheduleModule`; the factory's type annotations make the compiler check that the shapes match
- [book.module.ts](src/modules/book/book.module.ts) — the book module, dynamic: `register` takes the chosen storage and gets the adapter set from the `BOOK_PERSISTENCE` map; binding of the book and book log ports to adapters, the replayer; binding of the public API `BOOK_API` to the book read port and its export, the module's only export
- [loan.module.ts](src/modules/loan/loan.module.ts) — the loan module, dynamic: `register` takes the chosen storage, the source modules, and the binding of the external book port; the adapter set comes from the `LOAN_PERSISTENCE` map; binding of the loan and loan log ports to adapters, the replayer

`test/` files:

- [bookhub/apps/library/test/architecture/](test/architecture/) — permanent samples of violations of ESLint rules and of document links: [layers.test.ts](test/architecture/layers.test.ts) — layer rules by the samples in `cases/layers/<rule>/src/`, [workspace.test.ts](test/architecture/workspace.test.ts) — package boundary bans by the samples in `cases/workspace/<ban>/`; [doc-links.test.ts](test/architecture/doc-links.test.ts) — broken links in documents by the samples in `cases/docs/<sample>/doc.md` via remark-validate-links; the shared linter code is [eslint.ts](test/architecture/support/eslint.ts)
- [bookhub/apps/library/test/contract/](test/contract/) — contract check of the storage ports over the `src` tree: the declared guarantees of the book and loan repositories (keys, partial key, write conditions) and the order of the book and loan logs on a tie in `occurredAt`; the port implementations are provided by [persistence-variant.ts](test/contract/support/persistence-variant.ts) according to `PERSISTENCE`
- [bookhub/apps/library/test/unit/](test/unit/) — unit tests over the `src` tree: schemas and normalizers of books and loans, command use cases on substituted ports, the environment schema and the startup failure messages, the cleanup task for operation keys
- [bookhub/apps/library/test/e2e/](test/e2e/) — end-to-end checks of the application over the eleven routes via supertest, one file per module (section "Run cases")
- [bookhub/apps/library/test/config/](test/config/) — launching the built process as a separate Node process: [main.test.ts](test/config/main.test.ts) — configuration and startup failures on each storage, [migrate.test.ts](test/config/migrate.test.ts) — the `db:migrate` task, [postgres-roles.test.ts](test/config/postgres-roles.test.ts) — the application role's privileges in the database
- [bookhub/apps/library/test/support/](test/support/) — shared across levels: the Postgres run databases [postgres-run.ts](test/support/postgres-run.ts)

## What the project does not have and why

These are not unfinished work but the human's decisions on scope; what is deferred in the contract is recorded in §8 of [architecture.md](../../../docs/architecture.md) and §11 of [wire-contract.md](../../../docs/wire-contract.md):

- **DDD**: value objects, invariants, specifications, a separate type for the domain error, accumulation of failures; the meaning lives in the `validate` role by schema and the `ensure` role in the `transact` block;
- **cursor page**: the container and the versioned token are ready to accept it as a separate member, but only the offset page is built;
- **AIP-160 filter language**: named filters only — `author` and `search` for books, `bookId` and `memberId` for loans;
- **bookmark signature**: the page token is not signed, the client must not parse it, but it cannot tell a forgery from one issued by the service;
- **request trace in `instance`**: it holds the request path, there is no request id;
- **transports other than HTTP**: no gRPC, no queues, no replayers for them; the operation key for incoming messages is built together with the broker — the consumer edge puts the message `id` into the command's `operationKey`, the key table is the same ([idempotency.md](../../../docs/idempotency.md));
- **outbox**: the place exists — the event is written in `transact`, sending would go in `after`; it will be built when the first external recipient appears;
- **loan cancellation**: it is a return under another name and gives no new shape;
- **ban on writing off a loaned book**: it requires feedback from books to loans, and that is a cycle between modules; it is recorded as a constraint ([architecture.md](../../../docs/architecture.md) §2) and not worked around — writing off a loaned book goes through;
- **explicit `.commit()`, read with a lock inside a transaction, an entity assembly section before the write**: they can be added without breaking anything when they are needed; a read with a lock is not needed while the guarantee is held by the write, and on Postgres collisions are caught by SERIALIZABLE isolation with a block retry. There will be no second transaction in a use case: the checks and the write run in one transaction, otherwise a block retry would not re-check the conditions on a fresh snapshot; two transactions are two use cases linked by an event;
- **multi-tenancy and roles**: the current constraints are recorded in §8 of [architecture.md](../../../docs/architecture.md) — the scope binding is declared in `*.record.ts`, with no `if` on roles and tenants in adapters;
- **`member` module**: the reader stays a `memberId` string in the command;
- **open code review comments** unrelated to the contract are handled separately: the `author` filter compares exactly and case-sensitively, while the `search` search uses a case-insensitive substring match;
- **file kind specs and a corpus of files with seeded kind violations**: separate work, not yet part of the golden module.
