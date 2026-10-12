# Wire contract of the golden project — analysis for approval

How data is requested, how successful responses are returned, how errors are returned. One place for the entire conversation across the process boundary.

## Status

**Approved by the human 2026-10-12.** This is a contract, on a par with `docs/architecture.md`. `nest-library/` does **not yet match** it; the gap is listed in section 12.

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

## 3. Error body — five RFC 9457 fields

`type` and `instance` are not an invention of the production project, they are RFC 9457 fields. They mean the following:

| Field | What it is | How it is filled in production |
|---|---|---|
| `type` | an identifying mark of the **kind** of error, by which the client tells errors apart by machine | `urn:email-platform:error:<reason>`; for a plain failure, `about:blank`, as the RFC prescribes |
| `status` | HTTP code | from the table by error code |
| `title` | short name of the error kind | from the table by code: `Validation failed`, `Resource not found`… |
| `detail` | what happened in this particular case | the error text |
| `instance` | an identifying mark of the **particular case** | the request trace identifier, which is quoted to support |
| `errors[]` | per-field violations — an RFC extension | see section 4 |

**Proposal:** take all five. I am withdrawing my earlier proposal to drop `type` and `instance` — that was exactly the kind of cutting down of the standard that must not be done. For now `instance` will be the request path (the RFC explicitly allows this: "a reference that identifies the specific occurrence"), and it will become the request trace once one exists.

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
| edge | **shape only**: type, presence, whether the value is allowed from a set, stripping of extra fields | `@IsString`, `@IsNotEmpty`, `@IsUUID`, `@IsEnum` plus `whitelist` and `forbidNonWhitelisted` |
| inside | **meaning only**: is the address correct, is the length within bounds, is the state allowed | in the production project: value objects and the aggregate; **here, for now, a check step in the use case** |

The production project did not arrive at this at once: at first the edge also carried meaning checks (`@IsEmail`, `@IsIn`, length), and because of that domain errors never reached the client, since the edge rejected first. The meaning checks were **removed** from the edge.

Two ordering rules:

- **within one stage rejections accumulate** — all bad fields at once, one response with several records;
- **between stages, fail on the first**: if the edge rejected, the inner stage never ran, so its errors do not exist. Hence a response is either entirely about shape or entirely about meaning, never mixed.

Their record shapes are identical and differ only by code family: shape gives `WRONG_TYPE`, `FIELD_REQUIRED`, `VALUE_NOT_ALLOWED`; meaning gives `INVALID_EMAIL`, `LENGTH_OUT_OF_RANGE` and so on. The client has a single parsing path.

**Our simplification:** we do not accumulate for now; we fail on the first error, even within a stage. But `errors[]` stays an array so that enabling accumulation later does not change the response shape.

## 6. Reason codes — how they are set up

Everywhere `UPPER_SNAKE` in `as const`, three levels:

| Level | File in the production project | Examples |
|---|---|---|
| shared field reasons | `kernel/field-reasons.ts` | `VALUE_EMPTY`, `INVALID_EMAIL`, `LENGTH_OUT_OF_RANGE`, `SORT_KEY_UNSUPPORTED`, `PAGE_TOKEN_INVALID` |
| shared system-level reasons | `kernel/error-reasons.ts` | `DB_WRITE_FAILED`, `DB_TIMEOUT`, `NOT_FOUND`, `UPSTREAM_DOWN`, `RATE_LIMITED`, `CONCURRENT_MODIFICATION` |
| reasons of its own subject and its own service | `*.constant-error-codes.ts` | `GROUP_INVALID`, `SUPPRESSION_INVALID`; `GROUP_NAME_TAKEN`, `GROUP_NOT_EMPTY` |

In addition to the reason, an error carries `domain`, the name of the service that produced it (this is a field of `google.rpc.ErrorInfo`). The pair "reason + domain" is what identifies the error by machine.

**Proposal:** shared reasons go in our shared layer, one file each; reasons of a module's own subject go in `*.constant-error-codes.ts`, one file per module, and the kind in the catalog gets two members at once.

## 7. How data is requested

A single list request shape. Checked against the six request shapes of the production project:

| Field | What it is | Required |
|---|---|---|
| `pageSize` | how many records per page | **yes** |
| `pageToken` | opaque page token; **an empty string is the first page** | **yes** |
| `sortKey` | sort key from a closed set | **yes** |
| `sortDir` | `asc` or `desc` | **yes** |
| search (`nameQuery`) | substring | **yes**, in search routes |
| filters (`groupId`, `excludeSuppressed`) | narrowing the selection | **no, the only optional ones** |

The rule: **everything is required except filters.** The absence of a value is not expressed by an absent field: the first page is an empty token, not an omitted `pageToken`. The request shape is the same whatever the page in the response looks like.

```ts
export class ListRecipientsQuery {
  @IsOptional() @IsUUID()              groupId?: string;            // filter: may be omitted
  @Transform(...) @IsBoolean()         excludeSuppressed!: boolean;
  @Type(() => Number) @IsInt() @Min(0) pageSize!: number;
  @IsString()                          pageToken!: string;          // without IsNotEmpty: empty = first
  @IsString() @IsNotEmpty()            sortKey!: string;
  @IsIn(SORT_DIRECTIONS)               sortDir!: SortDirection;
}
```

### Page size limit

It is neither at the edge nor in business logic. In the production project it is part of the read machinery:

- the common ceiling is `PAGINATION.MAX_PAGE_SIZE = 100` in the shared package;
- each read spec declares its own `MAX_PAGE_SIZE` (`read-spec.ts`);
- the check is done by the shared read machinery in the adapter: `scoped-read.ts` → `pageSize < 1 || pageSize > bounds.MAX_PAGE_SIZE` → rejection `pageSizeOutOfBounds`;
- only `@IsInt() @Min(0)` remains at the edge — that is the shape;
- a separate test checks that no configured page size exceeds the common ceiling.

That is exactly what the human said: the limit is a protection, it lives in the machinery configuration, not in application code. **Proposal:** do the same: the ceiling as a constant in the shared layer, the check inside the shared read machinery, and at the edge only "an integer and not negative".

## 8. Page in the response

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

**Decision:** we take only the offset, and `totalSize` in the response, as in the production project (approved). The container, the versioned token and the strategy are built the same way, so that a cursor is added as a separate member of the kind rather than by rewriting routes.

## 9. The error path and the single `throw`

```
edge: request shape — type, presence, allowed value, stripping of extra fields
  ↓ rejection → application error, code "validation failed", shape code family
use case: validation step — meaning
  ↓ finding → application error with a code, a reason and per-field violations
use case, ports, adapters — the result travels as a VALUE, no throw anywhere
controller — hands the result to the replier, does not throw itself
replier — the ONLY place with throw
filter — the "code → status" table, closed with a type
error body — the five RFC 9457 fields plus errors[]
```

In production there is no `throw` at all in the domain, use cases and adapters. The only one is inside the replier, one file per transport (`http-replier.ts`, `grpc-replier.ts`, `queued-replier.ts`), because the Nest machinery that runs afterwards understands only exceptions.

It is not so for us now: `unwrap()` is itself the `throw`, and it is called **in five places, in all controllers** (`book.controller.ts:23,29,30,36`, `loan.controller.ts:15`). Also `STATUS_BY_KIND` in the filter is not closed by a type: a new kind of error slips through silently and crashes the request at runtime (review finding WR-02).

## 10. What is shared and what is application-specific

The human's principle: **all shared machinery is hidden, the application is assembled on systems.** Shared things live in the shared layer and are used as rails; in application code there is only assembly on top of them. This is exactly how the production project is laid out: `packages/kernel` (error model, pipeline, assembly of checks), `packages/foundation` (pages, tokens, repliers, filters, error body, database codes) — while `apps/*` are assembled on them.

Hence the split: shared things are files in the shared layer, **not kinds**; application things are kinds.

| Name | Shared or kind | What is in it |
|---|---|---|
| application error model, nine codes | shared layer | code, reason, domain, per-field violations |
| page container | shared layer | `OffsetPage`, later `CursorPage` |
| page token and strategy | shared layer | encoding, version, next token |
| machinery for reading with a page limit | shared layer | check of the page size against the ceiling |
| replier | shared layer | the only place with `throw` |
| transport filter | shared layer | exception into the transport response |
| error body | shared layer | five fields and `errors[]` |
| field and system-level reasons | shared layer | `UPPER_SNAKE` sets |
| `*.constant-error-codes.ts` | **kind** | reasons of its own module |
| `*.constant-sort-keys.ts` | **kind** | closed set of sort keys (already exists) |
| `*.constant-sort-columns.ts` | **kind** | sort key to column or field (already exists) |
| `*.dto-request.ts` | **kind** | request shape — **a class with shape checks**, not an interface |
| `*.dto-response.ts` | **kind** | response shape (already exists) |
| `*.mapper-persistence-error.ts` | **kind** | storage error into an application error; we do not need it yet |
| `*.mapper-client-error.ts` | **kind** | external service error; not needed by us yet |

Hence the answer about `app-error.filter.ts`: the role is real, and such files exist in the production codebase — but there they are **shared files, not kinds**: `http-replier.ts`, `problem-details.ts`, `offset-page.ts` have no name component at all. Our `app-error.filter.ts` has one, and by the rule "a kind is a name component" it reads as a twenty-fifth kind that is not in the catalog. Rename it so that the name component does not read as a kind.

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
| empty token as the first page | **yes** | otherwise "no value" is expressed by the absence of the field |
| token as a structure with a version in `base64url` | **yes** | otherwise moving to a cursor would break clients |
| page limit in the read machinery | **yes** | a safeguard, belongs in configuration, not in logic |
| offset page with `totalSize` | **yes** | agreed |
| successful response without an envelope | **yes** | already the case |
| tables "code → status", closed by type | **yes** | closes WR-02 |
| the replier as the only place with `throw` | **yes** | because of this `throw` is currently in five places |
| accumulating rejections within a stage | no | the human's decision; the shape of `errors[]` remains an array |
| cursor-based page | no | the container and the strategy are ready to accept it |
| `localized_message` in a violation | no | there is one language; the place in the standard remains |
| domain error as a separate type, value objects, invariants, specifications | no | there is no domain, the entity is an empty interface |
| `instance` as a request trace | no | there is no trace; for now the request path, as RFC allows |
| translation of a storage and external service error | no | `Map` does not fail, there are no external calls |
| transports other than HTTP, gRPC trailer, `Status` codec | no | the project has only HTTP |
| batch route with `207` | no | not built in the production project either, only recorded |

The deferred items are not discarded: each one fits into a ready place without rewriting the path from section 9.

## 12. File names of shared machinery

Six questions were settled by the standard and the production code — there was nothing to choose, and that is the right outcome. The last question — the name `app-error.filter.ts` — is settled by a rule, not by a list of exceptions:

> **A shared machinery file has no member part in its name at all.** The kind is the part of the name after the dot, and this rule is now true without caveats. The only exception is `*.module.ts`.

In the production project the analogue is called `grpc-to-http.filter.ts`, so it does have a name part there — but there the catalog of kinds is built by a separate taxonomy (`platform/conformance/taxonomy.json`), not by a single rule. We have one rule, and it is cheaper to keep it exact than to maintain a list of exceptions: a list has to be checked against every new shared file, while a name without a dot needs no checking at all.

Hence the rename and the names of the new shared files:

| Was or will be | Name |
|---|---|
| `shared/app-error.filter.ts` | `shared/app-error-filter.ts` |
| application error model | `shared/app-error.ts` |
| replier | `shared/http-replier.ts` |
| error body | `shared/problem-details.ts` |
| page container | `shared/offset-page.ts` |
| page token and strategy | `shared/page-token.ts` |
| page size limit | `shared/pagination-bounds.ts` |
| field-level and system-level reasons | `shared/field-reasons.ts`, `shared/error-reasons.ts` |

The already existing `shared/app-result.ts`, `shared/pipeline.ts`, `shared/page.ts` comply with this rule and are not renamed (`page.ts` is absorbed by `offset-page.ts`).

## 13. The gap between the contract and `nest-library/`

What has to be done in the code so the project matches the contract. This is the subject of a separate phase, not an in-place edit.

| What | Where it is now |
|---|---|
| remove `throw` from controllers, introduce a replier | `unwrap()` in `book.controller.ts:23,29,30,36`, `loan.controller.ts:15` |
| nine error codes instead of three kinds | `shared/app-result.ts` |
| reason, domain and per-field violations in the error | absent entirely |
| close the "code → status" table with a type | `shared/app-error.filter.ts`, finding WR-02 |
| RFC 9457 error body in a separate file | a literal inside the filter |
| `UPPER_SNAKE` reason sets | absent entirely |
| `*.dto-request.ts` as a class with shape checks | interfaces, nothing to validate with; finding CR-01 |
| meaning checks as a validation step in the use case | absent entirely |
| remove shape checks from the request mapper | `toListBooksCriteria` checks both shape and meaning |
| roles of the pipeline steps | the single word `step` for four different roles |
| list request shape: token instead of offset, required fields | `list-books.dto-request.ts` uses `offset`/`size`, fields are optional |
| a page with `totalSize` instead of the current container | `shared/page.ts` |
| the page size limit goes into the shared read machinery | `list-books.constant-tuning.ts` plus a check in the mapper |
| rename shared files per section 12 | `shared/app-error.filter.ts` |

## 14. Sources

- `.planning/adrs/ADR-api-response-error-canon.md` of the production project (accepted 2026-06-05, decisions D-01…D-13) — the choice of standard, the shape of the error record, where the checks live, and the order of accumulation and failure.
- Code: `packages/kernel/src/{errors,app-errors,pipeline,field-reasons,error-reasons,assembly,to-field-violations}.ts`; `packages/foundation/src/external/pagination/*`; `packages/foundation/src/external/errors/{http-replier,problem-details,status-details,grpc-to-http.filter}.ts`; `packages/foundation/src/external/persistence/{read-spec,scoped-read}.ts`; `apps/gateway/src/infrastructure/inbound/rest/audience/groups/*`; `apps/audience/src/{application/use-cases/create-group.use-case.ts,domain/group/*}`.
- Google AIP-193 Errors; `google/rpc/{status,code,error_details}.proto`; RFC 9457 Problem Details; the gRPC error model.
