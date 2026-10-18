# nest-library

A golden mini-project of the architecture: NestJS 11, TypeScript strict, in-memory storage. The README describes finished code: how the contract was laid onto files. The contract itself is two documents:

- [`docs/architecture.md`](../docs/architecture.md) — layers, ports, storage, reads and writes, terminology, the catalog of kinds, configuration.
- [`docs/wire-contract.md`](../docs/wire-contract.md) — the conversation across the process boundary: request, successful response, error, which check happens where.

**The project conforms to both documents as of phase 6.** Section 13 of the wire contract is kept as history: it is a list of what the phase closed, not a list of what remains.

## How to build and run

```
npm ci
npm run build
npm run smoke
npm start
```

`npm run build` compiles the project with strict `tsc` into `dist/`. `npm run smoke` first runs the import check (`npm run check:imports`, section “Layers and import direction”) and on a violation exits with a non-zero code without starting the application; then it starts the application inside the process (no separate port and no network except local HTTP) and goes through eighty-five cases in a row over six routes; the last case runs on a second application instance, built through the Nest testing module (`@nestjs/testing`) with a replaced book read port — this checks the `INTERNAL` failure path without test routes in the application itself. The case numbers are assigned by the run itself, and the expected number of cases is recorded in the run and checked at the end. On a full match the last line is `SMOKE PASSED 85/85`; any mismatch, shortfall or excess of cases and any exception inside the run gives a non-zero exit code and the last line `SMOKE FAILED <passed>/85`; the application is closed in any outcome. `npm start` starts the application for manual checking, but only if the `PORT` environment variable is set: without it the application fails deliberately instead of silently substituting a port (section 7 of `docs/architecture.md`). Example: `PORT=3000 npm start`.

## Layers and import direction

| Layer | What it contains | Imports | Never imports |
|---|---|---|---|
| `domain` | entities as zod schemas | the `zod` library; from the project only `shared/kernel` | `application`, `infrastructure`, `bootstrap` |
| `application` | use cases, inputs, outputs, all ports | `domain`, `shared/kernel` | `infrastructure`, `bootstrap`, transport |
| `infrastructure` | adapters: controller, mappers, repositories | `application`, `domain`, `shared/kernel`, `shared/infrastructure` | `bootstrap`, a neighboring adapter |
| `bootstrap` | config, server | all layers | no prohibitions |

Modules live in `nest-library/src/modules/<module>/`: `domain/` (the entity and its normalizer); `application/` is split into folders of kind families — `ports/` (write and read ports), `commands/` (the command, the command handler, the contexts of its steps and the write outcome), `queries/` (the read query, the handler, the contexts of its steps and the view), `constants/` (failure reasons, sort keys); `infrastructure/http/` — the controller in the root, `dto/` (request classes and responses), `mappers/` (wire mappers), `constants/` (route paths); `infrastructure/persistence/` — `repositories/` (storage adapters), `mappers/` (persistence mappers), `records/` (record shapes), `constants/` (sort columns); `<module>.module.ts` and the `api/` folder (the public API of the module: the interface and token of what the module gives to its neighbors; only a module that has a consumer has it — today that is book) sit in the module root. A kind family folder is named in the plural and appears together with the first file of its kind. The module tree is in `docs/architecture.md` §1.

Shared machinery lives in `nest-library/src/shared/` and is split into layers the same way as the modules (rule D-16):

| Directory | What it contains | What it imports |
|---|---|---|
| `shared/kernel/` | result, error, pipeline, schema helper, text normalization, page, sets of reasons | nothing from the project; from packages only `zod`; no Nest, no HTTP, no storage |
| `shared/infrastructure/` | replayer, filter, error body, conversion of a request number to an integer, page token, in-memory storage | only `shared/kernel` |

`modules/*/application` imports only `shared/kernel` from the shared layer; `modules/*/infrastructure` imports `shared/kernel` and `shared/infrastructure`; `modules/*/api` imports only `shared/kernel`. The direction in both tables is checked by `npm run check:imports` (`nest-library/test/check-imports.ts`) across the whole `src`: module layers and `shared` per the tables above; importing from another module or from a neighboring adapter is forbidden; a module's `api/` file may be imported only by assembly files (importing its own `api/` from a layer of its own module is `api-only-from-module`); `*.module.ts`, `app.ts`, `main.ts` and `bootstrap/` are unrestricted; `test/` is not covered by the tables; each violation is a line "file -> import (rule)" and a non-zero exit code; `npm run smoke` runs the check first. Environment variables are read in one place only — `nest-library/src/bootstrap/config/app-config.module-config.ts`.

## Six routes

| Route | What it does |
|---|---|
| `POST /books` | creates a book through a narrow write port |
| `GET /books/:id` | reads one book through the read port, the read query and the projection |
| `GET /books` | a list with an author filter, search, sorting by a closed set of keys and a token-based page |
| `POST /loans` | loans a book to a member: two own loan read ports answer whether the book exists (`existsById`; the implementation of this port comes from the assembly out of the public API of book) and whether it is already loaned (`existsByBookId`); the loan write port only adds a loan |
| `GET /loans/:id` | reads one loan through the read port, the read query and the projection |
| `GET /loans` | a list with filters by book and by member, sorting by a closed set of keys and a token-based page |

Both questions of the loan use case, whether the book exists and whether it is already on loan, are existence checks, and both are solved the same way: an `existsBy<Field>` method answering yes or no on its own read port of the `loan` module: `existsById` on `loan-book.queries.ts`, `existsByBookId` on `loan.queries.ts` (the third shape of a read port method, section 4 of `docs/architecture.md`). The write ports of both modules hold only `add`. The port is declared by whoever needs it (section 2): books give loans only the public API `nest-library/src/modules/book/api/book.api.ts` (the `existsById` method, backed by the book read port), the binding of the loan port to this API is done by the assembly `nest-library/src/app.module.ts` (`LoanModule.register`), the loan module imports nothing from the book module, and only the book module reads the books table (subsection "Links between modules" of section 2 of `docs/architecture.md`). Lending the same book again is a `FAILED_PRECONDITION` refusal, response 400.

The read side of loans has the same shape as that of books (decision of the human, 2026-10-14): the same kinds of files, the same use case chain, the same `NOT_FOUND` refusal with its own reason `LOAN_NOT_FOUND`, the same `readOffsetPage` page slice with a shared limit; only the subject, the filters and the sort keys differ.

### List request

Both lists, `GET /books` and `GET /loans`, accept one request shape. All fields are required except the filters:

| Field | What it is | Required |
|---|---|---|
| `pageSize` | how many records per page | yes |
| `pageToken` | opaque page token; an empty string means the first page | yes |
| `skip` | how many records to skip; `0` means no skip | yes |
| `sortKey` | sort key from the closed set of its own list: `title`, `author` for books; `issuedAt`, `memberId` for loans | yes |
| `sortDir` | `asc` or `desc` | yes |
| `author` | book list: exact match on the author | no |
| `search` | book list: substring match on title and author | no |
| `bookId` | loan list: exact match on the book | no |
| `memberId` | loan list: exact match on the member | no |

An empty value of a required field is the same as a missing field: a `FIELD_REQUIRED` failure; the exception is `pageToken`, where an empty string means the first page. The numbers `pageSize` and `skip` are accepted only in the canonical integer notation, `0` or digits without a leading zero: `1e1`, `0x10`, `007`, `-0` and a number with a space give a `WRONG_TYPE` failure, a negative number gives `VALUE_NOT_ALLOWED`. The conversion is done by one function for both list request classes, `toCanonicalInteger` from `nest-library/src/shared/infrastructure/http/canonical-integer.ts`.

Example URLs:

- `GET /books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc&author=Tolkien`
- `GET /loans?pageSize=20&pageToken=&skip=0&sortKey=issuedAt&sortDir=desc&memberId=member-1`

The response: `{ items, nextPageToken, totalSize }`. On the last page `nextPageToken` is an empty string, not `null`. The token is opaque: the client does not parse it, and when following it sends `skip=0`. There is one page size limit for the whole application — 100 (`PAGINATION.maxPageSize` in `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts`), a list has no limit of its own; a size outside `1..100` is the failure `PAGE_SIZE_OUT_OF_BOUNDS`.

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

`ALREADY_EXISTS`, `ABORTED`, `FORBIDDEN`, `UNAUTHORIZED` and `UNAVAILABLE` are declared, but no use case uses them yet.

The body of an error response has the five RFC 9457 fields: `type`, `status`, `title`, `detail`, `instance`; plus `errors[]` only for field failures (`field`, `code`, `message`). The content type is `application/problem+json`. `type` is `urn:nest-library:error/<reason>`, for the `INTERNAL` fault it is `about:blank`, and its `detail` is generic, with no details. The `domain` field lives in the error model and is not put into the body: the reason is visible in `type`.

A transport failure means the request is rejected before the use case: no route (404), the body or path could not be parsed (400), the body is larger than 100 KB (413), the body encoding is not supported (415). The status of such a failure is the transport's own status, not one from the code table; `type` is `urn:nest-library:error/<reason>` with the reason `ROUTE_NOT_FOUND`, `MALFORMED_REQUEST`, `PAYLOAD_TOO_LARGE` or `UNSUPPORTED_MEDIA_TYPE`; `title` is the standard status phrase (`Not Found`, `Bad Request`, `Payload Too Large`, `Unsupported Media Type`); `detail` is generic; there is no `errors[]`. Any other 4xx failure has its own status and `about:blank`. Any 5xx and any unknown exception give `500 INTERNAL`, and the filter writes the exception itself to the log through the Nest `Logger`.

Where each check lives; both steps give `VALIDATION_FAILED` and status 400:

| Stage | What it checks | Reasons |
|---|---|---|
| edge: the `*.dto-request.ts` class and the global pipe setup | shape only | `WRONG_TYPE`, `FIELD_REQUIRED`, `VALUE_NOT_ALLOWED` |
| use case, `normalize` role: normalizer `*.normalizer.ts` | checks nothing: trims whitespace at the edges, and for identifiers also lowercases them (`normalizeUuid`), and never fails; the rules further on measure the normalized value, and that same value is what gets stored | — |
| schema at the `validate` step of the use case | meaning: lengths, format, bounds | `LENGTH_OUT_OF_RANGE`, `INVALID_UUID`, `INVALID_FORMAT` |
| page machinery | page size, token and offset | `PAGE_SIZE_OUT_OF_BOUNDS`, `PAGE_TOKEN_INVALID`, `VALUE_NOT_ALLOWED` (field `skip`) |
| use case steps | state | `NOT_FOUND`, `FAILED_PRECONDITION` |

The only `throw` in the project is in `nest-library/src/shared/infrastructure/http/http-replier.ts`: the controller hands the use case result to the replier in one line, and the replier returns the projection or throws an `AppErrorException`, which `AppErrorFilter` turns into the body. Failures are not accumulated: the response carries the first failure, but `errors[]` remains an array.

The failure reasons of a module live in `*.constant-error-codes.ts`: for books `BOOK_INVALID`, `BOOK_NOT_FOUND`, for loans `LOAN_INVALID`, `LOAN_NOT_FOUND`, `BOOK_NOT_FOUND` (domain `loan`), `BOOK_ALREADY_LOANED`.

## Run cases

The eighty-five cases of `npm run smoke`, in output order, by route.

`POST /books`:

1. `POST /books x3 201`
2. `POST /books empty body 400`
3. `POST /books wrong types 400`
4. `POST /books extra field 400`
5. `POST /books long title 400`
6. `POST /books blank title 400`
7. `POST /books malformed json 400`
8. `POST /books body over 100kb 413`
9. `POST /books charset=iso-8859-1 415`

A route that does not exist:

10. `GET /nope 404`

`GET /books/:id`:

11. `GET /books/:id 200`
12. `GET /books/:id missing 404`
13. `GET /books/unknown 400`
14. `GET /books/%FF 400`

`GET /books`:

15. `GET /books 200`
16. `GET /books no match 200`
17. `GET /books?author 200`
18. `GET /books?search 200`
19. `GET /books?sortDir=desc 200`
20. `GET /books first page 200`
21. `GET /books next page 200`
22. `GET /books last page 200`
23. `GET /books?skip 200`
24. `GET /books skip past end 200`
25. `GET /books without pageSize 400`
26. `GET /books?pageSize=empty 400`
27. `GET /books without pageToken 400`
28. `GET /books without skip 400`
29. `GET /books?skip=empty 400`
30. `GET /books without sortKey 400`
31. `GET /books without sortDir 400`
32. `GET /books?pageSize=1e1 400`
33. `GET /books?skip=-1 400`
34. `GET /books?sortKey=unknown 400`
35. `GET /books extra param 400`
36. `GET /books?pageSize=101 400`
37. `GET /books?pageSize=0 400`
38. `GET /books?pageToken=bad 400`
39. `GET /books?pageToken=padded 400`
40. `GET /books?search=long 400`
41. `GET /books?author=empty 400`

`POST /loans`:

42. `POST /loans 201`
43. `POST /loans again 400`
44. `POST /loans missing book 404`
45. `POST /loans empty body 400`
46. `POST /loans wrong types 400`
47. `POST /loans unknown book id 400`
48. `POST /loans after refusals 201`
49. `POST /loans padded ids 201`

`GET /loans/:id`:

50. `GET /loans/:id 200`
51. `GET /loans/:id missing 404`
52. `GET /loans/unknown 400`

`GET /loans`:

53. `GET /loans 200`
54. `GET /loans no match 200`
55. `GET /loans?bookId 200`
56. `GET /loans?memberId 200`
57. `GET /loans?sortDir=desc 200`
58. `GET /loans first page 200`
59. `GET /loans next page 200`
60. `GET /loans last page 200`
61. `GET /loans?skip 200`
62. `GET /loans skip past end 200`
63. `GET /loans without pageSize 400`
64. `GET /loans?pageSize=empty 400`
65. `GET /loans without pageToken 400`
66. `GET /loans without skip 400`
67. `GET /loans?skip=empty 400`
68. `GET /loans without sortKey 400`
69. `GET /loans without sortDir 400`
70. `GET /loans?skip=-1 400`
71. `GET /loans?sortKey=unknown 400`
72. `GET /loans extra param 400`
73. `GET /loans?pageSize=101 400`
74. `GET /loans?pageSize=0 400`
75. `GET /loans?pageToken=bad 400`
76. `GET /loans?memberId=long 400`
77. `GET /loans?bookId=empty 400`

Normalization on input (a book with surrounding spaces is created after the loans are read, so as not to change the case count of the book list; a loan with surrounding spaces is case 49, before the loans are read, the third entry of the loan list; an identifier with surrounding spaces in the path is cases 81 and 82, one per module; an identifier in uppercase in the path is cases 83 and 84, one per module):

78. `POST /books padded title 201`
79. `GET /books/:id padded title 200`
80. `GET /books?author padded 200`
81. `GET /books/:id padded id 200`
82. `GET /loans/:id padded id 200`
83. `GET /books/:id upper-case id 200`
84. `GET /loans/:id upper-case id 200`

Storage failure (a second instance of the application, the book read port is replaced in the run):

85. `GET /books/:id storage failure 500`

## Catalog of the twenty-seven file kinds

The kind is determined by the second-to-last dot-separated element of the file name: `<name>.<kind>.ts`. The only exception is the module file (`*.module.ts`). Files of the shared machinery have no such name part at all, so they are not a kind by the rule itself, not by a list of exceptions (`docs/wire-contract.md` §12).

### Write side

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.command.ts` | `application` | input of a write use case: a schema made of entity fields and the type derived from it | `nest-library/src/modules/book/application/commands/create-book.command.ts`, `nest-library/src/modules/loan/application/commands/create-loan.command.ts` |
| `*.command-handler.ts` | `application` | command handler: a write use case on `Pipeline`: `normalize`, `validate`, steps, `map`; nothing in the header, step contexts live in `*.context.ts` alongside | `nest-library/src/modules/book/application/commands/create-book.command-handler.ts`, `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts` |
| `*.outcome.ts` | `application` | output of a command handler, the file is named after the subject | `nest-library/src/modules/book/application/commands/book.outcome.ts`, `nest-library/src/modules/loan/application/commands/loan.outcome.ts` |
| `*.repository.ts` | `application`, `infrastructure` | two roles by layer: in `application/ports/` the write port, an interface and its token; in `infrastructure/persistence/repositories/` the adapter, a class with the technology at the start of the file name | `nest-library/src/modules/book/application/ports/book.repository.ts`, `nest-library/src/modules/loan/application/ports/loan.repository.ts`, `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`, `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts` |

### Read side

Both modules have a read side and it has one shape: a read query and a query handler for the questions "get one" and "get a list", with one projection per module. In addition, the loan command handler asks whether the book exists through its own narrow read port `loan-book.queries.ts`, so the loans module has one more port of the `queries` kind; this port has no adapter in the loans module, the implementation is provided by the assembly from the public API of books.

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.query.ts` | `application` | read query: a schema with read rules and the type derived from it | `nest-library/src/modules/book/application/queries/get-book.query.ts`, `nest-library/src/modules/book/application/queries/list-books.query.ts`, `nest-library/src/modules/loan/application/queries/get-loan.query.ts`, `nest-library/src/modules/loan/application/queries/list-loans.query.ts` |
| `*.query-handler.ts` | `application` | read query handler: a read use case on `Pipeline`: `normalize`, `validate`, steps, `map`; nothing in the header, step contexts live in `*.context.ts` alongside | `nest-library/src/modules/book/application/queries/get-book.query-handler.ts`, `nest-library/src/modules/book/application/queries/list-books.query-handler.ts`, `nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts`, `nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts` |
| `*.view.ts` | `application` | read projection | `nest-library/src/modules/book/application/queries/book.view.ts`, `nest-library/src/modules/loan/application/queries/loan.view.ts` |
| `*.queries.ts` | `application`, `infrastructure` | two roles by layer: in `application/ports/` the read port, an interface and its token; in `infrastructure/persistence/repositories/` the adapter, a class with the technology at the start of the file name | `nest-library/src/modules/book/application/ports/book.queries.ts`, `nest-library/src/modules/loan/application/ports/loan-book.queries.ts`, `nest-library/src/modules/loan/application/ports/loan.queries.ts`, `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`, `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts` |

### Both sides

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.context.ts` | `application` | step contexts of one use case, the file is named after the use case and lives next to it; the first context is the input under its key, the following ones are intersections | `nest-library/src/modules/book/application/commands/create-book.context.ts`, `nest-library/src/modules/loan/application/commands/create-loan.context.ts`, `nest-library/src/modules/book/application/queries/get-book.context.ts`, `nest-library/src/modules/book/application/queries/list-books.context.ts`, `nest-library/src/modules/loan/application/queries/get-loan.context.ts`, `nest-library/src/modules/loan/application/queries/list-loans.context.ts` |

### Domain, storage, dictionaries

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.entity.ts` | `domain` | the zod schema of the entity and the `z.infer` type derived from it, the single source of rules | `nest-library/src/modules/book/domain/book.entity.ts`, `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `*.normalizer.ts` | `domain` | normalization of entity fields: a field → kernel primitive table, trimming, and for identifiers also lowercase; pure functions that never fail | `nest-library/src/modules/book/domain/book.normalizer.ts`, `nest-library/src/modules/loan/domain/loan.normalizer.ts` |
| `*.record.ts` | `infrastructure` | the record shape of one adapter and the name of its table | `nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`, `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts` |
| `*.mapper-persistence.ts` | `infrastructure` | entity to storage record and record to what the adapter returns; only the directions the adapter calls; paired with the adapter | `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts`, `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts` |
| `*.constant-sort-keys.ts` | `application` | the closed set of sort keys derived from its own projection | `nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts`, `nest-library/src/modules/loan/application/constants/loan.constant-sort-keys.ts` |
| `*.constant-sort-columns.ts` | `infrastructure` | mapping of a sort key to a field | `nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts`, `nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts` |
| `*.constant-error-codes.ts` | `application` | the closed set of failure reasons of its module and the domain of the module | `nest-library/src/modules/book/application/constants/book.constant-error-codes.ts`, `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts` |

### HTTP

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.dto-request.ts` | `infrastructure` | class of the request body or parameters with shape checks; books and loans have three classes each (create, read one, read a list) | `nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts`, `nest-library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts`, `nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts`, `nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts`, `nest-library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts`, `nest-library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts` |
| `*.dto-response.ts` | `infrastructure` | shape of the response body | `nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts`, `nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts` |
| `*.mapper-request.ts` | `infrastructure` | wire request to a command or a read query, only copies fields over | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts`, `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts` |
| `*.mapper-response.ts` | `infrastructure` | use case output to response | `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts`, `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts` |
| `*.controller.ts` | `infrastructure` | imports and one class; the route body is a single line through the replier | `nest-library/src/modules/book/infrastructure/http/book.controller.ts`, `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |
| `*.constant-routes.ts` | `infrastructure` | route paths of the module: the collection root and the item template, `as const`; the controller takes paths only from here | `nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts`, `nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts` |

### Public API of a module

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.api.ts` | `api` (module folder) | interface and token of what the module gives to its neighbors, its own types, imports only `shared/kernel`, imported only by assembly files; one member: only a module that has a consumer has an API, and books answer loans with "does the book exist" | `nest-library/src/modules/book/api/book.api.ts` |

### Assembly

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.schema-config.ts` | `bootstrap` | the zod schema of the environment; one member, a single schema for the whole application | `nest-library/src/bootstrap/config/env.schema-config.ts` |
| `*.module-config.ts` | `bootstrap` | assembling the config and providing it through a token; one member, there is one config | `nest-library/src/bootstrap/config/app-config.module-config.ts` |
| `*.constant-token.ts` | `bootstrap` | tokens that have no port of their own; one member: tables are now taken from the storage by name, and neither books nor loans have a table token | `nest-library/src/bootstrap/config/app-config.constant-token.ts` |
| `*.constant-tuning.ts` | `bootstrap` | assembly numbers: host, shutdown timeout; one member, modules have none of this kind: numbers that are the same for the whole application live in `shared` | `nest-library/src/bootstrap/config/server.constant-tuning.ts` |

Count by kind: `command` 2, `command-handler` 2, `outcome` 2, `repository` 4, `query` 4, `query-handler` 4, `context` 6, `view` 2, `queries` 5, `entity` 2, `normalizer` 2, `record` 2, `mapper-persistence` 2, `constant-sort-keys` 2, `constant-sort-columns` 2, `constant-error-codes` 2, `dto-request` 6, `dto-response` 2, `mapper-request` 2, `mapper-response` 2, `controller` 2, `constant-routes` 2, `api` 1, `schema-config` 1, `module-config` 1, `constant-token` 1, `constant-tuning` 1. Total: 66 kind files.

## Files outside the kind catalog

Twenty-six files in `src` belong to no kind: five modules and entry points and twenty-one files of shared machinery. Plus the run `nest-library/test/smoke.ts` and the import check `nest-library/test/check-imports.ts`.

Modules and entry points:

- `nest-library/src/main.ts` — the process entry point: takes the config, starts the application, listens for `SIGTERM`
- `nest-library/src/app.ts` — builds the Nest application instance: a global shape-validation pipe and `AppErrorFilter`; exposes the pipe and filter setup as a separate `configureApp` function so that the run can apply the same setup to a test module with a replaced provider
- `nest-library/src/app.module.ts` — the root module and the only place where modules are wired together: assembles `AppConfigModule`, `BookModule` and `LoanModule.register(...)`, where the loans book port is bound by a factory to the public books API `BOOK_API`
- `nest-library/src/modules/book/book.module.ts` — the book module: import of the storage technology, binding of ports to adapters, the replayer; binding of the public API `BOOK_API` to the book read port and its export, the only export of the module
- `nest-library/src/modules/loan/loan.module.ts` — the loan module, dynamic: `register` accepts the source modules and the binding of the external book port from the assembly; imports the storage technology, binds its own ports to adapters, the replier

The shared kernel, `shared/kernel/`:

- `nest-library/src/shared/kernel/app-result.ts` — the `Result`, `AppResult`, `ok` and `err` result
- `nest-library/src/shared/kernel/app-error.ts` — the error model: nine codes, reason, domain, per-field violations
- `nest-library/src/shared/kernel/error-reasons.ts` — the domain and reasons of the machinery itself
- `nest-library/src/shared/kernel/field-reasons.ts` — per-field failure reasons
- `nest-library/src/shared/kernel/pipeline.ts` — the `normalize` → `validate` → `step` → `map` → `run` chain, roles by type
- `nest-library/src/shared/kernel/schema-check.ts` — `checkSchema`: checks the input against a schema, recording where the failure came from
- `nest-library/src/shared/kernel/page.ts` — the page container `Page<T>` and the page request
- `nest-library/src/shared/kernel/sort-direction.ts` — the closed set of sort directions
- `nest-library/src/shared/kernel/text-normalization.ts` — `normalizeText`: the text normalization primitive, trimming whitespace at the edges; domain normalizers and the `search` field in the list use case point to it; and `normalizeUuid`: trimming by the same `normalizeText` plus lowercase for identifiers (the `id` of a book, the `id` and `bookId` of a loan)
- `nest-library/src/shared/kernel/filter-bounds.ts` — `FILTER`: the length limit of filter text in the list read query schemas, one for the whole application

Shared infrastructure, `shared/infrastructure/`:

- `nest-library/src/shared/infrastructure/http/http-replier.ts` — the replier: the only `throw`
- `nest-library/src/shared/infrastructure/http/app-error-exception.ts` — the exception carrying an application error
- `nest-library/src/shared/infrastructure/http/problem-details.ts` — the code → status and title tables, building the RFC 9457 body for an application error and for a transport failure (the failure title is the status phrase from `STATUS_CODES`)
- `nest-library/src/shared/infrastructure/http/app-error-filter.ts` — global filter: an application error or a transport rejection goes into the error body; an unknown exception becomes `500 INTERNAL` and is written to the log
- `nest-library/src/shared/infrastructure/http/validation-exception-factory.ts` — factory of the edge rejection built from the first entry of the pipe
- `nest-library/src/shared/infrastructure/http/canonical-integer.ts` — `toCanonicalInteger`: a request number only from the canonical integer notation, one function for both list request classes
- `nest-library/src/shared/infrastructure/pagination/page-token.ts` — page token `{ v, offset }` in `base64url`
- `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts` — `PAGINATION`: the page size limit, one for the whole app
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts` — in-memory storage: tables by name, the only place with `new Map`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts` — a Nest module that provides one store to all modules
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts` — `readOffsetPage`: page slicing, size limit, token

Total: 66 kind files + 26 outside the catalog = 92 in `src/`, plus the run `nest-library/test/smoke.ts` and the import check `nest-library/test/check-imports.ts` — 94 `.ts` files in the project.

## What the project does not have and why

Not unfinished work, but scope decisions by the human, recorded in [`06-CONTEXT.md`](../.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-CONTEXT.md):

- **DDD**: value objects, invariants, specifications, a separate type for the domain error, accumulation of failures; the meaning lives in the `validate` step by schema and in the use case steps;
- **cursor page**: the container and the versioned token are ready to accept it as a separate member, but only the offset page is built;
- **a second storage adapter**: one adapter per side, in memory; no decision from the human about a second adapter has been received, and when it appears, one import line and the adapter class names change;
- **AIP-160 filter language**: named filters only — `author` and `search` for books, `bookId` and `memberId` for loans;
- **bookmark signature**: the page token is not signed, the client must not parse it, but it cannot tell a forgery from one issued by the service;
- **request trace in `instance`**: it holds the request path, there is no request id;
- **transports other than HTTP**: no gRPC, no queues, no their repliers;
- **open findings of the phase 5 review** unrelated to the contract are resolved separately: WR-01 (the `SIGTERM` handler has no error branch on shutdown), IN-01 (the `author` filter compares exactly and case-sensitively, the `search` search is a case-insensitive substring match), IN-03 (`add()` of the write adapters returns the input entity without passing it through the persistence mapper);
- **returning a book and the `member` module**: the reader stays a `memberId` string in the command, and a loan is not closed by a second route;
- **file kind specs and a corpus of files with seeded violations**: the subject of the next phases.
