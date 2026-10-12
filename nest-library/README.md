# nest-library

A golden mini-project of the architecture: NestJS 11, TypeScript strict, in-memory storage. The README shows how the contract landed in code. The contract itself is two documents:

- [`docs/architecture.md`](../docs/architecture.md) — layers, ports, storage, reads and writes, terminology, kind catalog, configuration. **The project matches sections 1–7**: everything listed below is done here.
- [`docs/wire-contract.md`](../docs/wire-contract.md) — conversation across the process boundary: request, successful response, error, which check goes where. Agreed later, after phase 5. **The project does not match it yet**: the gap is listed in section 13 of that document and is closed by a separate phase.

In short, what is missing: request shape checks (request shapes are interfaces, so there is nothing to check with), meaning checks in use cases, nine error codes instead of three kinds, an error body per RFC 9457, a single `throw` in the replier instead of five in controllers, named step roles in the pipeline, a page on a token instead of an offset.

## How to build and run

```
npm ci
npm run build
npm run smoke
npm start
```

`npm run build` compiles the project with strict `tsc` into `dist/`. `npm run smoke` starts the application inside the process (no separate port and no network except local HTTP) and runs fourteen cases in a row across four routes. `npm start` starts the application for manual checking — but only if the `PORT` environment variable is set: without it the application fails deliberately, rather than silently substituting a port (section 7 of `docs/architecture.md`). Example: `PORT=3000 npm start`.

## Layers and import direction

| Layer | What it contains | Imports | Never imports |
|---|---|---|---|
| `domain` | entities and their rules | nothing from the project layers | `application`, `infrastructure`, `bootstrap` |
| `application` | use cases, inputs, outputs, all ports | `domain` | `infrastructure`, `bootstrap`, transport |
| `infrastructure` | adapters: controller, mappers, repositories | `application`, `domain` | `bootstrap`, a neighboring adapter |
| `bootstrap` | modules, config, server | all layers | no restrictions |

Modules live in `nest-library/src/modules/<module>/`: `domain/` (entity), `application/` (use cases, ports, inputs, outputs, criteria, projections), `infrastructure/persistence/` (storage adapters, record shapes, persistence mappers), `infrastructure/http/` (controller, dto, wire mappers); `<module>.module.ts` sits at the module root.

## Four routes

| Route | What it does | Run cases |
|---|---|---|
| `POST /books` | creates a book through a narrow writing port | `POST /books x3 201` |
| `GET /books/:id` | reads one book through a reading port, a criterion and a projection | `GET /books/:id 200`, `GET /books/unknown 404` |
| `GET /books` | a list with an author filter, search, sorting by a closed set of keys and an offset page | `GET /books empty 200`, `GET /books?author 200`, `GET /books?search 200`, `GET /books?sort 200`, `GET /books?offset&size 200`, `GET /books?sort=unknown 400`, `GET /books?size=9999 400`, `GET /books?search=long 400` |
| `POST /loans` | loans a book to a reader through two writing ports: take the book, check the rule "a loaned book cannot be loaned" with a deliberately named finder, add the loan | `POST /loans 201`, `POST /loans 409`, `POST /loans 404` |

The loan rule is decided on the entity obtained from the loans writing port (`findActiveByBookId`), not on a projection and not by a reading port — the `loan` module has no reading port at all in this phase (section 4 of `docs/architecture.md`).

The full list of fourteen `npm run smoke` run cases, in output order: `GET /books empty 200`, `POST /books x3 201`, `GET /books/:id 200`, `GET /books/unknown 404`, `GET /books?author 200`, `GET /books?search 200`, `GET /books?sort 200`, `GET /books?offset&size 200`, `GET /books?sort=unknown 400`, `GET /books?size=9999 400`, `GET /books?search=long 400`, `POST /loans 201`, `POST /loans 409`, `POST /loans 404`. Any mismatch gives a non-zero exit code and a line with the word `FAILED`; on a full match — `SMOKE PASSED 14/14`.

## Catalog of twenty-four file kinds

The kind is determined by the second-to-last dot-separated element of the file name: `<name>.<kind>.ts`. The only exception is the module file (`*.module.ts`). Files of shared machinery have no compound name part at all, and therefore are not a kind by the rule itself: `shared/app-result.ts`, `shared/pipeline.ts`, `shared/page.ts`.

There is one violation of this rule in the project: `shared/app-error.filter.ts` is a shared file, but with a compound name part, so it reads as a twenty-fifth kind that is not in the catalog. Per `docs/wire-contract.md` §12 it is renamed to `app-error-filter.ts`; the rename is part of the same gap.

### Write side

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.command.ts` | `application` | input of a write use case | `nest-library/src/modules/book/application/create-book.command.ts`, `nest-library/src/modules/loan/application/create-loan.command.ts` |
| `*.mutation.ts` | `application` | a write use case on `Pipeline`, the header holds only step contexts | `nest-library/src/modules/book/application/create-book.mutation.ts`, `nest-library/src/modules/loan/application/create-loan.mutation.ts` |
| `*.outcome.ts` | `application` | output of a write use case | `nest-library/src/modules/book/application/created-book.outcome.ts`, `nest-library/src/modules/loan/application/created-loan.outcome.ts` |
| `*.port-mutation.ts` | `application` | write interface and its token | `nest-library/src/modules/book/application/book.port-mutation.ts`, `nest-library/src/modules/loan/application/loan.port-mutation.ts` |
| `*.repository-mutation.ts` | `infrastructure` | write adapter, technology at the start of the file name | `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts`, `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts` |

### Read side — one member each, by design

Only books have a second read route: in this phase loans have one write use case and no read use cases at all (section “Scope boundaries” of `05-CONTEXT.md`). The five read kinds have nothing to compare until the `loan` module gets its own read use case — this is not unfinished work but a direct consequence of the phase 5 scope.

| Kind | Layer | What it holds | Member |
|---|---|---|---|
| `*.criteria.ts` | `application` | read input: filter, search, sorting, page | `nest-library/src/modules/book/application/get-book.criteria.ts`, `nest-library/src/modules/book/application/list-books.criteria.ts` |
| `*.query.ts` | `application` | read use case | `nest-library/src/modules/book/application/get-book.query.ts`, `nest-library/src/modules/book/application/list-books.query.ts` |
| `*.view.ts` | `application` | read projection — one member, loans have no read use case | `nest-library/src/modules/book/application/book.view.ts` |
| `*.port-query.ts` | `application` | read interface and its token — one member, loans have no read port | `nest-library/src/modules/book/application/book.port-query.ts` |
| `*.repository-query.ts` | `infrastructure` | read adapter — one member, loans have no read adapter | `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts` |

The `criteria` and `query` kinds formally have two files each (one per book use case — `get-book` and `list-books`), but both members belong to the same `book` module; there is no comparison between the `book` and `loan` modules for them, for the same reason as for `view`, `port-query` and `repository-query`.

### Domain, storage, dictionaries

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.entity.ts` | `domain` | entity interface | `nest-library/src/modules/book/domain/book.entity.ts`, `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `*.record.ts` | `infrastructure` | record shape of a single adapter | `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts`, `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts` |
| `*.mapper-persistence.ts` | `infrastructure` | entity and storage record in both directions, paired with the adapter | `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts`, `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts` |
| `*.constant-sort-keys.ts` | `application` | closed set of sort keys derived from its own projection — one member, loans have no projection to sort | `nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts` |
| `*.constant-sort-columns.ts` | `infrastructure` | mapping of a sort key to a field — one member, loans have no sort keys | `nest-library/src/modules/book/infrastructure/persistence/memory-book-sort.constant-sort-columns.ts` |

### HTTP

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.dto-request.ts` | `infrastructure` | shape of a request body or parameters — a book has three shapes (create, read one, read list), a loan has one | `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts`, `nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts`, `nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts`, `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts` |
| `*.dto-response.ts` | `infrastructure` | shape of a response body | `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts`, `nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts` |
| `*.mapper-request.ts` | `infrastructure` | request to a command or to criteria | `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`, `nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts` |
| `*.mapper-response.ts` | `infrastructure` | use case output to a response | `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`, `nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts` |
| `*.controller.ts` | `infrastructure` | only imports and one class | `nest-library/src/modules/book/infrastructure/http/book.controller.ts`, `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |

### Assembly

| Kind | Layer | What it contains | Members |
|---|---|---|---|
| `*.schema-config.ts` | `bootstrap` | zod schema of the environment — one member, there is one schema for the whole application | `nest-library/src/bootstrap/config/env.schema-config.ts` |
| `*.module-config.ts` | `bootstrap` | assembling the config and providing it through a token — one member, there is one config | `nest-library/src/bootstrap/config/app-config.module-config.ts` |
| `*.constant-token.ts` | varies | tokens that have no port of their own | `nest-library/src/bootstrap/config/app-config.constant-token.ts`, `nest-library/src/modules/book/infrastructure/persistence/memory-book-table.constant-token.ts`, `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts` |
| `*.constant-tuning.ts` | varies | numbers: host, shutdown timeout, page and text limits | `nest-library/src/bootstrap/config/server.constant-tuning.ts`, `nest-library/src/modules/book/application/list-books.constant-tuning.ts` |

Count by kind: `command` 2, `mutation` 2, `outcome` 2, `port-mutation` 2, `repository-mutation` 2, `criteria` 2, `query` 2, `view` 1, `port-query` 1, `repository-query` 1, `entity` 2, `record` 2, `mapper-persistence` 2, `constant-sort-keys` 1, `constant-sort-columns` 1, `dto-request` 4, `dto-response` 2, `mapper-request` 2, `mapper-response` 2, `controller` 2, `schema-config` 1, `module-config` 1, `constant-token` 3, `constant-tuning` 2. Total: 44 kind files.

The twenty-fifth kind of the catalog — `*.constant-error-codes.ts`, the set of failure reasons of its own module — has no members in the project yet: it was introduced by the wire contract, which was agreed after phase 5.

## Files outside the kind catalog

Nine files of the project belong to no kind — modules, the shared layer, entry points and the run:

- `nest-library/src/main.ts` — the process entry point: takes the config, starts the application, listens for `SIGTERM`
- `nest-library/src/app.ts` — builds the Nest application instance and attaches `AppErrorFilter`
- `nest-library/src/app.module.ts` — root module, assembles `AppConfigModule`, `BookModule`, `LoanModule`
- `nest-library/src/shared/app-result.ts` — result wrapper (`Result`, `AppResult`, `ok`/`err`/`unwrap`) and the error type `AppError`
- `nest-library/src/shared/pipeline.ts` — chain of steps of a write use case
- `nest-library/src/shared/app-error.filter.ts` — translation of the error type into an HTTP code
- `nest-library/src/shared/page.ts` — the `Page<T>` page container, shared layer, not a file kind
- `nest-library/src/modules/book/book.module.ts` — book module: binding of ports to adapters
- `nest-library/src/modules/loan/loan.module.ts` — loan module: binding of the port to the adapter and import of the book module for its write port

Plus the run `nest-library/test/smoke.ts`, which is not a file kind either. 44 kind files + 9 outside the catalog + 1 run = 54 `.ts` files in the project.

## What the project does not have and why

Not unfinished work — the human's decisions on scope, recorded in [`05-CONTEXT.md`](../.planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-CONTEXT.md):

- **second storage adapter** — in this phase there is one in-memory adapter per side; no decision from the human about a second adapter (for example, file-based) has been received. Requirement for the code: adding a second adapter later changes no file above `infrastructure/persistence/` — the technology name and the record shape are not mentioned in `application`, `domain` or the HTTP layer;
- **value objects, invariants, aggregates** — the entity stays an interface without behavior;
- **authorization** — the routes have none, the learning project does not model users with permissions;
- **transactions** — the storage is in memory, a single operation is atomic by the construction of `Map`, but there are no cross-aggregate transactions in the code;
- **returning a book (`returnedAt`)** and the **`member` module** — the reader stays a `memberId` string in the command, a loan is not closed by a second route;
- **read side of the `loan` module** — in this phase loans have one write use case and no read use cases, so the five read kinds have one member each (see the section “Read side” above);
- **file kind specs and the corpus of files with seeded violations** — the subject of the next phase, after the architecture agreement, which is recorded in `docs/architecture.md`.

## Old kinds that are gone

The six kinds of phase 4 — `service`, `repo-result`, `repository`, `mapper`, `controller` in the old meaning (a controller with types and a private mapper in the header) — did not stay in the project. They were replaced by the catalog of twenty-four kinds in the section above.
