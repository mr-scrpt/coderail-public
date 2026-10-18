# Architecture of the golden project — agreed 2026-10-12

## Status

Agreed by the human in the 2026-10-12 session. This is the contract that the kind specs and the corpus of files with seeded violations are written against.

The contract consists of two documents, and they have equal standing:

- **this one** — layers, port ownership, storage, reads and writes, terminology, the catalog of kinds, configuration;
- **`docs/wire-contract.md`** — conversation across the process boundary: how data is requested, how successful responses are returned, how errors are returned, which check happens where. Agreed 2026-10-12, after phase 5.

The `nest-library/` project **has conformed to sections 1–8 of this document and to the wire contract since phase 6**: twenty-seven kinds, 92 files in `src/` (94 with the run and the import check), ports in `application`, adapters in `infrastructure`, separated reads and writes, shared machinery split across the `shared/kernel` and `shared/infrastructure` layers, configuration without magic values, run 85/85, preceded by `npm run check:imports`, which checks imports against the table in section 1. Appendix B in `docs/tz.md` describes an earlier shape and still has to be rewritten.

Basis for the decisions: the canon (Evans, Vernon, Fowler, Young, Cockburn, Martin), positions on anti-patterns (Ayende, Ben Morris, Microsoft EF Core), the practice of industrial stacks (Spring Data, Ardalis.Specification, Prisma) and the code of the user's production project. The specs and the canon format of the production project are **not copied**: everything here is formulated from scratch.

## 1. Layers and the direction of imports

Dependencies go only from the outside in. The inner never knows about the outer.

| Layer | What it contains | What it imports | What it never imports |
|---|---|---|---|
| `domain` | entities, their rules and field normalizers | the `zod` library; from the project, only `shared/kernel` | `application`, `infrastructure`, `bootstrap` |
| `application` | use cases, inputs, outputs, **all ports** | `domain`, `shared/kernel` | `infrastructure`, `bootstrap`, transport |
| `infrastructure` | adapters: controller, mappers, repositories | `application`, `domain`, `shared/kernel`, `shared/infrastructure` | `bootstrap`, a neighboring adapter |
| `bootstrap` | modules, config, server | all layers | no restrictions |

### Module `src/modules/<module>/` and the folders of kind families

A subject module lives in `src/modules/<module>/`: a layer is a folder, `<module>.module.ts` sits in the module root, and inside a layer files are arranged into kind-family folders (decision of 2026-10-14). A family folder appears together with the first file of its kind; there are no empty folders. A family folder does not change the import zone: the import rule below looks only at the layer, at the public API folder `api/` and at the adapter (`http`, `persistence`), and `npm run check:imports` derives them from the path the same way as before family folders.

```
src/modules/<module>/
  <module>.module.ts
  api/                 *.api.ts
  domain/              *.entity.ts  *.normalizer.ts
  application/
    ports/             *.repository.ts  *.queries.ts
    commands/          *.command.ts  *.command-handler.ts  *.context.ts  *.outcome.ts
    queries/           *.query.ts  *.query-handler.ts  *.context.ts  *.view.ts
    constants/         *.constant-error-codes.ts  *.constant-sort-keys.ts
  infrastructure/
    http/              *.controller.ts
      dto/             *.dto-request.ts  *.dto-response.ts
      mappers/         *.mapper-request.ts  *.mapper-response.ts
      constants/       *.constant-routes.ts
    persistence/
      repositories/    *.repository.ts  *.queries.ts  (technology at the start of the name)
      mappers/         *.mapper-persistence.ts
      records/         *.record.ts
      constants/       *.constant-sort-columns.ts
```

### Shared layer `shared/` and the import rule

Shared machinery lives in `src/shared/` and is split into layers, like the modules (phase 6, D-16):

```
src/shared/
  kernel/                       # no Nest, no HTTP, no storage
    app-result.ts  app-error.ts  error-reasons.ts  field-reasons.ts
    pipeline.ts  schema-check.ts  page.ts  sort-direction.ts  text-normalization.ts  filter-bounds.ts
  infrastructure/
    http/         http-replier.ts  app-error-exception.ts  problem-details.ts  app-error-filter.ts  validation-exception-factory.ts  canonical-integer.ts
    pagination/   page-token.ts  pagination-bounds.ts
    persistence/memory/   memory-store.ts  memory-persistence.module.ts  memory-read.ts
```

Numbers that are the same for the whole application live in `shared`: the page limit in `shared/infrastructure/pagination/pagination-bounds.ts`, the filter length in `shared/kernel/filter-bounds.ts`; a module holds no such numbers of its own, the schema (`*.query.ts`) and the number are kept apart (decision of 2026-10-15).

The import rule continues the phase 5 rule and is checked mechanically:

| From | Where it may import |
|---|---|
| `shared/kernel` | nothing from the project; from packages only `zod`; no Nest, no HTTP, no storage |
| `shared/infrastructure` | only `shared/kernel` |
| `modules/*/application` | only `shared/kernel` (and its own `domain`) |
| `modules/*/infrastructure` | `shared/kernel` and `shared/infrastructure` |
| `modules/*/api` | only `shared/kernel` |
| `bootstrap/`, `app.ts`, `main.ts`, `*.module.ts` | anything |

Only assembly files import the module `api/` folder: the `<module>.module.ts` of its own module and `app.module.ts`; an import of its own `api/` from `domain`, `application` or `infrastructure` of the same module is an `api-only-from-module` violation, and from another module it is `cross-module`, like any import from a foreign module; the `api/` file itself imports from the project only `shared/kernel` (violation `api`); details in §2, Links between modules.

The first layer is named `kernel` — the shared core, as in the production one: domain and application may import it, whereas the word `application` would forbid that by its meaning. Folder names are lowercase, hyphenated, singular (`memory`, not `inMemory`, under the adapter prefix `memory-book.*`), except for the folders of kind families, which are plural (`ports`, `commands`, `queries`, `constants`, `dto`, `mappers`, `repositories`, `records`). File names and paths are in `docs/wire-contract.md` §12.

## 2. Port ownership

There is one rule: **a port is declared by whoever needs it, and it is always the inner side that needs it.** Hence all ports live in `application` and all adapters in `infrastructure`.

There are no nested ports. A port under an adapter is not a port: it is an internal coupling of the adapter, and calling it a port blurs the boundary we are describing.

The shape of a port is determined by the purpose of the conversation, not by the storage technology. So there are as many ports as there are use cases that differ in meaning, not one universal port for all cases.

### Links between modules

The human's decision of 2026-10-15; in essence it closes IN-01 of the second review of phase 6 (loans read the books table by their own literal of its name). The rule:

- a module owns its tables, and nobody reads another module's table;
- for a foreign entity only the identifier is stored, and the fact as of the event is copied into the module's own record;
- a module exposes only the public API in the `api/` folder;
- the consumer declares its own port and imports nothing from the neighbor at any level;
- only the assembly (`app.module.ts`) links the consumer's port to the owner's API;
- many links across modules mean the modules should be merged.

How this works in Nest:

- **Owner.** `api/<module>.api.ts` holds the interface and token of what the module exposes; the types are its own, not derived from the port. In `<module>.module.ts` the token is bound by a factory to the module's own read port (`useFactory: (bookQueries: BookQueries): BookApi => bookQueries`, `inject: [BOOK_QUERIES]`) and only it is exported (`exports: [BOOK_API]`). An API method is the same third form of the read port, `existsById` (§4).
- **Consumer.** Its own port lives in `application/ports/` (`loan-book.queries.ts`), and the module has no adapter for this port. The module is dynamic: an empty `@Module({})` and a static `register(wiring)` that accepts from the assembly the source modules (`imports`) and the bindings of external ports (`providers`) and adds them to its own.
- **Assembly.** `app.module.ts` calls `LoanModule.register({ imports: [BookModule], providers: [binding of LOAN_BOOK_QUERIES by a factory from BOOK_API] })`. The type annotations of the factory (`(books: BookApi): LoanBookQueries => books`) make the compiler check that the shape of the owner's API fits the consumer's port.
- **Who needs an API.** Only a module that has a consumer gets an API. Today there is one link: loans ask books "does the book exist", and a loan stores only `bookId`. Loans have no API, since no neighbour asks them anything, and this difference comes from the question, not from a violation of symmetry.
- **Check.** Compliance is checked by `npm run check:imports`: `cross-module`, `api-only-from-module` and `api` (§1).

Samples:

- Cockburn: the application declares the ports, and a configurator plugs adapters into them.
- Seemann: Composition Root, the only place where modules are assembled together.
- Spring Modulith: the internal packages of a module are closed, only the API package is exposed.
- Vault: a module receives `SystemView` from the core on mount (`vault/mount.go:1824`) and never imports another module.
- Shopify: a component exclusively owns its data and talks to neighbors through a public API.
- eshop: an order line stores a copy of the product name and price as of the time of the order (`src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:42-45`).

## 3. Storage

**One contract per side, several implementations — one per storage.** Swapping the storage is swapping the adapter, a single binding line in the module.

| File | What it is |
|---|---|
| `book.repository.ts` | the write interface, a single one, lives in `application` |
| `memory-book.repository.ts` | the in-memory implementation |
| `pg-book.repository.ts` | Postgres implementation, when we get to it |

The same for reads: one `book.queries.ts` and one class per storage.

What follows from this:

- **There is no shared storage layer under the repositories.** Each adapter knows its own technology, that is its job. The option of "one repository plus a storage abstraction under it" was rejected: it is a generic repository, a known anti-pattern. A common interface of the "find by condition" kind defines no contract and leaks details, and filtering would have to be done either in memory, which is wrong for a database, or by handing the storage a query language of our own.
- **We do not write our own query language.** Evans himself calls translating a specification into the language of the storage a hard special task, and an ORM translates only an expression tree, not arbitrary predicate code. The price is two parallel representations of one rule.
- **The shape of the record belongs to the adapter**, not to the entity. A common record shape per entity would force all adapters to agree on one shape, and the very first Postgres breaks it with its column names, date types and keys. The entity crosses the boundary; the storage record never does.
- For an adapter on a `Map` the record will almost match the entity, and the mapper will be almost an identity. That is no reason to skip them: they are the boundary.

The storage technology is born in the shared machinery (phase 6, D-15): `shared/infrastructure/persistence/memory/memory-store.ts` is the `MemoryStore` class with named tables, the only place in the project where a `Map` is created. `memory-persistence.module.ts` creates it and provides it under the `MEMORY_STORE` token; an adapter takes a table by name, and the table name lives next to the record shape in `*.record.ts`. `MemoryStore` is a technology, like a database connection pool, not a shared storage layer: it knows no entities, no conditions and no pages; each adapter still builds the conditions and the record shape itself, so the ban on a shared storage layer above remains in force. A subject module is an import of the technology module plus port bindings; tomorrow `postgres/` and `disk/` will sit next to `memory/` in the same shape. The storage is shared only as a technology: a table is read only by the module that owns it, and nobody reads another module's table (§2, "Links between modules").

## 4. Reads and writes

The write and read sides are separated and named by role, as in eshop: the write port is `*.repository.ts` (`LoanRepository`), the read port is `*.queries.ts` (`LoanQueries`), and the adapter is a file of the same kind with the technology at the start of the name (`memory-loan.repository.ts`, `memory-loan.queries.ts`). The messages that come into the application and their handlers are named after CQRS (decision 2026-10-16), as in the textbook and in eshop (`src/Ordering.API/Application/Commands/CreateOrderCommand.cs` and `CreateOrderCommandHandler.cs`):

| Message | Handler | Output |
|---|---|---|
| command `*.command.ts` (`CreateLoanCommand`) | command handler `*.command-handler.ts` (`CreateLoanCommandHandler`) | `*.outcome.ts` |
| read query `*.query.ts` (`GetLoanQuery`, `ListLoansQuery`) | read query handler `*.query-handler.ts` (`GetLoanQueryHandler`, `ListLoansQueryHandler`) | `*.view.ts` |

Why the ports are named `Repository` and `Queries` (decision 2026-10-16): CQRS has two words, command and query; the word mutation is a third and superfluous one, and eshop does not have it. In eshop the write port is `IOrderRepository` (`src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs:6`), the read port is `IOrderQueries` (`src/Ordering.API/Application/Queries/IOrderQueries.cs:3`), the adapter puts the technology at the start of the name — `RedisBasketRepository` for `IBasketRepository` (`src/Basket.API/Repositories/RedisBasketRepository.cs:6`), and the messages and handlers next to them are named `CreateOrderCommand` and `CreateOrderCommandHandler`. The word "port" remains only as the name of the folder `application/ports/`. Previously the write handler was named with a GraphQL word, the read input with the Spring and Hibernate word for selection conditions, and the word `query` was taken by the read handler; now `query` names the message itself — the read query — and `queries` is the read port that answers such queries.

**The write port is narrow**: it holds only the write methods that a use case calls, today `add` in both modules. It returns entities. It has no lists, no search and no existence check: the existence check is the third shape of a read port method, below.

**The read port** has a method per use case, each with its own read query, and returns a projection in a page container. The list method returns `Promise<Result<Page<View>>>`: the slice, the bookmark and the limit are handled by the shared machinery `readOffsetPage`, which the adapter calls, and it can fail; the application sees neither the offset nor the bookmark. The page limit is one for the whole application — `PAGINATION.maxPageSize = 100`, a list has no limit of its own. The container is `{ items, nextPageToken, totalSize }`. List queries bypass the write port: the aggregate repository is needed for loading under a command, not for lists.

The third shape of a read port method is the existence check: when a use case needs only the fact «is there one», not an entity or a projection, the port declares a separate method with a yes or no answer, for example `existsById(id: string): Promise<boolean>`. The name is built from `existsBy` and the field the record is looked up by — `existsById`, `existsByBookId` — like `existsById` and the derived `existsBy…` queries in Spring Data; in Rails the same question is asked by `.exists?`. The method appears only where the use case does not need the entity, and always on the read port: the write port does not carry an existence check (decisions of 2026-10-14 on WR-05 and IN-02).

| What | Where it lives |
|---|---|
| read query: filter, search, sort, page | `application`, part of the port contract |
| sort keys | `application`, a closed set, typed from its own projection |
| condition, column names, `limit`, indexes, shape of the record | the adapter only |
| mapping of a sort key to a column or a field | the adapter only |

The application knows nothing about columns, and the adapter does not invent sort keys.

The page container lives in the shared layer and is not a kind. The page kind is chosen per query: offset allows jumping to any page but degrades with depth on Postgres; a cursor keeps speed at any depth but requires sorting by a unique field.

## 5. Terminology: what is a dto and what is not

By the original definition, a dto carries data across a process boundary: it is serialized, it has no behavior, and it exists for a call across the boundary. Inside one process it is not a dto but a data shape.

| Kind | A real dto | Why |
|---|---|---|
| `dto-request` | yes | arrives over the network, deserialized from the request body |
| `dto-response` | yes | serialized and sent over the network |
| `outcome` | no | does not leave the process, it is the output of a write use case |
| `view` | no | does not leave the process, it is a read projection |
| `query` | no | does not leave the process, it is a read query — the input of a read use case |
| `record` | no | does not leave the process and does not leave its adapter |

So `dto` is reserved for the wire only. The family gets a checkable meaning: a file of the `dto` family declares a shape that crosses the process boundary, is serializable and contains no behavior.

The word `result` is not used: it would collide with the `AppResult` wrapper.

## 6. Catalog of file kinds

Twenty-seven kinds. **A kind is the part of the file name after the dot, and this rule holds without exceptions.** The only exception is the module file `*.module.ts`. Files of the shared machinery (result, pipeline, page, replayer, filter, error body, reason sets, schema validation helper, text normalization primitive, edge failure factory, conversion of a query number to an integer, page machinery, filter bounds, in-memory store) have **no** such name part at all and so are not in the catalog by the rule itself, not by a list of exceptions — see `docs/wire-contract.md` §12.

### Write side

| Kind | What it holds |
|---|---|
| `*.command.ts` | command — the input of a write use case: a schema from the entity fields (`.pick`) and a type from it. Why `.pick` and not a separate schema: an explicit list of fields plus the field rules of the entity, like GitLab `permit` and the model checks (`app/controllers/projects/merge_requests/application_controller.rb:85-97`, `app/models/merge_request.rb:428-447`); a command needs its own schema only when the shape on the wire diverges from the entity rules (nomulus `DomainCommand.Create` — an EPP protocol message, `core/src/main/java/google/registry/model/domain/DomainCommand.java:112-132`) |
| `*.command-handler.ts` | command handler: a write use case on `Pipeline` with the roles `normalize` / `validate` / `step` / `map`, nothing in the header, step contexts in `*.context.ts` alongside; the step roles are named, see below |
| `*.outcome.ts` | output of a command handler; the file is named after its subject (`loan.outcome.ts`) |
| `*.repository.ts` | two roles depending on the layer: in `application/ports/` it is the write port, an interface and its token (`LoanRepository`, `LOAN_REPOSITORY`); in `infrastructure/persistence/repositories/` it is the adapter, a class with the technology at the start of the file name (`memory-loan.repository.ts`, `MemoryLoanRepository`), like eshop `IOrderRepository` and `OrderRepository` (`src/Ordering.Infrastructure/Repositories/OrderRepository.cs:3`) |

### Read side

| Kind | What it holds |
|---|---|
| `*.query.ts` | read query: a schema with read rules (filter lengths, sort keys, page) and the type inferred from it |
| `*.query-handler.ts` | read query handler: a read use case on `Pipeline` with the roles `normalize` / `validate` / `step` / `map`, nothing in the header, step contexts live in `*.context.ts` alongside |
| `*.view.ts` | read projection |
| `*.queries.ts` | two roles by layer: in `application/ports/` — the read port, an interface and its token (`LoanQueries`, `LOAN_QUERIES`); in `infrastructure/persistence/repositories/` — the adapter, a class with the technology at the start of the file name (`memory-loan.queries.ts`, `MemoryLoanQueries`), as in eshop `IOrderQueries` and `OrderQueries` (`src/Ordering.API/Application/Queries/OrderQueries.cs:3`) |

### Both sides

| Kind | What it holds |
|---|---|
| `*.context.ts` | step contexts of one use case; the file is named after the use case and sits next to it: `commands/create-loan.context.ts` beside the command handler, `queries/get-loan.context.ts` and `queries/list-loans.context.ts` beside the read query handlers; the first context holds the input under its key (`{ command: CreateLoanCommand }`, `{ query: GetLoanQuery }`), each next one is written as an intersection and adds what the step produced (`type AddedLoanContext = CreateLoanContext & { loan: Loan }`) |

### Domain, storage, dictionaries

| Kind | Layer | What it holds |
|---|---|---|
| `*.entity.ts` | `domain` | zod schema of the entity and the `z.infer` type from it, the single source of rules (D-08) |
| `*.normalizer.ts` | `domain` | normalization of entity fields: a field → core primitive table (trimming, plus lowercase for identifiers); pure functions that never reject |
| `*.record.ts` | `infrastructure` | record shape of one adapter and the name of its table |
| `*.mapper-persistence.ts` | `infrastructure` | entity to storage record and record to what the adapter returns; only the directions the adapter calls; paired with the adapter |
| `*.constant-sort-keys.ts` | `application` | the closed set of sort keys of its projection |
| `*.constant-sort-columns.ts` | `infrastructure` | mapping of a sort key to a column or field |
| `*.constant-error-codes.ts` | `application`, later `domain` too | the closed set of failure reasons of its own module, `UPPER_SNAKE` |

### HTTP

| Kind | What it holds |
|---|---|
| `*.dto-request.ts` | shape of the request body or parameters; **a class with shape checks**: type, presence, closed set; the rest is the schema. See `docs/wire-contract.md` §5 |
| `*.dto-response.ts` | shape of the response body |
| `*.mapper-request.ts` | wire request to a command or a read query |
| `*.mapper-response.ts` | use case output to a response |
| `*.controller.ts` | only imports and one class |
| `*.constant-routes.ts` | the module's route paths: the collection root and the item template, `as const`; the controller takes paths only from here, and there are no string paths in decorators (decision of 2026-10-16) |

### Public API of a module

| Kind | What it holds |
|---|---|
| `*.api.ts` | interface and token of what the module exposes to its neighbours; lives in `modules/<module>/api/`; the types are its own, imports only `shared/kernel`; it is imported only by assembly files (§1, §2) |

### Assembly

| Kind | What it holds |
|---|---|
| `*.schema-config.ts` | zod schema of the environment |
| `*.module-config.ts` | assembly of the config and its delivery through a token |
| `*.constant-token.ts` | tokens that have no port of their own |
| `*.constant-tuning.ts` | assembly numbers: host, shutdown timeout; modules of this kind have none |

### Rules shared by several kinds

- **Names of inputs and outputs: input per question, output per subject** (decision of 2026-10-16). An input is named after the question: `create-loan.command.ts`, `get-loan.query.ts`, `list-loans.query.ts`; a handler is named after its input: `create-loan.command-handler.ts`, `get-loan.query-handler.ts`. An output is named after the subject: `loan.outcome.ts`, `loan.view.ts`; the single projection `loan.view.ts` answers both "give one" and "give a list". Samples: eshop `src/Ordering.API/Application/Queries/OrderViewModel.cs` — the projections file is named after the subject, with `Order` for `GetOrderAsync` and `OrderSummary` for `GetOrdersFromUserAsync`; nomulus `core/src/main/java/google/registry/model/eppoutput/CreateData.java` — the create output is `DomainCreateData`, `HostCreateData`.
- **A dependency field — a port, handler or service received through the constructor — and a constructor or factory parameter through which a dependency arrives are named after their own type with a lowercase first letter** (`loanRepository: LoanRepository`, `createLoanCommandHandler: CreateLoanCommandHandler`, `memoryStore: MemoryStore`, `useFactory: (bookQueries: BookQueries)`); internal state and functions are not covered by the rule (decision of 2026-10-16; extended to parameters by the decision of 2026-10-18). Samples: eshop `src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:9-13` (`_orderRepository: IOrderRepository`, `_identityService: IIdentityService`, `_mediator: IMediator`); nomulus `core/src/main/java/google/registry/flows/domain/DomainCreateFlow.java:215-226` (`extensionManager: ExtensionManager`, `historyBuilder: DomainHistory.Builder`).
- **Nothing in the use case header** (decision of 2026-10-16). Between the imports and the handler class there are no types, constants or functions. Step contexts live in their own kind `*.context.ts` next to the use case and are written through intersection, not through interface inheritance. Previously contexts were the single exception to the rule "a type lives in its own kind"; the exception is removed, and the rule holds without reservations, like the kind-in-file-name rule (`docs/wire-contract.md` §12).
- **A controller declares no types and contains no private mappers.** The route body: build the input with the request mapper, call the use case once, project the response with the response mapper.
- **A mapper is an object of pure functions**, not a class. Method names start with `to`.
- **A request mapper does not validate.** It only transfers. The edge checks the shape, the validation step of the use case checks the meaning.
- **A port carries its own token** in the same file. A separate token file is needed only for tokens that have no port.
- **The roles of use case steps are named in the pipeline itself**, not guessed from the method body. A step that brings the input to the norm; a step that validates; a step that does the work; an output assembly that by type cannot fail. The single word `step` for all roles is not enough: identically named steps of different meaning are exactly the "kind with two faces" that must not exist. Four roles and four chain states by type (D-05…D-07; the `normalize` role is the decision of 2026-10-14 on IN-01): `Pipeline.start<CreateLoanContext>()` opens a state with only `normalize`; after it, only `validate`; after `validate`, `step` and `map`; after `map`, only `run`. A forgotten `normalize` or `validate`, a second `normalize` or `validate`, a `step` before `validate` and a `step` after `map` do not compile. `normalize` is exactly one and first, synchronous and pure: it returns a context with the fields brought to the norm by the domain normalizers, and cannot fail; `validate` is exactly one and right after it, and checks only the input against the schema (`checkSchema`); state checks ("the book exists", "the book is free") are a `step`; `map` cannot fail. Read use cases are built with the same chain. There is a single entry into the pipeline, `Pipeline.start()`; the state classes from `pipeline.ts` are not exported, so a chain without `normalize` and `validate` cannot be assembled (decision of 2026-10-18 on IN-02).
- **Checks are split across steps.** The edge checks only the shape, four checks and the list is closed: field type (`WRONG_TYPE`), presence of a required field (`FIELD_REQUIRED`), admissibility of a value from a set and rejection of extra fields (`VALUE_NOT_ALLOWED`). Meaning — length, bounds, admissible state — only inside. While there are no value objects, the meaning lives in a check step in the use case; with the move to DDD it moves into value objects and the step disappears. Details: `docs/wire-contract.md` §5.
- **Normalization is its own stage between the edge and the rules** (decision of 2026-10-14 on IN-01). The input passes three places: the edge checks the shape (`*.dto-request.ts`); the first use case role `normalize` brings values to the norm with a domain normalizer (`*.normalizer.ts` next to the entity, a table of "entity field that arrives from outside → kernel primitive"; for text fields the primitive is `normalizeText` (trims whitespace at the edges), for identifiers `normalizeUuid` (trimmed with the same `normalizeText` and lowercased, since a UUID per RFC 9562 is case-insensitive while the storage looks up by exact string; decision of 2026-10-18 on WR-03), both in `shared/kernel/text-normalization.ts`; it cannot fail); the `validate` role checks the rules against the schema. The schema only validates and changes nothing: there is no trimming in the zod chains, a string that is empty after normalization fails `min(1)` and gets `LENGTH_OUT_OF_RANGE`. The normalized value is what gets stored. A read query field that the entity does not have is normalized with a kernel primitive right in the use case (`search` of the book list). Trimming in `src` is written in one place, in the primitive. This is how `strip_attributes!` before `before_validation` in GitLab, `normalizes` in Rails and `PrepareForCreate` before `Validate` in Kubernetes work. Only the edge checks type and shape, the type is not rechecked inside; meaning (emptiness, length, page bounds, including `skip ≥ 0` in `readOffsetPage`) is checked by the use case and the machinery themselves, without relying on the edge (decision of 2026-10-18 on WR-01 and WR-02; GitLab `app/models/project.rb:684-690` checks emptiness, length and format, but not type; Nomulus `RequestParameters.java:70,92` answers 400 on type and presence at the edge).
- **The storage technology is not visible above its adapter.** A subject module imports `MemoryPersistenceModule` and binds a port to an adapter; this is a single binding line, and the adapter class name in it is legitimate; there is nothing else in the module. The storage is born in the shared machinery (`MemoryStore`), and the adapter takes its table by name. With a second adapter, one import line and the adapter class names change; nothing changes above the adapters.

## 7. Configuration

- One zod schema per application, with no default values and no `optional`: a missing variable must fail, not be substituted silently.
- Environment variables are read in **exactly one place**. A variable name never appears as a string in application code.
- A value reaches the application through an injection token. The consumer is given a narrow slice, not the whole set.
- Magic values are: a port literal, a host without a constant, a string injection token instead of a symbol, an inline numeric timeout.

## 8. What remains unresolved

- Whether to build a second adapter right away, for example a file-based one next to the `Map`-based one, so that swapping is verifiable and the adapter kinds have two members each.
- Appendix B in `docs/tz.md` describes the old shape of the project and must be rewritten for this contract.
- Moving to DDD: value objects, invariants, specifications, a domain error as a separate type, accumulation of failures. Decided to do later; room for it is left (`docs/wire-contract.md` §11).

Closed by phase 6: shape validation at the edge (request classes) and meaning validation in the use case (the `validate` step by schema) are done; the store is born in the shared machinery, not in the module (backlog 999.2). The list route with filter, search and page was done in phase 5.

## 9. Sources

- Eric Evans, Domain-Driven Design, 2003: ch. 6 on the repository, ch. 9 on the specification. The repository does not give the client the flexibility of a query language; translating a specification into the store language is a hard special task.
- Vaughn Vernon, Implementing Domain-Driven Design, 2013, ch. 12: a query optimal for the use case; pagination as a parameter of a specific method.
- Martin Fowler, Patterns of Enterprise Application Architecture, 2002: Query Object and how it differs from the repository. Plus Role Interface, 2006: narrow interfaces per interaction instead of one general one.
- Greg Young: a specification answers yes or no about one object and lives in the domain, a query object does the selection and lives in infrastructure. A thin read layer bypassing the repository.
- Alistair Cockburn, Hexagonal Architecture, 2005: a port as a designated conversation, ports are owned by the application, there are no nested ports.
- Robert C. Martin, The Clean Architecture, 2012: the data access interface in the inner circle, all SQL confined to the outer layer.
- Ayende Rahien and Ben Morris: the generic repository as an anti-pattern. Microsoft, EF Core documentation: the section on the repository not being required.
- Prisma, pagination documentation: offset versus cursor and the limits of their applicability.
- Mark Seemann, Composition Root, 2011 (the ploeh blog post of 2011-07-28 and the book "Dependency Injection in .NET"): the single place in the application where modules are composed together, at the entry point.
- Spring Modulith, reference, Fundamentals section: the base package of a module is the only one that other modules may reference, subpackages are internal; checked with `ApplicationModules.verify()`.
- HashiCorp Vault, `vault/mount.go:1824`, `newLogicalBackend`: a module receives `SystemView` from the core at mount time and does not import another module.
- Shopify Engineering, Kirsten Westeinde, «Deconstructing the Monolith», 2019-02-21: «Each component defined a clean dedicated interface with domain boundaries expressed through a public API and took exclusive ownership of its associated data».
