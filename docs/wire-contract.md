# Wire contract of the golden project — analysis for approval

How data is requested, how successful responses are returned, how errors are returned. One place for the entire conversation across the process boundary.

## Status

**Agreed by the human on 2026-10-12.** This is a contract, on par with [architecture.md](architecture.md). [bookhub/apps/library/](../bookhub/apps/library/) **conforms** to it since phase 7; section 13 is kept as the history of what phase 6 closed. **Phase 7 decisions** (`07-CONTEXT.md`, D-01…D-22, 2026-10-19) — the uses of `ALREADY_EXISTS` and `ABORTED`, `id` in the create body, action routes, logs, the `catch` rule — were written into this document before the code and carried out by plans 07-02…07-04.

The basis is a production project: `github.com/mr-scrpt/email-platform-services`, branch `gsd/phase-44-campaign-definition-and-roster-materialization`. There this contract is **frozen by decision** — `.planning/adrs/ADR-api-response-error-canon.md` (accepted 2026-06-05, phases 33.1 and 33.4), decisions D-01…D-13. What follows is taken from there and rechecked against the code. The canon format of that project is not copied: what is taken here is the choice of standard and its consequences, not their text.

**The main rule from there, and it is also the rule of the human here:** invent nothing and **do not cut down the chosen standard for convenience**. One external standard, implemented in full.

**Simplifications decided by the human on 2026-10-12:** for now **no accumulation of failures**; of the two kinds of page **only offset**; there are no value objects yet, so meaning checks live in a separate step in the use case. Everything else is as in production.

## 1. Which standard this is

| Decision | What was chosen |
|---|---|
| **one standard, not a mix** | `google.rpc.Status` as the internal model, `application/problem+json` per **RFC 9457** as its face on HTTP |
| why exactly these two | `status.proto` itself defines itself as a model "for various environments, including REST and RPC"; Google translates `Status` to JSON exactly at the boundary where we have the gateway; RFC 9457 is the same model in HTTP form. It is one standard with two representations, not two standards |
| **explicitly rejected** | a mix with other vendors: Microsoft `innererror`, the GraphQL `{data, errors}` envelope, Stripe and AWS shapes. Every major vendor applies one shape of its own everywhere — a mix forces the client to branch on shape |

Primary sources this was checked against: Google AIP-193, `google/rpc/{status,code,error_details}.proto`, RFC 9457, the gRPC error model.

**Important:** RFC 9457, not 7807 — 9457 replaced 7807.

## 2. Error codes — the list is fixed

Yes, the list is predefined and it is longer than three or four. This is `google.rpc.Code` — **17 canonical codes** with an official mapping table to HTTP codes (`code.proto`). There is nothing to invent here and nothing to split.

The production project declares nine of them — those that found a use:

```
VALIDATION_FAILED  NOT_FOUND  ALREADY_EXISTS  FORBIDDEN  UNAUTHORIZED
FAILED_PRECONDITION  ABORTED  INTERNAL  UNAVAILABLE
```

and keeps two tables, **closed by type over this set** — a missing code does not compile:

```ts
const HTTP_BY_APP_ERROR_CODE: Record<AppErrorCode, number>   = { VALIDATION_FAILED: 400, NOT_FOUND: 404, ALREADY_EXISTS: 409, ... };
const APP_ERROR_CODE_TO_GRPC: Record<AppErrorCode, GrpcStatus> = { VALIDATION_FAILED: INVALID_ARGUMENT, ... };
```

**Proposal:** take the same nine names. Not because all are needed at once, but because the names and the mapping to HTTP codes come from the standard rather than being invented. There will be no need to invent a tenth code — it is already in the list of seventeen.

**Phase 7 uses** (D-05, D-07, D-12, D-13, D-15):

- `ALREADY_EXISTS` (409) — a repeated create with the same `id`: `BOOK_ALREADY_EXISTS`, `LOAN_ALREADY_EXISTS` (D-12; Kubernetes answers a create on a taken name with 409 `AlreadyExists`, Nomulus with `OBJECT_EXISTS`, `flows/ResourceFlowUtils.java:129-132`); the client does a `GET` on the same `id`;
- `ABORTED` (409) — first use: the write condition did not match during a race, the client rereads and retries — `LOAN_CHANGED_CONCURRENTLY` (D-15; `code.proto`: "restart a read-modify-write sequence"; AIP-154: etag mismatch → `ABORTED`); on a future database adapter, also an exhausted retry of the `transact` block (D-05);
- `FAILED_PRECONDITION` (400) — an invalid transition and state: `LOAN_ALREADY_RETURNED`, `BOOK_ALREADY_WITHDRAWN`, `LOAN_DUE_DATE_MISMATCH`, `BOOK_WITHDRAWN`, `BOOK_ALREADY_LOANED` (D-13, AIP-216; `BOOK_ALREADY_LOANED` is D-01 of phase 6, both the check and the write refuse with it);
- `INTERNAL` (500) — a collision of the journal record `id`, which the server generates, and no row on a conditional write: both are a violated system invariant, not an answer to the client (decisions 8 and 9 of plan 07-01);
- `UNAVAILABLE` (503) — a connection drop of the future database adapter (D-07).

`FORBIDDEN` and `UNAUTHORIZED` remain without a use: there are no permissions in the project.

## 3. Error body — five RFC 9457 fields

`type` and `instance` are not an invention of the production project, they are RFC 9457 fields. They mean the following:

| Field | What it is | How it is filled in production |
|---|---|---|
| `type` | an identifying mark of the **kind** of error, by which the client distinguishes it by machine | `urn:email-platform:error/<reason>`; for a plain failure — `about:blank`, as the RFC dictates |
| `status` | HTTP code | from the table by error code |
| `title` | short name of the error kind | from the table by code: `Validation failed`, `Resource not found`… |
| `detail` | what happened in this particular case | the error text |
| `instance` | an identifying mark of the **particular case** | the request trace identifier, which is quoted to support |
| `errors[]` | per-field violations — an RFC extension | see section 4 |

**Proposal:** take all five. I am withdrawing my earlier proposal to drop `type` and `instance` — that was exactly the kind of cutting down of the standard that must not be done. For now `instance` will be the request path (the RFC explicitly allows this: "a reference that identifies the specific occurrence"), and it will become the request trace once one exists.

**Ours (decided in phase 6, D-03):**

- `type` = `urn:bookhub:error/<reason>`, where reason is the top-level reason of the error (`REQUEST_VALIDATION_FAILED`, `BOOK_NOT_FOUND`, and so on); for an `INTERNAL` failure it is `about:blank`, with a generic `detail` that has no error text and no `errors[]`.
- `status` and `title` come from two `Record<AppErrorCode, …>` tables — a missing code does not compile: `VALIDATION_FAILED 400 Validation failed`, `NOT_FOUND 404 Resource not found`, `ALREADY_EXISTS 409 Resource already exists`, `FAILED_PRECONDITION 400 Precondition failed`, `ABORTED 409 Operation aborted`, `FORBIDDEN 403 Operation not permitted`, `UNAUTHORIZED 401 Authentication required`, `INTERNAL 500 Internal server error`, `UNAVAILABLE 503 Service temporarily unavailable`.
- This rule is for application errors; a transport rejection (body or path not parsed, body too large, body encoding not supported, no route) has its own transport status, and its `title` is the standard status phrase, see §9.
- `detail` — the error text.
- `instance` — the request path, `request.path` without the query string: the query string may contain `pageToken`, which does not belong in an error body.
- Content type — `application/problem+json`.
- The `domain` field is not put in the body: it lives in the error model, and on the wire the pair "reason + domain" is observed through `type`.

## 4. Field violations

The record shape is set by the standard, not chosen: the full `google.rpc.BadRequest.FieldViolation` — `{ field, description, reason }`.

- `field` — **always a path to the field**, never a human phrase;
- `description` — human-readable text;
- `reason` — the machine code of this violation, `UPPER_SNAKE`.

Over HTTP the same record is returned as `{ field, code, message }`, where `code` = `reason`, `message` = `description`.

The standard's fourth field, `localized_message`, **exists in the standard but is not filled** in the production project: there is one language, and it would duplicate `description`. A slot for it remains, so it can be added later without breaking anything.

Two rules about the list itself:

- `errors[]` is **always an array**, even when there is a single rejection. There is no separate "single error" shape, otherwise the client would branch on the count.
- `errors[]` is **only for field rejections**. "Not found", "no access" and the like have no field list: they have only `code` and `message` at the top. A failure has `500`, `about:blank`, `instance`, and no `errors[]` or internals.

The "data or error" discriminator is the **HTTP code**, not a field in the body. Success is the response shape itself, with no envelope.

## 5. Which check goes where (D-13)

| Where | What it checks | By what |
|---|---|---|
| edge | **shape only**, four checks, closed list (D-10) | a `*.dto-request.ts` class plus the global setup, table below |
| use case, `normalize` role, before `validate` | **checks nothing, only brings to canonical form**: trims whitespace at the ends, and lowercases identifiers (`normalizeUuid`); it cannot reject | the entity field normalizer `*.normalizer.ts` from `domain`; the use case normalizes its own read-request field (`search`) with the same core primitive `normalizeText`; the `validate` rules measure the already normalized value, and the normalized value is what gets stored (decision of 2026-10-14 on IN-01) |
| inside | **meaning only**: is the address correct, is the length within bounds, is the state allowed | in the production project, value objects and the aggregate; **in ours, the use case `validate` step using the zod schema of the entity, command or read request (D-08)** |

The four edge checks and the reason for each:

| Check | By what | Reason |
|---|---|---|
| field type: string; integer not less than zero; yes/no | `@IsString()`; `@Transform(…)` + `@Min(0)` + `@IsInt()`: `@Transform` produces a number only from the canonical integer notation — `0` or digits without a leading zero, with or without a minus — and leaves any other string as a string; `@Type(() => Number)` does not work: it turns an empty string into `0`, `1e1` into `10`, `0x10` into `16`; `@IsBoolean()` | `WRONG_TYPE`, including for non-canonical number notation (`1e1`, `0x10`, `007`, `-0`, a number with a space); `@Min` gives `VALUE_NOT_ALLOWED` |
| presence of a required field | `@IsNotEmpty()` for strings and numbers; `@IsDefined()` only for `pageToken`: its empty string is the first page; for the other required fields an empty string is the same as a missing field (§7) | `FIELD_REQUIRED` |
| value from a closed constant set (`sortKey`, `sortDir`) | `@IsIn(...)` | `VALUE_NOT_ALLOWED` |
| extra fields — a rejection, not silent stripping | globally `whitelist` + `forbidNonWhitelisted` | `VALUE_NOT_ALLOWED` |

The production project did not get here at once: at first the edge also carried meaning checks (`@IsEmail`, length), and because of that domain errors never reached the client — the edge rejected first. The meaning checks were **removed** from the edge. Membership in a closed set stays at the edge: the set is part of the request shape.

The edge **does not check** formats (UUID, date, address), lengths and bounds, relations between fields, or state — all of that is the schema in the `validate` step. Both stages give the code `VALIDATION_FAILED` and status 400; the client tells the stage apart by the reason family:

- edge — `WRONG_TYPE`, `FIELD_REQUIRED`, `VALUE_NOT_ALLOWED`;
- schema — `LENGTH_OUT_OF_RANGE`, `INVALID_UUID`, `INVALID_FORMAT`;
- page machinery — `PAGE_SIZE_OUT_OF_BOUNDS`, `PAGE_TOKEN_INVALID`, `VALUE_NOT_ALLOWED` (`VALUE_NOT_ALLOWED` — the `skip` field).

Consequence: `id` and `bookId` at the edge are non-empty strings; that they are UUIDs is the schema's job. `GET /books/unknown` answers 400 `VALIDATION_FAILED` with `errors[{ field: "id", … }]`, and 404 happens only for a valid UUID that does not exist.

Phase 7 bodies by the same stages:

- **`id` in the create body** (`POST /books`, `POST /loans`; D-12): at the edge it is a non-empty string (`@IsString() @IsNotEmpty()`), and the body class starts with this field; omitting it gives `FIELD_REQUIRED` on the `id` field. That it is a UUID is the schema's job: `z.uuid()` → `INVALID_UUID`. The edge returns the first violation in property declaration order, so for a body missing all fields the rejection is on `id`.
- **Renew body** `{ currentDueAt }` (`POST /loans/{id}:renew`; D-15): at the edge a non-empty string, in the schema `z.iso.datetime({ precision: 3 })`, the rule of the entity field `dueAt`. With `precision: 3`, a value without milliseconds is rejected with `INVALID_FORMAT`: `currentDueAt` is an echo of `dueAt` from the response and is compared as a string, while `2026-11-02T10:00:00Z` and `2026-11-02T10:00:00.000Z` are the same moment written differently.
- **A body of an action with no fields** (`POST /loans/{id}:return`, `POST /books/{id}:withdraw`) is still checked by a class: the empty `ReturnLoanDtoRequest` and `WithdrawBookDtoRequest` sit on `@Body()`, so `{}` and an empty body pass, while an extra field gives `VALUE_NOT_ALLOWED`. Without a class on `@Body()` the pipe would let any body through (Pitfall 5 of the phase 7 research); per AIP-136 an action has a body ("body: \"*\"").
- **An array body** on any `@Body()` is rejected at the edge before the class as a transport refusal `400 MALFORMED_REQUEST`, with `detail` equal to `Request is malformed` and no `errors[]`, the same as broken JSON, a string, a number and `null` (those are rejected by the body parser); an empty body and `{}` pass on to the class. A top-level array is a wrong body shape, not a bad field: without this check `[]` on `:withdraw` returned 200 and wrote off the book, and `[{"extra":1}]` gave `VALUE_NOT_ALLOWED` on field `0`. The check is the pipe `ArrayBodyPipe` in [array-body-pipe.ts](../bookhub/packages/transport/http/src/array-body-pipe.ts), which `HttpTransportModule.register(...)` installs globally before `ValidationPipe` (§9). WR-04 of the phase 7 review, the human's decision of 2026-10-20 (D080); samples: Nomulus `RequestModule.java:222-232`, Vault `logical_system.go:1759-1767`.
- **A route with two sources** — one edge file per question with two classes: `<Question>PathDtoRequest` (path) and `<Question>DtoRequest` (body or query string), for example `RenewLoanPathDtoRequest` and `RenewLoanDtoRequest`; the request mapper takes both and assembles one command (decision 5 of plan 07-01).

Global validation: `whitelist`, `forbidNonWhitelisted`, `stopAtFirstError` and `transform` — without implicit type conversion (`enableImplicitConversion` turns the string `false` into `true`). `class-validator` decorators run bottom to top, so the presence check is written lowest — that way the reason matches the meaning of the rejection: a missing required field gives `FIELD_REQUIRED`, not `WRONG_TYPE`.

Two ordering rules:

- **within one stage rejections accumulate** — all bad fields at once, one response with several records;
- **between stages, fail on the first**: if the edge rejected, the inner stage never ran, so its errors do not exist. Hence a response is either entirely about shape or entirely about meaning, never mixed.

Their record shapes are the same and differ only in the code family: shape gives `WRONG_TYPE`, `FIELD_REQUIRED`, `VALUE_NOT_ALLOWED`; meaning gives `INVALID_UUID`, `LENGTH_OUT_OF_RANGE` and so on. The client has a single parsing path.

**Our simplification:** we do not accumulate yet — we fail on the first one within a stage too. The pipe returns one record per bad field (`stopAtFirstError` works within a field); the edge rejection factory takes the first record and its first constraint, and the schema helper takes the first zod issue. But `errors[]` stays an array, so that turning accumulation on later does not change the response shape.

## 6. Reason codes — how they are set up

Everywhere `UPPER_SNAKE` in `as const`, three levels:

| Level | File in the production project | Examples |
|---|---|---|
| field reasons, shared | `kernel/field-reasons` | `VALUE_EMPTY`, `INVALID_EMAIL`, `LENGTH_OUT_OF_RANGE`, `SORT_KEY_UNSUPPORTED`, `PAGE_TOKEN_INVALID` |
| system-level reasons, shared | `kernel/error-reasons` | `DB_WRITE_FAILED`, `DB_TIMEOUT`, `NOT_FOUND`, `UPSTREAM_DOWN`, `RATE_LIMITED`, `CONCURRENT_MODIFICATION` |
| reasons of its own subject and its own service | `*.constant-error-codes.ts` | `GROUP_INVALID`, `SUPPRESSION_INVALID`; `GROUP_NAME_TAKEN`, `GROUP_NOT_EMPTY` |

In addition to the reason, an error carries `domain` — the name of the module that produced the error (this is a `google.rpc.ErrorInfo` field; D-02). The pair "reason + domain" is what identifies an error for machines.

**Proposal:** shared reasons go in our core `@packages/core`, one file each; reasons of its own subject go in `*.constant-error-codes.ts`, one file per module, and the kind in the catalog gets two members at once.

**Ours:**

- common per-field reasons — [field-reasons.ts](../bookhub/packages/core/src/field-reasons.ts), eight reasons: `FIELD_REQUIRED`, `WRONG_TYPE`, `VALUE_NOT_ALLOWED`, `LENGTH_OUT_OF_RANGE`, `INVALID_UUID`, `INVALID_FORMAT`, `PAGE_SIZE_OUT_OF_BOUNDS`, `PAGE_TOKEN_INVALID`;
- system-level reasons — seven reasons in two sets: the core has two in [error-reasons.ts](../bookhub/packages/core/src/error-reasons.ts) — `PAGE_REQUEST_INVALID`, `INTERNAL_ERROR`; the HTTP edge has five in [http-reasons.ts](../bookhub/packages/transport/http/src/http-reasons.ts) (`HTTP_REASONS`) — `REQUEST_VALIDATION_FAILED`, `MALFORMED_REQUEST`, `ROUTE_NOT_FOUND`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`; the domain of refusals without a module (the edge, the page machinery, the filter) is the project name `PROJECT.name = "bookhub"` from the `@packages/identity` passport, and the packages receive it on registration (`HttpTransportModule.register`, `MemoryPersistenceModule.register` in `AppModule`, D092);
- module reasons — `*.constant-error-codes.ts` with a domain constant `<MODULE>_ERROR_DOMAIN` (`BOOK_ERROR_DOMAIN = "book"`, `LOAN_ERROR_DOMAIN = "loan"`) and the origin of schema rejections (`BOOK_INVALID_INPUT`, a "domain + reason" pair);
- reasons of the phase 7 modules: for books `BOOK_ALREADY_EXISTS`, `BOOK_ALREADY_WITHDRAWN`; for loans `LOAN_ALREADY_EXISTS`, `LOAN_ALREADY_RETURNED`, `LOAN_DUE_DATE_MISMATCH`, `LOAN_CHANGED_CONCURRENTLY`, `BOOK_WITHDRAWN` (rejection of a loan of a withdrawn book — a reason of the `loan` set, like `BOOK_NOT_FOUND` and `BOOK_ALREADY_LOANED`). The constraint and condition declarations in `*.record.ts` take reasons from the `*.constant-error-codes.ts` of their own module; there is no reason literal there.

Each reason's value equals its key.

An application error is built only by the `AppErrors` factory from [app-error.ts](../bookhub/packages/core/src/app-error.ts), one factory per code (`AppErrors.notFound(message, { reason, domain })` and so on); the factory sets the code itself, and the reason and domain are passed only as constants from the sets `ERROR_REASONS`, `HTTP_REASONS`, `FIELD_REASONS`, `*_ERROR_REASONS`, `*_ERROR_DOMAIN` and the project name `PROJECT.name` (it reaches packages through the `errorDomain` option on registration) — there is no string literal of a reason or domain outside the set files. The type of reason and domain stays `string`: closing it with a union would mean importing application module files into the core `@packages/core`, against [architecture.md](architecture.md) §1 (the core depends on no part).

## 7. How data is requested

A single list request shape, the same for all lists in the project — books, loans and event logs. Checked against the six request shapes of the production project; our edition is decision D-11:

| Field | What it is | Required |
|---|---|---|
| `pageSize` | how many records per page | **yes** |
| `pageToken` | opaque page token; **an empty string is the first page** | **yes** |
| `skip` | how many records to skip; `0` means no skip; counted in records and added to the offset from the token | **yes** |
| `sortKey` | sort key from a closed set | **yes** |
| `sortDir` | `asc` or `desc` | **yes** |
| `author` filter (book list) | exact match on author | **no — the only optional one** |
| `search` filter (book list) | substring match on title and author | **no — the only optional one** |
| `bookId` filter (loan list) | exact match on book | **no — the only optional one** |
| `memberId` filter (loan list) | exact match on reader | **no — the only optional one** |

Rule: **everything is required except filters.** A missing value is not expressed by a missing field: the first page is an empty token, not an omitted `pageToken`, and no skip is `skip=0`. The request shape is the same whatever the page in the response is. Search is a filter too: AIP-160 keeps a single `filter` field with search inside it, and we do not build a filter language.

Four book list addresses:

```
GET /books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc
GET /books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc&author=Tolkien
GET /books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc&search=ring
GET /books?pageSize=20&pageToken=&skip=40&sortKey=author&sortDir=desc&author=Tolkien&search=ring
```

Two loan list addresses of the same shape:

```
GET /loans?pageSize=20&pageToken=&skip=0&sortKey=issuedAt&sortDir=desc
GET /loans?pageSize=20&pageToken=&skip=0&sortKey=memberId&sortDir=asc&memberId=member-1
```

A third kind of list of the same shape is the log of an item (D-19 of phase 7): `GET /loans/{id}/events` and `GET /books/{id}/events`. The fields `pageSize`, `pageToken`, `skip`, `sortKey` (`occurredAt` or `kind`) and `sortDir` are required; there are no filters — the parent is set by the path:

```
GET /loans/{id}/events?pageSize=20&pageToken=&skip=0&sortKey=occurredAt&sortDir=asc
```

The log of a non-existent parent is a 404 (`LOAN_NOT_FOUND` / `BOOK_NOT_FOUND`), like `GET /loans/{id}`; an invalid `id` in the path is a 400 `INVALID_UUID` on the `loanId` / `bookId` field of the read request.

Filter rules:

- whether a filter is present is checked only in the adapter when building conditions; the use case does not touch filters;
- an empty filter value (`author=`, `bookId=`) passes the edge (it is a string), but the read request schema rejects it: a present filter has a length from 1 to `maxTextLength` → `LENGTH_OUT_OF_RANGE`. A filter is either present and non-empty, or absent.

### Page size limit

It is neither at the edge nor in business logic. In the production project it is part of the read machinery:

- the common ceiling is `PAGINATION.MAX_PAGE_SIZE = 100` in the shared package;
- each read description declares its own `MAX_PAGE_SIZE` (`read-spec`);
- the shared read machinery in the adapter checks it: `scoped-read` → `pageSize < 1 || pageSize > bounds.MAX_PAGE_SIZE` → rejection `pageSizeOutOfBounds`;
- only `@IsInt() @Min(0)` remains at the edge — that is the shape;
- a separate test checks that no configured page size exceeds the common ceiling.

That is exactly what the human said: the limit is protection, and it lives in the machinery configuration, not in application code.

**Ours:** there is one limit for the whole application — `PAGINATION.maxPageSize = 100` in [pagination-bounds.ts](../bookhub/packages/core/src/pagination-bounds.ts); a list has no limit of its own. It is checked by `checkPageRequest` from [page-request-check.ts](../bookhub/packages/core/src/page-request-check.ts); that is called by the store method `readPage` ([memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts)), which the read adapter calls: a size outside `1..100` → refusal `PAGE_SIZE_OUT_OF_BOUNDS` on field `pageSize`. At the edge there is only "an integer, not less than zero". The production project's separate test "no limit is above the ceiling" is not needed: there is one limit.

## 8. Page in the response

The production project has two containers:

```ts
interface OffsetPage<T> { readonly items: ReadonlyArray<T>; readonly totalSize: number | null; }
interface CursorPage<T> { readonly items: ReadonlyArray<T>; readonly nextPageToken: string | null; }
```

In the production project both are in live use: offset-based — groups, users, roles, teams, macros, emails, runs, send tasks; cursor-based — group members, recipients, rejections, import tasks.

The token is not a plain offset but a versioned structure in `base64url`, and the client does not parse it:

| Page kind | What is inside the token | What is in the response |
|---|---|---|
| offset | `{ v, offset }` | `totalSize` |
| cursor | `{ v, createdAt, id }` | `nextPageToken`, `null` on the last one |

The choice is hidden behind a strategy: `PAGE_TOKEN_STRATEGY.offset` and `.keyset`, each with its own `nextToken`, plus `selectPageTokenKind`. Application code knows nothing about `base64url` or the token version.

**Decision (D-12, D-13, D-14):** we have one container `Page<T>` = `{ items, nextPageToken, totalSize }` for any page kind (AIP-132/158: `next_page_token` must be in every list response; `total_size` — where it can be counted). On the last page `nextPageToken` is an empty string, not `null`: the rule is "no value — empty string"; this is a deviation from the production project.

- The token is `{ v: 1, offset }` in `base64url`; an empty string is the first page; the client does not parse the token.
- `offset = bookmark.offset + skip`; when following `nextPageToken` the client sends `skip=0` — the next bookmark has already accounted for the skip.
- An unparseable bookmark → rejection `PAGE_TOKEN_INVALID` on the `pageToken` field.
- A negative or non-integer `skip` → rejection `VALUE_NOT_ALLOWED` on the `skip` field; the edge cuts it off earlier, and the machinery checks independently (decision of 2026-10-18 on WR-02).
- `skip` past the end of the set → 200, empty `items`, empty `nextPageToken`.
- Numbered pages: `totalSize` says how many pages there are, and `skip` makes the jump.
- The kind of page is set by which machinery method the adapter calls: the store's `readPage` (a cursor will be a second method later; the wire shape does not change). There is no kind setting.

The cursor is not built in this phase: the container and the versioned token are ready to accept it as a separate member, without rewriting routes.

## 9. The error path and the single `throw`

```
edge: body shape check (array-body-pipe.ts) before ValidationPipe — array body
  ↓ finding → BadRequestException → transport rejection 400 MALFORMED_REQUEST, without errors[]
edge: global ValidationPipe — type, presence, allowed value, stripping of extras
  ↓ finding → exceptionFactory (validation-exception-factory.ts) RETURNS an AppErrorException,
    the pipe itself throws it; code "validation failed", the shape code family
use case: validation step — meaning
  ↓ finding → application error with a code, a reason and per-field violations
use case, ports, adapters — the result travels as a VALUE, no throw anywhere
controller — hands the result to the replier, does not throw itself
replier (http-replier.ts) — the place of throw on output; the second and last is the body check at the edge in array-body-pipe.ts
filter, application error — the "code → status" table, closed by type
filter, transport rejection — the status of the transport itself, reason from a closed set, title is the status phrase, without errors[]
error body — the five RFC 9457 fields plus errors[]
```

The filter distinguishes two families (decisions on CR-01 and WR-01 of the phase 6 review, 2026-10-13). **Application error** (`AppErrorException`): nine codes, with `status` and `title` strictly from `HTTP_STATUS_BY_CODE` and `TITLE_BY_CODE`, and `type` from the reason. **Transport rejection** — an exception thrown before the use case or bypassing it: Nest `HttpException` (route not found; 400, into which Nest turns broken JSON in the body or a broken `%` sequence in the path) and a body-parser error with a numeric `statusCode` or `status` (413 — body larger than the limit, 415 — unsupported body encoding). The rejection has its own status, taken from the exception: it is not derived from the code table, and there is no "reason → status" table. The body follows RFC 9457: `type` is `urn:bookhub:error/<reason>` from a closed status table in the filter (`400 MALFORMED_REQUEST`, `404 ROUTE_NOT_FOUND`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`), `title` is the standard status phrase from `STATUS_CODES` of the `node:http` module, `detail` is generic (for 400 — `Request is malformed`, the same for body and path), and there is no `errors[]`. Any other 4xx: its own status, `about:blank`, the status phrase, a generic `detail`. Any 5xx and any exception without a status: `500 INTERNAL`, `about:blank`, as in §3, plus `Logger.error` of the original exception (`stack ?? message`). The exception text goes to the log, not to the body. These are two behaviors of Nest `BaseExceptionFilter` that our `@Catch()` replaced.

In the production project there is no `throw` at all in the domain, use cases and adapters. It stands in two places, both because the Nest mechanism that runs next understands only exceptions: inside the replier, one file per transport (`http-replier`, `grpc-replier`, `queued-replier`), and in the body shape check at the edge in [array-body-pipe.ts](../bookhub/packages/transport/http/src/array-body-pipe.ts) — a pipe can refuse only with an exception (array body, §5; the human's decision of 2026-10-20, D080). The samples have no separate part for this: GitLab writes if/else in every route (`lib/api/bulk_imports.rb:117-121`: `present` on success, `render_api_error!` on refusal), eshop writes `TypedResults.Ok()` / `TypedResults.Problem(...)` right in the route (`src/Ordering.API/Apis/OrdersApi.cs:45-48`); here this is pulled out into one part for the sake of a single `throw`, and the word `HttpReplier` is our own (decision of 2026-10-18).

**`throw` lives in one file per application, `catch` in one file per technology** (D-11 of phase 7); the second allowed place for `throw` is the body check at the edge in [array-body-pipe.ts](../bookhub/packages/transport/http/src/array-body-pipe.ts) (D080). The rule is mirrored: the replier turns a value into an exception on the way out to HTTP, and the technology turns an exception from foreign code into a value on the way in. Use cases and adapters know neither `try/catch` nor `throw`. Memory does not throw: `MemoryTable.insert` and `update` refuse with a value ([architecture.md](architecture.md) §3). The first `catch` of the store is `pgRun(work, translate)` in the database technology package `bookhub/packages/persistence/<tech>/` (`@packages/persistence-postgres`), which will appear together with the database adapter: a constraint violation by name → the declared `violation`, an unknown name → `INTERNAL`, a lost connection → `UNAVAILABLE`. Samples: GitLab `rescue ActiveRecord::RecordNotUnique → ServiceResponse.error` (`app/services/ci/job_token_scope/add_project_service.rb:19-20`); Spring — translation on the repository proxy.

Honestly, by the facts of the code (decision 6 of plan 07-01, reading of D-11 confirmed by the human 2026-10-19): `catch` lives only at the boundary with foreign code that throws by nature, and today stands in three places — none is an interception in application code:

- [page-token.ts](../bookhub/packages/persistence/memory/src/page-token.ts) — parsing the bookmark: `JSON.parse` throws by nature, and this is the same boundary "exception of foreign code → value", one file for the page technology;
- [main.ts](../bookhub/apps/library/src/main.ts) — `.catch` on `bootstrap()`, the entry point of the process;
- [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts) — the `catch` method of the Nest `ExceptionFilter` interface, a mechanism that understands only exceptions.

An exception thrown inside a `transact` block rolls back the snapshot (`try/finally` of the transaction adapter, without `catch`) and goes on to the filter as a `500 INTERNAL`.

Before phase 6 it was different: `unwrap()` is itself the `throw`, and it was called **in five places, in all controllers** (`book.controller.ts:23,29,30,36`, `loan.controller.ts:15`). Also `STATUS_BY_KIND` in the filter was not closed by type: it silently let a new error kind through and crashed the request at runtime (review remark WR-02).

## 10. What is shared and what is application-specific

The principle of the human: **all shared machinery is hidden, the application is assembled from systems.** Shared code lives in the `@packages/*` packages ([architecture.md](architecture.md) §1, "Monorepo layout of [bookhub/](../bookhub/)") and is used as rails; the application code only assembles on top of them. This is exactly how the production project is laid out: `packages/kernel` (error model, pipeline, check assembly), `packages/foundation` (pages, tokens, repliers, filters, error body, database codes), and `apps/*` are assembled on them.

Hence the split: common code goes in files in `@packages/*` packages, **not in kinds**; application code goes in kinds.

| Name | Shared or kind | What is in it |
|---|---|---|
| error model and factories by code | `@packages/core`, [app-error.ts](../bookhub/packages/core/src/app-error.ts) | nine codes, reason, domain, per-field violations; `AppErrors` has one factory per code |
| page container | `@packages/core`, [page.ts](../bookhub/packages/core/src/page.ts) | `{ items, nextPageToken, totalSize }` for any kind of page |
| page token | `@packages/persistence-memory`, [page-token.ts](../bookhub/packages/persistence/memory/src/page-token.ts) | encoding, version, bookmark parsing |
| limit and check of the page request | `@packages/core`, [pagination-bounds.ts](../bookhub/packages/core/src/pagination-bounds.ts) and [page-request-check.ts](../bookhub/packages/core/src/page-request-check.ts) | page ceiling, check of size, token, and offset |
| page slice | `@packages/persistence-memory`, the `readPage` method in [memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts) | slice and bookmark |
| replier | `@packages/transport-http`, [http-replier.ts](../bookhub/packages/transport/http/src/http-replier.ts) | the `throw` place on the way out; the second one is the body check at the edge in [array-body-pipe.ts](../bookhub/packages/transport/http/src/array-body-pipe.ts) |
| transport filter | `@packages/transport-http`, [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts) | exception into a transport response |
| error body | `@packages/transport-http`, [problem-details.ts](../bookhub/packages/transport/http/src/problem-details.ts) | five fields and `errors[]` |
| field-level and system-level reasons | `@packages/core`, [field-reasons.ts](../bookhub/packages/core/src/field-reasons.ts) and [error-reasons.ts](../bookhub/packages/core/src/error-reasons.ts); edge reasons: `@packages/transport-http`, [http-reasons.ts](../bookhub/packages/transport/http/src/http-reasons.ts) | `UPPER_SNAKE` sets |
| schema check helper | `@packages/core`, [schema-check.ts](../bookhub/packages/core/src/schema-check.ts) | zod result into a `VALIDATION_FAILED` error |
| sort directions | `@packages/core`, [sort-direction.ts](../bookhub/packages/core/src/sort-direction.ts) | `asc`, `desc` |
| edge failure factory | `@packages/transport-http`, [validation-exception-factory.ts](../bookhub/packages/transport/http/src/validation-exception-factory.ts) | pipe failure into an application error |
| wrapper exception | `@packages/transport-http`, [app-error-exception.ts](../bookhub/packages/transport/http/src/app-error-exception.ts) | carries an application error through the Nest machinery |
| transaction contract | `@packages/core`, [transaction.ts](../bookhub/packages/core/src/transaction.ts) | `Transaction` and the `TRANSACTION` token |
| in-memory storage | `@packages/persistence-memory`, [memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts) and [memory-persistence.module.ts](../bookhub/packages/persistence/memory/src/memory-persistence.module.ts) | named tables, the `MEMORY_STORE` token; `MemoryStore` and `MemoryTable` execute the constraint and condition declarations from `*.record.ts`, `insert`/`update` → `Result`; the `TRANSACTION` binding |
| in-memory transaction adapter | `@packages/persistence-memory`, [memory-transaction.ts](../bookhub/packages/persistence/memory/src/memory-transaction.ts) | snapshot, queue, joining of a nested block |
| `*.constant-error-codes.ts` | **kind** | reasons of its own module |
| `*.constant-sort-keys.ts` | **kind** | closed set of sort keys (already exists) |
| `*.constant-sort-columns.ts` | **kind** | sort key to column or field (already exists) |
| `*.dto-request.ts` | **kind** | request shape — **a class with shape checks**, not an interface |
| `*.dto-response.ts` | **kind** | response shape (already exists) |
| `*.mapper-persistence-error.ts` | **kind** | storage error to application error; not needed by us yet: translating the storage error is done by declarations in `*.record.ts`, executed by the technology (§11) |
| `*.mapper-client-error.ts` | **kind** | external service error; not needed by us yet |

Hence the answer about `app-error.filter`: the role is real, and such files exist in the production project — but there they are **shared files, not kinds**: `http-replier`, `problem-details`, `offset-page` have no compound name part at all. Our `app-error.filter` does have one, and by the rule "a kind is a part of the name" it reads as a twenty-fifth kind that is not in the catalog. The fix is to rename it so that no part of the name reads as a kind: that is why it was renamed to [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts).

## 11. What we take now, what we defer

| From production | Now | Why |
|---|---|---|
| `google.rpc.Status` plus RFC 9457 as one standard | **yes** | the decision is not to invent anything |
| nine error codes from `google.rpc.Code` | **yes** | the list is predefined, nothing to split |
| five fields of the error body plus `errors[]` as an array | **yes** | the standard must not be trimmed |
| `errors[]` only for field-level rejections | **yes** | "not found" has no list of fields |
| shape is checked at the edge, meaning inside | **yes** | otherwise errors from inside would not reach the client |
| failure between stages | **yes** | causal: the edge rejected — the inner part was never run |
| list request shape, filters are optional | **yes** | the standardization in question |
| `skip` is a required field of the list request | **yes** | D-11: there are no optional values except filters |
| empty token as the first page | **yes** | otherwise "no value" is expressed by the absence of the field |
| `nextPageToken` in every list response, empty string on the last one | **yes** | D-12: AIP-132/158 |
| token as a structure with a version in `base64url` | **yes** | otherwise moving to a cursor would break clients |
| page limit in the read machinery | **yes** | a safeguard, belongs in configuration, not in logic |
| page `{ items, nextPageToken, totalSize }` | **yes** | D-12: one container for any kind of page |
| three deliberate deviations from AIP-158: required fields instead of defaults, a size above the limit is a rejection rather than a cut, `base64url` without a signature | **yes** | D-13: the human's decision, do not touch |
| successful response without an envelope | **yes** | already the case |
| tables "code → status", closed by type | **yes** | closes WR-02 |
| the replier as the place of `throw` on output (the second is the body check at the edge in [array-body-pipe.ts](../bookhub/packages/transport/http/src/array-body-pipe.ts), D080) | **yes** | because of this, `throw` is currently in five places |
| accumulating rejections within a stage | no | the human's decision; the shape of `errors[]` remains an array |
| cursor-based page | no | the container and the strategy are ready to accept it |
| `localized_message` in a violation | no | there is one language; the place in the standard remains |
| domain error as a separate type, value objects, invariants, specifications | no | the entity is a zod schema (D-08), the rules will move to DDD without duplication |
| `instance` as a request trace | no | there is no trace; for now the request path, as RFC allows |
| translating the storage error | **yes** | D-10 of phase 7: constraints and conditions are declared in `*.record.ts`, executed by the technology; the adapter and the use case do not compare constraint names |
| translating the external service error | no | there are no external calls |
| transaction | **yes** | D-05 of phase 7: the `transact` section, the `Transaction` contract in the core, the in-memory adapter — snapshot, queue, joining |
| `ABORTED` | **yes**, first use | D-15 of phase 7: the renewal write condition did not match under a race — `LOAN_CHANGED_CONCURRENTLY`; on the database adapter also an exhausted retry (D-05) |
| AIP-136 action routes | **yes** | D-18 of phase 7: `POST /loans/{id}:return`, `POST /loans/{id}:renew`, `POST /books/{id}:withdraw`; a child collection via slash — `/events` |
| AIP-216 transitions | **yes** | D-13 of phase 7: repeating a transition gives `FAILED_PRECONDITION`, not a silent success |
| AIP-154 "if the current value matched" | **yes** | D-15 of phase 7: renewal with `currentDueAt`, an echo of `dueAt`, acts as an etag |
| client-supplied `id` in the create body | **yes** | D-12 of phase 7: repeating a create with the same `id` → 409 `ALREADY_EXISTS`. An honest caveat: in AIP-133 `{resource}_id` is a request field, not a resource field ("must exist on the request message, not the resource itself"), and over HTTP it is a query string parameter; here it is a body field, because the command is a `.pick` of the entity |
| request key | no, planned | the 2026-10-21 decision reverses this part of D-12 of phase 7: the request key becomes the operation key (`operationKey`, role `claim` first in `transact`, a retry returns the stored result) — levels and principles in [idempotency.md](idempotency.md); the two questions from the earlier rejection are closed there by draft decisions (§7): the key is required, without it 400 `VALIDATION_FAILED` `FIELD_REQUIRED`; the same key with a different body — 400 `FAILED_PRECONDITION` `OPERATION_KEY_REUSED`. Earlier reasons for rejection: eshop `x-requestid` and the `requests` table store only the fact and answer a retry without a body (`CreateOrderCommandHandler.cs:67-69`), an error of the inner command is swallowed and the key stays (`IdentifiedCommandHandler.cs:48-49,99-101`); AIP-155 `request_id` — the field must be optional, which breaks "a command is `.pick`" and "there are no optional values"; IETF `Idempotency-Key` — the draft has expired, and it needs response storage, a body fingerprint and a 422 outside our nine codes. Now the response storage is the table of processed operations, and 422 is not needed: it is outside the table of `code.proto` |
| outbox | no | the place exists: writing the event in `transact`, sending in `after`; built with the first external recipient |
| second storage adapter | no | Postgres is deferred; the `catch` rule (§9) and the declarations in `*.record.ts` are ready to accept it |
| transports other than HTTP, gRPC trailer, `Status` codec | no | the project has only HTTP |
| batch route with `207` | no | not built in the production project either, only recorded |

The deferred items are not discarded: each one fits into a ready place without rewriting the path from section 9.

## 12. File names of shared machinery

Six questions were closed by the standard and the production code — there was nothing to choose, and that is the right outcome. The last question — the name `app-error.filter` (now [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts)) — is closed by a rule, not by a list of exceptions:

> **A shared machinery file has no member part in its name at all.** The kind is the part of the name after the dot, and this rule is now true without caveats. The only exception is `*.module.ts`.

In the production project the counterpart is called `grpc-to-http.filter`, so it does have a member part there — but there the catalog of kinds is built by a separate taxonomy (`platform/conformance/taxonomy.json`), not by a single rule. We have one rule, and it is cheaper to keep it exact than to maintain a list of exceptions: the list would have to be re-checked with every new shared file, while a name without a dot needs no checking at all.

Shared code lives in the `@packages/*` packages by responsibility ([architecture.md](architecture.md) §1; until milestone M002 — the shared layer of the application, split into layers, like modules, D-16). Full paths of all twenty-six files, without the `src/index.ts` entry points:

| Package | Path |
|---|---|
| `@packages/core` | [app-result.ts](../bookhub/packages/core/src/app-result.ts) |
| `@packages/core` | [app-error.ts](../bookhub/packages/core/src/app-error.ts) |
| `@packages/core` | [error-reasons.ts](../bookhub/packages/core/src/error-reasons.ts) |
| `@packages/core` | [field-reasons.ts](../bookhub/packages/core/src/field-reasons.ts) |
| `@packages/core` | [pipeline.ts](../bookhub/packages/core/src/pipeline.ts) |
| `@packages/core` | [transaction.ts](../bookhub/packages/core/src/transaction.ts) |
| `@packages/core` | [schema-check.ts](../bookhub/packages/core/src/schema-check.ts) |
| `@packages/core` | [page.ts](../bookhub/packages/core/src/page.ts) |
| `@packages/core` | [page-request-check.ts](../bookhub/packages/core/src/page-request-check.ts) |
| `@packages/core` | [pagination-bounds.ts](../bookhub/packages/core/src/pagination-bounds.ts) |
| `@packages/core` | [sort-direction.ts](../bookhub/packages/core/src/sort-direction.ts) |
| `@packages/core` | [text-normalization.ts](../bookhub/packages/core/src/text-normalization.ts) |
| `@packages/core` | [filter-bounds.ts](../bookhub/packages/core/src/filter-bounds.ts) |
| `@packages/transport-http` | [http-transport.module.ts](../bookhub/packages/transport/http/src/http-transport.module.ts) |
| `@packages/transport-http` | [http-reasons.ts](../bookhub/packages/transport/http/src/http-reasons.ts) |
| `@packages/transport-http` | [array-body-pipe.ts](../bookhub/packages/transport/http/src/array-body-pipe.ts) |
| `@packages/transport-http` | [http-replier.ts](../bookhub/packages/transport/http/src/http-replier.ts) |
| `@packages/transport-http` | [app-error-exception.ts](../bookhub/packages/transport/http/src/app-error-exception.ts) |
| `@packages/transport-http` | [problem-details.ts](../bookhub/packages/transport/http/src/problem-details.ts) |
| `@packages/transport-http` | [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts) |
| `@packages/transport-http` | [validation-exception-factory.ts](../bookhub/packages/transport/http/src/validation-exception-factory.ts) |
| `@packages/transport-http` | [canonical-integer.ts](../bookhub/packages/transport/http/src/canonical-integer.ts) |
| `@packages/persistence-memory` | [page-token.ts](../bookhub/packages/persistence/memory/src/page-token.ts) |
| `@packages/persistence-memory` | [memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts) |
| `@packages/persistence-memory` | [memory-transaction.ts](../bookhub/packages/persistence/memory/src/memory-transaction.ts) |
| `@packages/persistence-memory` | [memory-persistence.module.ts](../bookhub/packages/persistence/memory/src/memory-persistence.module.ts) |

Rename: `app-error.filter` → [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts). The existing [app-result.ts](../bookhub/packages/core/src/app-result.ts), [pipeline.ts](../bookhub/packages/core/src/pipeline.ts), [page.ts](../bookhub/packages/core/src/page.ts) already follow this rule and are not renamed; only their paths move. [page.ts](../bookhub/packages/core/src/page.ts) stays: the container is shared by any kind of page (D-16).

Folder names are lowercase, hyphen-separated and singular (`memory`, not `inMemory`, to match the adapter prefix `memory-book.*`), except folders of the kind families, which are plural (`ports`, `commands`, `queries`, `constants`, `dto`, `mappers`, `repositories`, `records`). `*.module.ts` is the only exception to the rule «a shared file has no compound part in its name».

## 13. The gap between the contract and [bookhub/apps/library/](../bookhub/apps/library/)

What needs to be done in the code for the project to comply with the contract. This is the subject of a separate phase, not an in-place fix. The section is the history of phase 6: the former files are named without a path, and where a file is still alive, its path in the current layout of the `@packages/*` packages is given.

| What | Where it is now |
|---|---|
| remove `throw` from controllers, introduce a replier | `unwrap()` in `book.controller.ts:23,29,30,36`, `loan.controller.ts:15` |
| nine error codes instead of three kinds | `app-result` (now [app-result.ts](../bookhub/packages/core/src/app-result.ts)) |
| reason, domain and per-field violations in the error | absent entirely |
| close the "code → status" table with a type | `app-error.filter` (now [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts)), finding WR-02 |
| RFC 9457 error body in a separate file | a literal inside the filter |
| `UPPER_SNAKE` reason sets | absent entirely |
| `*.dto-request.ts` as a class with shape checks | interfaces, nothing to validate with; finding CR-01 |
| meaning checks as a validation step in the use case | absent entirely |
| remove shape checks from the request mapper | `toListBooksCriteria` checks both shape and meaning |
| roles of the pipeline steps | the single word `step` for four different roles |
| list request shape: token instead of offset, required fields | [list-books.dto-request.ts](../bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts) uses `offset`/`size`, fields are optional |
| a page with `totalSize` instead of the current container | `page` (now [page.ts](../bookhub/packages/core/src/page.ts)) |
| page size limit goes into the shared read machinery | `list-books.constant-tuning` plus a check in the mapper |
| rename shared files per section 12 | `app-error.filter` |

## 14. Sources

- `.planning/adrs/ADR-api-response-error-canon.md` of the production project (accepted 2026-06-05, decisions D-01…D-13) — the choice of standard, the shape of the error record, where the checks live, and the order of accumulation and failure.
- Code: `packages/kernel/src/{errors,app-errors,pipeline,field-reasons,error-reasons,assembly,to-field-violations}.ts`; `packages/foundation/src/external/pagination/*`; `packages/foundation/src/external/errors/{http-replier,problem-details,status-details,grpc-to-http.filter}.ts`; `packages/foundation/src/external/persistence/{read-spec,scoped-read}.ts`; `apps/gateway/src/infrastructure/inbound/rest/audience/groups/*`; `apps/audience/src/{application/use-cases/create-group.use-case.ts,domain/group/*}`.
- Google AIP-193 Errors; `google/rpc/{status,code,error_details}.proto`; RFC 9457 Problem Details; the gRPC error model.
