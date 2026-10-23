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

`npx nx run-many -t build lint test` builds all parts with strict `tsc` into their `dist/`, runs ESLint with the part boundary check and the `test` task of each part. `npx nx run @project/library:test` — only the `test` task of the application; before it Nx builds the application and the packages it depends on (`dependsOn` in `bookhub/nx.json`). `pnpm --filter @project/library start` starts the application for manual checking, but only if the `PORT` environment variable is set: without it the application fails deliberately, not substituting a port silently (section 7 of `docs/architecture.md`). The application variables are listed in `bookhub/apps/library/.env.example` — one per field of the `env.schema-config` schema; for a manual start copy it next to it as `.env` (the file does not go into git) and set your own values. `start` reads `.env` if it exists (`node --env-file-if-exists=.env`), but a variable set in the command takes precedence over the file: `PORT=3001 pnpm --filter @project/library start` listens on 3001, whatever is in `.env`. The `smoke` run does not read the file and sets `PORT=0` itself.

The `test` task is a chain of scripts in `bookhub/apps/library/package.json`; it stops at the first script that fails, with a non-zero exit code. Each script also runs separately: `pnpm --filter @project/library <script>`.

1. `check:imports:cases` — permanent samples of import check violations, one directory per rule in `bookhub/apps/library/test/import-cases/` (D086): <!-- generated:passed:library/check-import-cases -->`IMPORT CASES PASSED 12/12`<!-- /generated:passed:library/check-import-cases -->;
2. `check:boundaries:cases` — permanent examples of part boundary violations for `@nx/enforce-module-boundaries`, one directory per prohibition in `bookhub/apps/library/test/boundary-cases/` (D089): <!-- generated:passed:library/check-boundary-cases -->`BOUNDARY CASES PASSED 6/6`<!-- /generated:passed:library/check-boundary-cases -->;
3. `check:workspace` — the Nx part graph, its tags, the task cache and the settings of `bookhub/nx.json` match what is declared in `bookhub/apps/library/test/check-workspace.ts`: <!-- generated:passed:library/check-workspace -->`WORKSPACE PASSED 5 projects 6 edges`<!-- /generated:passed:library/check-workspace -->;
4. `check:docs:paths:cases` and `check:docs:paths` — paths in the project documents are alive (D090), the permanent violation samples are in `bookhub/apps/library/test/doc-path-cases/`;
5. `check:readme:cases` and `check:readme` — the blocks of this README and of the monorepo README `bookhub/README.md` match the generator output (section «README blocks»), permanent examples of violations are in `bookhub/apps/library/test/readme-cases/`;
6. `smoke` — last (D088), in three steps:
   1. import check `check:imports` (`bookhub/apps/library/test/check-imports.ts`, section «Layers and import direction»): <!-- generated:passed:library/check-imports -->`IMPORTS PASSED 115 files`<!-- /generated:passed:library/check-imports -->;
   2. the application machinery test `check:machinery` (`bookhub/apps/library/test/check-machinery.ts`) — the declared guarantees of the book and loan adapters (keys, partial key, write conditions) and the order of the book and loan logs on a tie in `occurredAt` (events of the same millisecond go in insertion order in the requested direction): <!-- generated:passed:library/check-machinery -->`MACHINERY PASSED 9/9`<!-- /generated:passed:library/check-machinery -->;
   3. the run of `bookhub/apps/library/test/smoke.ts`: it starts the application inside the process (no separate port and no network except local HTTP) and goes through <!-- generated:smoke-total -->125<!-- /generated:smoke-total --> cases in a row across eleven routes; the last case runs on a second instance of the application, built through the Nest testing module (`@nestjs/testing`) with a replaced book read port — this checks the `INTERNAL` failure path without test routes in the application itself: <!-- generated:passed:library/smoke -->`SMOKE PASSED 125/125`<!-- /generated:passed:library/smoke -->.

The machinery of the packages themselves is checked by the package `test` task. The in-memory table (`insert`, `update`, declared keys and conditions) and the in-memory transaction (snapshot and restore, queue, nested block; a run deferred from a closed block joins the queue) belong to the memory package, `npx nx run @project/persistence-memory:test`: <!-- generated:passed:persistence-memory/check-machinery -->`MACHINERY PASSED 13/13`<!-- /generated:passed:persistence-memory/check-machinery -->. The pipeline sections (`inspect` rejected, so `transact` does not run; `transact` rejected, so rollback happens and `after` does not run; `after` runs after commit) belong to the core, on a test transaction without the memory package, `npx nx run @project/core:test`: <!-- generated:passed:core/check-pipeline -->`PIPELINE PASSED 3/3`<!-- /generated:passed:core/check-pipeline -->.

Case numbers are assigned by the run and the machinery test themselves, and the expected number of cases is written into them and checked at the end. Any mismatch, a shortfall or excess of cases, and an exception inside the run give a non-zero exit code and the last line `SMOKE FAILED <passed>/<total>` (for the machinery test `MACHINERY FAILED <passed>/<total>`, for the pipeline test `PIPELINE FAILED <passed>/<total>`); the app is closed whatever the outcome.

## README blocks

Numbers, lists and case rows in this README are not written by hand: they are held by blocks between two HTML comment markers — an opening `generated:<name>` and a closing `/generated:<name>`; the markers sit on one line (an inline block) or each on its own line (a multiline block), and the content of the block is produced by the generator `bookhub/apps/library/test/readme-blocks.ts` from the live tree `bookhub/apps/library/src` and the live output of the runners (D079, D090). `pnpm --filter @project/library check:readme` compares the blocks with the generator output and writes nothing: a block that has diverged gives the line `README BLOCK STALE <file> <block>` and a non-zero exit code, and the result is `README BLOCKS PASSED <n> blocks in <m> files`. `pnpm --filter @project/library readme:generate` rewrites the content of the blocks. The generator starts the runners itself, each at most once, so the check does not go green on stale output. Without arguments the generator takes two files — this README and `bookhub/README.md`. The tree blocks are `src-count`, `kind-count`, `kind-file-count`, `outside-count`, `test-count`, `kind-members:<kind>`, `kind-tally`; the parts block is `parts`, the table of monorepo parts from the `package.json` of each part (name, tags of the `nx` field, `description`) and the `depConstraints` of the `@nx/enforce-module-boundaries` rule in `bookhub/eslint.config.mjs`; the output blocks are `passed:<runner>`, `smoke-total`, `smoke-cases:<a>-<b>`; markup errors (`UNKNOWN`, `UNCLOSED`, `RANGE`, `KIND MISSING`, `KIND UNKNOWN`), a part without a description or tags (`README PART INCOMPLETE <path> <field>`) and a failed source (`README SOURCE FAILED`) also give a non-zero code.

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

<!-- generated:smoke-total -->125<!-- /generated:smoke-total --> cases of `pnpm --filter @project/library smoke`, in output order, by route.

`POST /books`:

<!-- generated:smoke-cases:1-10 -->
1. `POST /books x3 201`
2. `POST /books empty body 400`
3. `POST /books wrong types 400`
4. `POST /books extra field 400`
5. `POST /books long title 400`
6. `POST /books blank title 400`
7. `POST /books malformed json 400`
8. `POST /books array body 400`
9. `POST /books body over 100kb 413`
10. `POST /books charset=iso-8859-1 415`
<!-- /generated:smoke-cases:1-10 -->

A route that does not exist:

<!-- generated:smoke-cases:11-11 -->
11. `GET /nope 404`
<!-- /generated:smoke-cases:11-11 -->

`GET /books/:id`:

<!-- generated:smoke-cases:12-15 -->
12. `GET /books/:id 200`
13. `GET /books/:id missing 404`
14. `GET /books/unknown 400`
15. `GET /books/%FF 400`
<!-- /generated:smoke-cases:12-15 -->

`GET /books`:

<!-- generated:smoke-cases:16-42 -->
16. `GET /books 200`
17. `GET /books no match 200`
18. `GET /books?author 200`
19. `GET /books?search 200`
20. `GET /books?sortDir=desc 200`
21. `GET /books first page 200`
22. `GET /books next page 200`
23. `GET /books last page 200`
24. `GET /books?skip 200`
25. `GET /books skip past end 200`
26. `GET /books without pageSize 400`
27. `GET /books?pageSize=empty 400`
28. `GET /books without pageToken 400`
29. `GET /books without skip 400`
30. `GET /books?skip=empty 400`
31. `GET /books without sortKey 400`
32. `GET /books without sortDir 400`
33. `GET /books?pageSize=1e1 400`
34. `GET /books?skip=-1 400`
35. `GET /books?sortKey=unknown 400`
36. `GET /books extra param 400`
37. `GET /books?pageSize=101 400`
38. `GET /books?pageSize=0 400`
39. `GET /books?pageToken=bad 400`
40. `GET /books?pageToken=padded 400`
41. `GET /books?search=long 400`
42. `GET /books?author=empty 400`
<!-- /generated:smoke-cases:16-42 -->

`POST /loans`:

<!-- generated:smoke-cases:43-50 -->
43. `POST /loans 201`
44. `POST /loans again 400`
45. `POST /loans missing book 404`
46. `POST /loans empty body 400`
47. `POST /loans wrong types 400`
48. `POST /loans unknown book id 400`
49. `POST /loans after refusals 201`
50. `POST /loans padded ids 201`
<!-- /generated:smoke-cases:43-50 -->

`GET /loans/:id`:

<!-- generated:smoke-cases:51-53 -->
51. `GET /loans/:id 200`
52. `GET /loans/:id missing 404`
53. `GET /loans/unknown 400`
<!-- /generated:smoke-cases:51-53 -->

`GET /loans`:

<!-- generated:smoke-cases:54-78 -->
54. `GET /loans 200`
55. `GET /loans no match 200`
56. `GET /loans?bookId 200`
57. `GET /loans?memberId 200`
58. `GET /loans?sortDir=desc 200`
59. `GET /loans first page 200`
60. `GET /loans next page 200`
61. `GET /loans last page 200`
62. `GET /loans?skip 200`
63. `GET /loans skip past end 200`
64. `GET /loans without pageSize 400`
65. `GET /loans?pageSize=empty 400`
66. `GET /loans without pageToken 400`
67. `GET /loans without skip 400`
68. `GET /loans?skip=empty 400`
69. `GET /loans without sortKey 400`
70. `GET /loans without sortDir 400`
71. `GET /loans?skip=-1 400`
72. `GET /loans?sortKey=unknown 400`
73. `GET /loans extra param 400`
74. `GET /loans?pageSize=101 400`
75. `GET /loans?pageSize=0 400`
76. `GET /loans?pageToken=bad 400`
77. `GET /loans?memberId=long 400`
78. `GET /loans?bookId=empty 400`
<!-- /generated:smoke-cases:54-78 -->

Normalization on input (a book with surrounding whitespace is created after the loans are read, so the case count of the book list does not change; a loan with surrounding whitespace is created before the loans are read and becomes the third entry of the loan list; an identifier with surrounding whitespace and an uppercase identifier in the path get one case per module):

<!-- generated:smoke-cases:79-85 -->
79. `POST /books padded title 201`
80. `GET /books/:id padded title 200`
81. `GET /books?author padded 200`
82. `GET /books/:id padded id 200`
83. `GET /loans/:id padded id 200`
84. `GET /books/:id upper-case id 200`
85. `GET /loans/:id upper-case id 200`
<!-- /generated:smoke-cases:79-85 -->

`id` from the client on create (no `id`, not a UUID, a repeat of the same `id` gives 409 and the first record after the repeat is untouched), four cases per module:

<!-- generated:smoke-cases:86-94 -->
86. `POST /books without id 400`
87. `POST /books bad id 400`
88. `POST /books same id 409`
89. `GET /books/:id after same id 200`
90. `POST /loans without id 400`
91. `POST /loans bad id 400`
92. `POST /loans same id 409`
93. `GET /loans/:id after same id 200`
94. `POST /loans/:id:return array body 400`
<!-- /generated:smoke-cases:86-94 -->

`POST /loans/:id:return` (the last case: the same book is loaned out again after the return):

<!-- generated:smoke-cases:95-100 -->
95. `POST /loans/:id:return 200`
96. `POST /loans/:id:return again 400`
97. `POST /loans/:id:return missing 404`
98. `POST /loans/:id:return extra field 400`
99. `POST /loans/:id:bogus 404`
100. `POST /loans after return 201`
<!-- /generated:smoke-cases:95-100 -->

`POST /loans/:id:renew`:

<!-- generated:smoke-cases:101-105 -->
101. `POST /loans/:id:renew 200`
102. `POST /loans/:id:renew stale 400`
103. `POST /loans/:id:renew returned 400`
104. `POST /loans/:id:renew without currentDueAt 400`
105. `POST /loans/:id:renew bad currentDueAt 400`
<!-- /generated:smoke-cases:101-105 -->

`GET /loans/:id/events`:

<!-- generated:smoke-cases:106-112 -->
106. `GET /loans/:id/events 200`
107. `GET /loans/:id/events renewed 200`
108. `GET /loans/:id/events first page 200`
109. `GET /loans/:id/events missing 404`
110. `GET /loans/unknown/events 400`
111. `GET /loans/:id/events without pageSize 400`
112. `POST /books/:id:withdraw array body 400`
<!-- /generated:smoke-cases:106-112 -->

`POST /books/:id:withdraw` (`Solaris` is withdrawn, it has no loans; the extra field and the unknown action are on `Neuromancer`; the last two cases are the book after withdrawal and the rejection to loan out a withdrawn book):

<!-- generated:smoke-cases:113-119 -->
113. `POST /books/:id:withdraw 200`
114. `POST /books/:id:withdraw again 400`
115. `POST /books/:id:withdraw missing 404`
116. `POST /books/:id:withdraw extra field 400`
117. `POST /books/:id:bogus 404`
118. `GET /books/:id withdrawn 200`
119. `POST /loans withdrawn book 400`
<!-- /generated:smoke-cases:113-119 -->

`GET /books/:id/events`:

<!-- generated:smoke-cases:120-124 -->
120. `GET /books/:id/events 200`
121. `GET /books/:id/events first page 200`
122. `GET /books/:id/events missing 404`
123. `GET /books/unknown/events 400`
124. `GET /books/:id/events without pageSize 400`
<!-- /generated:smoke-cases:120-124 -->

Storage failure (a second instance of the application, the book read port is replaced in the run):

<!-- generated:smoke-cases:125-125 -->
125. `GET /books/:id storage failure 500`
<!-- /generated:smoke-cases:125-125 -->

## Catalog of file kinds

The kind is determined by the second-to-last dot-separated element of the file name: `<name>.<kind>.ts`. The only exception is the module file (`*.module.ts`). Files without a compound part in the name (`main.ts`, `app.ts`) are not kinds by the rule itself, not by a list of exceptions (`docs/wire-contract.md` §12). The catalog counts the files of `bookhub/apps/library/src`; the files of the `@project/*` packages are not included: kinds — <!-- generated:kind-count -->27<!-- /generated:kind-count -->, kind files — <!-- generated:kind-file-count -->110<!-- /generated:kind-file-count -->. Phase 7 added no new kinds: journals, transitions and actions fit into the existing kinds.

### Write side

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.command.ts` | `application` | command — the input of a write use case: a schema built from entity fields (`.pick`) and the type derived from it; for renewal — `.pick` and `.extend` with the field `currentDueAt` carrying the rule of the field `dueAt` | <!-- generated:kind-members:command -->`bookhub/apps/library/src/modules/book/application/commands/create-book.command.ts`, `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command.ts`, `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command.ts`, `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command.ts`, `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command.ts`<!-- /generated:kind-members:command --> |
| `*.command-handler.ts` | `application` | command handler: a write use case on `Pipeline` with sections `accept` → `inspect` → `transact` → `map`; a command always has `transact`; constructor dependencies are in section order: read ports, `transaction: Transaction`, write ports; nothing in the header, contexts live in a neighboring `*.context.ts` | <!-- generated:kind-members:command-handler -->`bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts`, `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts`, `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts`, `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command-handler.ts`, `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command-handler.ts`<!-- /generated:kind-members:command-handler --> |
| `*.outcome.ts` | `application` | output of a command handler, one type per subject — the state of the subject after the write; the file is named after the subject | <!-- generated:kind-members:outcome -->`bookhub/apps/library/src/modules/book/application/commands/book.outcome.ts`, `bookhub/apps/library/src/modules/loan/application/commands/loan.outcome.ts`<!-- /generated:kind-members:outcome --> |
| `*.repository.ts` | `application`, `infrastructure` | two roles by layer: in `application/ports/` — a write port, an interface and its token, methods return `Promise<Result<…>>` (`add`, transitions `markReturned`, `renew`, `markWithdrawn`; log ports have only `add`); in `infrastructure/persistence/repositories/` — an adapter, a class with the technology at the start of the file name, which calls `insert` or `update` of a table with a declared condition and returns their `Result` | <!-- generated:kind-members:repository -->`bookhub/apps/library/src/modules/book/application/ports/book-event.repository.ts`, `bookhub/apps/library/src/modules/book/application/ports/book.repository.ts`, `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts`, `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`, `bookhub/apps/library/src/modules/loan/application/ports/loan-event.repository.ts`, `bookhub/apps/library/src/modules/loan/application/ports/loan.repository.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`<!-- /generated:kind-members:repository --> |

### Read side

Both modules have a read side, and it has the same shape: a read query and a query handler for the questions "get one", "get a list" and "get a log", with a projection per subject and per log event. In addition, the loan command handler asks about the book through its own narrow read port `loan-book.queries.ts`, so the loans have one more port of the `queries` kind; this port has no adapter in the loan module: the implementation is supplied by the assembly from the public API of books.

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.query.ts` | `application` | read query: a schema with read rules and the type derived from it | <!-- generated:kind-members:query -->`bookhub/apps/library/src/modules/book/application/queries/get-book.query.ts`, `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query.ts`, `bookhub/apps/library/src/modules/book/application/queries/list-books.query.ts`, `bookhub/apps/library/src/modules/loan/application/queries/get-loan.query.ts`, `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query.ts`, `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query.ts`<!-- /generated:kind-members:query --> |
| `*.query-handler.ts` | `application` | read query handler: a read use case on `Pipeline` with sections `accept` → `inspect` → `map`, without `transact`; for a log, `inspect` first runs `ensure` that the parent exists, then `load` of the page; nothing in the header, contexts live in a neighboring `*.context.ts` | <!-- generated:kind-members:query-handler -->`bookhub/apps/library/src/modules/book/application/queries/get-book.query-handler.ts`, `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query-handler.ts`, `bookhub/apps/library/src/modules/book/application/queries/list-books.query-handler.ts`, `bookhub/apps/library/src/modules/loan/application/queries/get-loan.query-handler.ts`, `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query-handler.ts`, `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query-handler.ts`<!-- /generated:kind-members:query-handler --> |
| `*.view.ts` | `application` | read projection | <!-- generated:kind-members:view -->`bookhub/apps/library/src/modules/book/application/queries/book-event.view.ts`, `bookhub/apps/library/src/modules/book/application/queries/book.view.ts`, `bookhub/apps/library/src/modules/loan/application/queries/loan-event.view.ts`, `bookhub/apps/library/src/modules/loan/application/queries/loan.view.ts`<!-- /generated:kind-members:view --> |
| `*.queries.ts` | `application`, `infrastructure` | two roles by layer: in `application/ports/` — a read port, an interface and its token; methods are get one, get a list, and an existence check `exists…By<Field>`; in `infrastructure/persistence/repositories/` — an adapter, a class with the technology at the start of the file name | <!-- generated:kind-members:queries -->`bookhub/apps/library/src/modules/book/application/ports/book-event.queries.ts`, `bookhub/apps/library/src/modules/book/application/ports/book.queries.ts`, `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`, `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`, `bookhub/apps/library/src/modules/loan/application/ports/loan-book.queries.ts`, `bookhub/apps/library/src/modules/loan/application/ports/loan-event.queries.ts`, `bookhub/apps/library/src/modules/loan/application/ports/loan.queries.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`<!-- /generated:kind-members:queries --> |

### Both sides

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.context.ts` | `application` | contexts of the sections of one use case, the file is named after the use case and sits next to it; the first context is the input under its key, the following ones are intersections, each adding what the `load` or `write` role produced | <!-- generated:kind-members:context -->`bookhub/apps/library/src/modules/book/application/commands/create-book.context.ts`, `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.context.ts`, `bookhub/apps/library/src/modules/book/application/queries/get-book.context.ts`, `bookhub/apps/library/src/modules/book/application/queries/list-book-events.context.ts`, `bookhub/apps/library/src/modules/book/application/queries/list-books.context.ts`, `bookhub/apps/library/src/modules/loan/application/commands/create-loan.context.ts`, `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.context.ts`, `bookhub/apps/library/src/modules/loan/application/commands/return-loan.context.ts`, `bookhub/apps/library/src/modules/loan/application/queries/get-loan.context.ts`, `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.context.ts`, `bookhub/apps/library/src/modules/loan/application/queries/list-loans.context.ts`<!-- /generated:kind-members:context --> |

### Domain, storage, dictionaries

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.entity.ts` | `domain` | zod schema of the entity and the `z.infer` type derived from it, the single source of rules; status is an enum (`ACTIVE`, `RETURNED` for a loan; `AVAILABLE`, `WITHDRAWN` for a book); log entities are the same kind | <!-- generated:kind-members:entity -->`bookhub/apps/library/src/modules/book/domain/book-event.entity.ts`, `bookhub/apps/library/src/modules/book/domain/book.entity.ts`, `bookhub/apps/library/src/modules/loan/domain/loan-event.entity.ts`, `bookhub/apps/library/src/modules/loan/domain/loan.entity.ts`<!-- /generated:kind-members:entity --> |
| `*.normalizer.ts` | `domain` | normalization of entity fields: a field → core primitive table — trimming, and for identifiers also lowercasing; pure functions that never fail | <!-- generated:kind-members:normalizer -->`bookhub/apps/library/src/modules/book/domain/book.normalizer.ts`, `bookhub/apps/library/src/modules/loan/domain/loan.normalizer.ts`<!-- /generated:kind-members:normalizer --> |
| `*.record.ts` | `infrastructure` | the record shape of one adapter, the name of its table and declarations: constraints `MEMORY_*_CONSTRAINTS` (primary key `<table>_pkey`, partial `loans_one_active_per_book`) and write conditions `MEMORY_*_GUARDS` (`active`, `activeWithDueAt`, `available`), each with an error of its own module | <!-- generated:kind-members:record -->`bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts`, `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts`<!-- /generated:kind-members:record --> |
| `*.mapper-persistence.ts` | `infrastructure` | entity to storage record and record to what the adapter returns; only the directions the adapter calls; paired with the adapter | <!-- generated:kind-members:mapper-persistence -->`bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts`, `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts`<!-- /generated:kind-members:mapper-persistence --> |
| `*.constant-sort-keys.ts` | `application` | closed set of sort keys for its projection | <!-- generated:kind-members:constant-sort-keys -->`bookhub/apps/library/src/modules/book/application/constants/book-event.constant-sort-keys.ts`, `bookhub/apps/library/src/modules/book/application/constants/book.constant-sort-keys.ts`, `bookhub/apps/library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts`, `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-sort-keys.ts`<!-- /generated:kind-members:constant-sort-keys --> |
| `*.constant-sort-columns.ts` | `infrastructure` | mapping of a sort key to a field | <!-- generated:kind-members:constant-sort-columns -->`bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/memory-book-event.constant-sort-columns.ts`, `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts`<!-- /generated:kind-members:constant-sort-columns --> |
| `*.constant-error-codes.ts` | `application` | closed set of failure reasons of its own module and the domain of the module | <!-- generated:kind-members:constant-error-codes -->`bookhub/apps/library/src/modules/book/application/constants/book.constant-error-codes.ts`, `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-error-codes.ts`<!-- /generated:kind-members:constant-error-codes --> |

### HTTP

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.dto-request.ts` | `infrastructure` | class of the request body, path parameters or query string with shape checks; one file per question; a route with two sources gets a pair of classes `<Question>PathDtoRequest` and `<Question>DtoRequest` (actions and logs); a create body starts with the `id` field | <!-- generated:kind-members:dto-request -->`bookhub/apps/library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts`, `bookhub/apps/library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts`, `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts`, `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts`, `bookhub/apps/library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts`<!-- /generated:kind-members:dto-request --> |
| `*.dto-response.ts` | `infrastructure` | shape of the response body and page | <!-- generated:kind-members:dto-response -->`bookhub/apps/library/src/modules/book/infrastructure/http/dto/book-event.dto-response.ts`, `bookhub/apps/library/src/modules/book/infrastructure/http/dto/book.dto-response.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts`<!-- /generated:kind-members:dto-response --> |
| `*.mapper-request.ts` | `infrastructure` | wire request to a command or a read query, only copies fields over | <!-- generated:kind-members:mapper-request -->`bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts`<!-- /generated:kind-members:mapper-request --> |
| `*.mapper-response.ts` | `infrastructure` | use case output to a response | <!-- generated:kind-members:mapper-response -->`bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts`<!-- /generated:kind-members:mapper-response --> |
| `*.controller.ts` | `infrastructure` | imports and one class; route body is a single line through the replier | <!-- generated:kind-members:controller -->`bookhub/apps/library/src/modules/book/infrastructure/http/book.controller.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts`<!-- /generated:kind-members:controller --> |
| `*.constant-routes.ts` | `infrastructure` | route paths of the module: collection root, item template, child collection `:id/events` and actions `:id\\:<verb>`, `as const`; the controller takes paths only from here | <!-- generated:kind-members:constant-routes -->`bookhub/apps/library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts`, `bookhub/apps/library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts`<!-- /generated:kind-members:constant-routes --> |

### Public API of a module

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.api.ts` | `api` (module folder) | the interface and token of what the module exposes to its neighbors, own types, the only project import is `@project/core`, imported only by the assembly files; one member: only a module that has a consumer has an API — books answer loans «does the book exist» (`existsById`) and «is it available» (`existsAvailableById`) | <!-- generated:kind-members:api -->`bookhub/apps/library/src/modules/book/api/book.api.ts`<!-- /generated:kind-members:api --> |

### Assembly

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.schema-config.ts` | `bootstrap` | zod schema of the environment; one member, a single schema for the whole application | <!-- generated:kind-members:schema-config -->`bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`<!-- /generated:kind-members:schema-config --> |
| `*.module-config.ts` | `bootstrap` | builds the config and provides it through a token; one member, there is a single config | <!-- generated:kind-members:module-config -->`bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts`<!-- /generated:kind-members:module-config --> |
| `*.constant-token.ts` | `bootstrap` | tokens that have no port of their own; one member: tables are taken from the storage by name, and neither books nor loans have a table token | <!-- generated:kind-members:constant-token -->`bookhub/apps/library/src/bootstrap/config/app-config.constant-token.ts`<!-- /generated:kind-members:constant-token --> |
| `*.constant-tuning.ts` | `bootstrap`, `application` | constants in code: for the assembly — the host, the shutdown timeout and the application passport `APP` (the application name), for a module — its own numbers in `application/constants/` (the loan period `LOAN_PERIOD`, 14 days); numbers that are the same for the whole application live in the `@project/*` packages | <!-- generated:kind-members:constant-tuning -->`bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts`, `bookhub/apps/library/src/bootstrap/config/server.constant-tuning.ts`, `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-tuning.ts`<!-- /generated:kind-members:constant-tuning --> |

Tally by kind: <!-- generated:kind-tally -->`command` 5, `command-handler` 5, `outcome` 2, `repository` 8, `query` 6, `query-handler` 6, `view` 4, `queries` 9, `context` 11, `entity` 4, `normalizer` 2, `record` 4, `mapper-persistence` 4, `constant-sort-keys` 4, `constant-sort-columns` 4, `constant-error-codes` 2, `dto-request` 11, `dto-response` 4, `mapper-request` 2, `mapper-response` 2, `controller` 2, `constant-routes` 2, `api` 1, `schema-config` 1, `module-config` 1, `constant-token` 1, `constant-tuning` 3. Total 110 kind files.<!-- /generated:kind-tally -->

## Files outside the kind catalog

<!-- generated:outside-count -->5<!-- /generated:outside-count --> files of `src` belong to no kind — modules and entry points. Plus <!-- generated:test-count -->10<!-- /generated:test-count --> `*.ts` files directly in `test/`: the check runners and the README block generator. Total: <!-- generated:kind-file-count -->110<!-- /generated:kind-file-count --> kind files + <!-- generated:outside-count -->5<!-- /generated:outside-count --> outside the catalog = <!-- generated:src-count -->115<!-- /generated:src-count --> in `src/`.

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
- `bookhub/apps/library/test/check-machinery.ts` — test of the application machinery: the declared guarantees of the book and loan adapters and the order of journals on a tie
- `bookhub/apps/library/test/smoke.ts` — run of the application over eleven routes (section "Run cases")
- `bookhub/apps/library/test/check-doc-paths.ts` — checks that the paths in the project documents are alive (D090)
- `bookhub/apps/library/test/check-doc-path-cases.ts` — runner for the permanent violation samples of the path check: one directory per rule in `bookhub/apps/library/test/doc-path-cases/`
- `bookhub/apps/library/test/readme-blocks.ts` — README block generator and drift check for them (section “README blocks”)
- `bookhub/apps/library/test/check-readme-cases.ts` — runner of the permanent samples of block markup violations: one directory per rule in `bookhub/apps/library/test/readme-cases/`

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
