# Architecture of the golden project — agreed 2026-10-12

## Status

Agreed by the human in the 2026-10-12 session. This is the contract that the kind specs and the corpus of files with seeded violations are written against.

The contract consists of two documents, and they have equal standing:

- **this one** — layers, port ownership, storage, reads and writes, terminology, the catalog of kinds, configuration;
- **[wire-contract.md](wire-contract.md)** — the conversation across the process boundary: how data is requested, how successful responses are returned, how errors are returned, which check applies where. Agreed on 2026-10-12.

The project [bookhub/apps/library/](../bookhub/apps/library/) **conforms to sections 1–9 of this document and to the wire contract**; it is an application of the monorepo [bookhub/](../bookhub/), and the shared machinery is moved out into the `@packages/*` packages (§1, "Layout of the monorepo [bookhub/](../bookhub/)"). Live numbers — files, end-to-end cases, cases of contract and module checks, import rules — are not recorded here: the list of cases is the `describe` and `it` names in the tests themselves, and the count comes from the output of the checks, `npx nx run-many -t test` from [bookhub/](../bookhub/) (§1, "Layout of the checks"). Appendix B in [tz.md](tz.md) describes an earlier shape and still has to be rewritten.

Basis for the decisions: the canon (Evans, Vernon, Fowler, Young, Cockburn, Martin), positions on anti-patterns (Ayende, Ben Morris, Microsoft EF Core), the practice of industrial stacks (Spring Data, Ardalis.Specification, Prisma) and the code of the user's production project. The specs and the canon format of the production project are **not copied**: everything here is formulated from scratch.

## 1. Layers and the direction of imports

Dependencies go only from the outside in. The inner never knows about the outer.

| Layer | What it contains | What it imports | What it never imports |
|---|---|---|---|
| `domain` | entities, their rules and field normalizers | the `zod` library; of the `@packages/*` packages only `@packages/core` | `application`, `infrastructure`, `bootstrap` |
| `application` | use cases, inputs, outputs, **all ports** | `domain`, `@packages/core` | `infrastructure`, `bootstrap`, transport |
| `infrastructure` | adapters: controller, mappers, repositories | `application`, `domain`, `@packages/core`, `@packages/transport-*`, `@packages/persistence-*`, `@packages/identity` | `bootstrap`, a neighbouring adapter |
| `bootstrap` | modules, config, server | all layers | no restrictions |

### Layout of the monorepo [bookhub/](../bookhub/)

The code lives in the monorepo [bookhub/](../bookhub/) on pnpm workspaces ([pnpm-workspace.yaml](../bookhub/pnpm-workspace.yaml): `apps/*`, `packages/**`) with Nx on top: Nx projects are derived from the `package.json` of the parts, the tag and type of a part are in the `nx` field of the same file, and the tasks are its `scripts`.

```
bookhub/                          nx.json  pnpm-workspace.yaml  eslint.config.mjs  tsconfig.base.json
  apps/
    library/                      @apps/library — books and loans; new scopes go here as modules
  packages/
    identity/                     @packages/identity — project passport; taken only by applications
    core/                         @packages/core
    transport/
      http/                       @packages/transport-http
    persistence/
      memory/                     @packages/persistence-memory
```

`apps/` holds applications. `packages/identity/` is the project passport `PROJECT` (the project name and the base of error URIs `urn:<project>:error`), shared by all applications of the project; only applications take it, the foundation does not know the passport (the ban is the `scope:identity` tag in `depConstraints`). An application's own are the passport `APP` and its own `.env`; the layout of settings by level and the path of values to the packages are in §7. `packages/` is shared code by responsibility: the core `core`, transport `transport/<technology>`, storage `persistence/<technology>`; within a responsibility, by technology. The package name is `@packages/<responsibility>-<technology>`, the core has no technology: `@packages/core`. Further parts follow the same shape: a database adapter is `bookhub/packages/persistence/<tech>/` (package `@packages/persistence-postgres`), a broker is `messaging/<technology>/`, shared contracts are `contracts/`, a second application is `apps/notifications/`; the tags `scope:messaging` and `scope:contracts` are already in `depConstraints`.

| Part | Path | Nx label | May depend on |
|---|---|---|---|
| `@apps/library` | [bookhub/apps/library/](../bookhub/apps/library/) | `type:app` | parts tagged `scope:core`, `scope:transport`, `scope:persistence`, `scope:messaging`, `scope:contracts`, `scope:identity`; not from an application (`type:app`) |
| `@packages/identity` | [bookhub/packages/identity/](../bookhub/packages/identity/) | `scope:identity` | no part |
| `@packages/core` | [bookhub/packages/core/](../bookhub/packages/core/) | `scope:core` | no part |
| `@packages/transport-http` | [bookhub/packages/transport/http/](../bookhub/packages/transport/http/) | `scope:transport` | `scope:core` |
| `@packages/persistence-memory` | [bookhub/packages/persistence/memory/](../bookhub/packages/persistence/memory/) | `scope:persistence` | `scope:core` |

**A new scope is a module inside `library`** (the human's decision). By default a new subject scope becomes a module `bookhub/apps/library/src/modules/<module>/` next to `book` and `loan`, of the same shape (below), not a new package and not a new application. A package is shared machinery by responsibility and has no subject in it. A scope becomes a separate application only if it needs its own database and talks to the rest only through events, like the future notifications. That is how eshop does it: services are split by their own database and load, not by words. Otherwise the simple question "does the reader have debts" would become an event or a network call.

**Two import checks**, both part of `npx nx run-many -t build lint test` from [bookhub/](../bookhub/):

- **between parts** — the ESLint rule `@nx/enforce-module-boundaries` in [eslint.config.mjs](../bookhub/eslint.config.mjs), by the tags from the table above (`depConstraints`); run with `npx nx run-many -t lint` from [bookhub/](../bookhub/) (outside this directory the rule does not see the project graph and is silently skipped); permanent examples of violations are in [bookhub/apps/library/test/architecture/cases/workspace/](../bookhub/apps/library/test/architecture/cases/workspace/), one directory per ban, test [workspace.test.ts](../bookhub/apps/library/test/architecture/workspace.test.ts);
- **inside an application** — the eslint-plugin-boundaries rules and `no-restricted-imports` in [eslint.config.mjs](../bookhub/eslint.config.mjs), the rule names are unchanged: layers, modules, adapters, and which `@packages/*` package takes which layer — the table below; permanent examples are in [bookhub/apps/library/test/architecture/cases/layers/](../bookhub/apps/library/test/architecture/cases/layers/), one directory per rule, test [layers.test.ts](../bookhub/apps/library/test/architecture/layers.test.ts).

**A package is imported only through its entry point** `@packages/<name>`: the package's `exports` field holds only `"."` (the package's `src/index.ts` file), so a deep import `@packages/<name>/...` fails in both `tsc` and Node, and ESLint flags it with the rule `project-entry` (the built-in `no-restricted-imports` in [eslint.config.mjs](../bookhub/eslint.config.mjs)) in any application file, including the assembly.

### Module `src/modules/<module>/` and the folders of kind families

A subject module lives in `src/modules/<module>/`: a layer is a folder, `<module>.module.ts` is at the module root, and inside a layer the files are arranged in folders of kind families (decision of 2026-10-14). A family folder appears together with the first file of its kind, there are no empty folders. A family folder does not change the import zone: the import rule below looks only at the layer, the public API folder `api/` and the adapter (`http`, `persistence`), and the eslint-plugin-boundaries elements in [eslint.config.mjs](../bookhub/eslint.config.mjs) take them from the path the same way as before family folders.

```
src/modules/<module>/
  <module>.module.ts
  api/                 *.api.ts
  domain/              *.entity.ts  *.normalizer.ts
  application/
    ports/             *.repository.ts  *.queries.ts
    commands/          *.command.ts  *.command-handler.ts  *.context.ts  *.outcome.ts
    queries/           *.query.ts  *.query-handler.ts  *.context.ts  *.view.ts
    constants/         *.constant-error-codes.ts  *.constant-sort-keys.ts  *.constant-tuning.ts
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

### The `@packages/*` packages and the import rule

The shared machinery lives in packages by responsibility (formerly a shared layer of the application, split by layers). The entry point of each package is `src/index.ts`:

```
bookhub/packages/core/src/                  @packages/core — no Nest, no HTTP, no storage; of the packages only zod
  app-result.ts  app-error.ts  error-reasons.ts  field-reasons.ts
  pipeline.ts  transaction.ts  schema-check.ts  page.ts  page-request-check.ts  pagination-bounds.ts
  sort-direction.ts  text-normalization.ts  filter-bounds.ts
bookhub/packages/transport/http/src/        @packages/transport-http — the HTTP edge
  http-transport.module.ts  http-reasons.ts  array-body-pipe.ts  http-replier.ts  app-error-exception.ts
  problem-details.ts  app-error-filter.ts  validation-exception-factory.ts  canonical-integer.ts
bookhub/packages/persistence/memory/src/    @packages/persistence-memory — in-memory storage and the page slice
  memory-store.ts  memory-transaction.ts  memory-persistence.module.ts  page-token.ts
```

Numbers that are the same for the whole application live in the core: the page limit is [pagination-bounds.ts](../bookhub/packages/core/src/pagination-bounds.ts), the filter length is [filter-bounds.ts](../bookhub/packages/core/src/filter-bounds.ts); the page request check (size, token, offset) is done by the core, `checkPageRequest` in [page-request-check.ts](../bookhub/packages/core/src/page-request-check.ts), while the token structure ([page-token.ts](../bookhub/packages/persistence/memory/src/page-token.ts)) and the slice stay in the storage package; the schema (`*.query.ts`) and the number are kept apart (decision of 2026-10-15). A number of a single module lives in the module's own `*.constant-tuning.ts`, in its `application/constants/`: the first such is the loan period `LOAN_PERIOD = { durationMs: 1209600000 }` (14 days) in [loan.constant-tuning.ts](../bookhub/apps/library/src/modules/loan/application/constants/loan.constant-tuning.ts) (before that a module held no numbers of its own). The unit is in the field name, as with `shutdownTimeoutMs`. Where each setting lives and how a value reaches a package is in §7.

The import rule is checked mechanically: the first three lines are `@nx/enforce-module-boundaries` between parts, the rest are ESLint rules inside the application: eslint-plugin-boundaries and `no-restricted-imports`.

| From | Where it may import |
|---|---|
| `@packages/identity` | no part of `@packages/*` |
| `@packages/core` | no part of `@packages/*`, and not the passport `@packages/identity` either; of the packages only `zod`; no Nest, no HTTP, no storage |
| `@packages/transport-*`, `@packages/persistence-*` | of the parts only `@packages/core`; the passport `@packages/identity` is not allowed |
| `modules/*/domain` | its own `domain`; of the packages `zod` and `@packages/core` |
| `modules/*/application` | only `@packages/core` (and its own `domain`) |
| `modules/*/infrastructure` | `@packages/core`, `@packages/transport-*`, `@packages/persistence-*` and `@packages/identity` (and its own `application`, `domain`, its own adapter) |
| `modules/*/api` | only `@packages/core` |
| `bootstrap/`, [app.ts](../bookhub/apps/library/src/app.ts), [main.ts](../bookhub/apps/library/src/main.ts), `*.module.ts` | anything; a `@packages/*` package only through its entry point |

The rules inside the app are defined in [eslint.config.mjs](../bookhub/eslint.config.mjs). A rule name is the name of its meaning: it appears at the start of the ESLint message (`cross-module: import from another module`); for the default layer denial, the name is the layer name. The permanent sample of each rule is the directory with the same name in [bookhub/apps/library/test/architecture/cases/layers/](../bookhub/apps/library/test/architecture/cases/layers/), tested by [layers.test.ts](../bookhub/apps/library/test/architecture/layers.test.ts). Allowances in `boundaries/dependencies` come first, denials with a message follow in ascending priority: the last matching policy wins.

| Rule | What it forbids | ESLint rule |
|---|---|---|
| `outside-table` | a file outside the known zones (the `src/` root, `bootstrap/`, module layers) that is not a `*.module.ts` | `boundaries/no-unknown-files` |
| `unresolved` | a relative import that does not resolve to a file in `src/` | `boundaries/no-unknown-dependencies` |
| `package` | a layer pulls in a forbidden third-party library: `domain` — anything except `zod`; `application` and `api` — `@nestjs/core`, `@nestjs/platform-express`, `express`, `class-validator`, `class-transformer` | `boundaries/dependencies`, denial with the message `package:` |
| `project-package` | a layer pulls in a disallowed `@packages/*` package: `domain`, `application`, `api` — only `@packages/core`; `infrastructure` — `@packages/core`, `@packages/transport-*`, `@packages/persistence-*`, `@packages/identity` | `boundaries/dependencies`, denial `project-package:` with allowances on top of it |
| `project-entry` | an import of `@packages/<name>/...` that bypasses the entry point; applies to all files, including [app.ts](../bookhub/apps/library/src/app.ts), `bootstrap/` and `*.module.ts` | `no-restricted-imports`, pattern `@packages/*/**` |
| `app-entry` | an import of another app `@apps/<other>…` in any file of the app, including `test/` | `no-restricted-imports`, pattern `@apps/**` excluding `@apps/<own>` |
| `cross-module` | an import from another module | `boundaries/dependencies`, denial `cross-module:` |
| `api`, `api-only-from-module` | rules for the public API of a module, see the paragraph below | `boundaries/dependencies`, denials `api:` and `api-only-from-module:` |
| `domain`, `application`, `infrastructure` | a layer imports a layer it is not allowed to (table at the start of §1) | `boundaries/dependencies`, default denial |
| `adjacent-adapter` | an adapter imports a neighboring adapter of its module (`http` ↔ `persistence`) | `boundaries/dependencies`, denial `adjacent-adapter:` |

The module's `api/` folder is imported only by assembly files — the module's own `<module>.module.ts` and [app.module.ts](../bookhub/apps/library/src/app.module.ts); importing its own `api/` from `domain`, `application` or `infrastructure` of the same module is an `api-only-from-module` violation, and from another module it is `cross-module`, like any import from another module; the `api/` file itself imports only `@packages/core` from the project (violating this is an `api` violation); details in §2, "Links between modules".

The core is the `@packages/core` package, a shared core like `packages/kernel` in the production project: domain and application may import it, whereas the word `application` would forbid that by its meaning. Folder names are lowercase, hyphenated, and singular (`memory`, not `inMemory`, to fit the adapter prefix `memory-book.*`), except for the folders of kind families, which are plural (`ports`, `commands`, `queries`, `constants`, `dto`, `mappers`, `repositories`, `records`). File names and paths are in [wire-contract.md](wire-contract.md) §12.

### Test layout

All apps and packages repeat the shape below: a test sits next to the code it tests, a test level is a Vitest project, and the storage variant is the value of the `PERSISTENCE` variable for the same projects. So a contract and end-to-end test is written once and runs on every storage, and a new app or package does not invent its own layout.

**Where the tests live.** Each part has its own `test/` tree next to `src/`; the catalog of kinds in §6 describes only `src/`, tests are not part of it. Samples: in Nomulus the test tree `core/src/test/java/google/registry` mirrors the code tree `core/src/main/java/google/registry`; in eshop the unit tests of an order are laid out by code layer (`Ordering.UnitTests/Domain`, `Ordering.UnitTests/Application`), while `Ordering.UnitTests` and `Ordering.FunctionalTests` are separate projects, one level per project.

**Levels and their folders.** A test file ends with `*.test.ts`, and the shared code of a level lives in its `support/`.

| Level | Folder | Layout | What it tests |
|---|---|---|---|
| unit | `test/unit/` | mirrors `src/` | domain and use cases without Nest and without storage; ports are replaced with mocks |
| contract | `test/contract/` | mirrors `src/` | the storage port: one port test runs on every storage variant, the variant comes via the `PERSISTENCE` variable |
| e2e | `test/e2e/` | one file per module, shared code in `support/` | the whole app through supertest, without a port |
| config | `test/config/` | one file per entry point, shared code in `support/` | the built process as a separate Node process: configuration and startup failures, migrations, database role privileges |
| postgres | `test/postgres/` | one file per package class, shared code in `support/` | the Postgres technology package on a live database: transaction and retry, error translation, migrations, operation keys |
| architecture | `test/architecture/` | one test per rule set, samples in `cases/` | ESLint rules and links in documents, on permanent samples of violations in `test/architecture/cases/` |

In `@apps/library` the levels are laid out as follows: unit — [bookhub/apps/library/test/unit/](../bookhub/apps/library/test/unit/), contract — [bookhub/apps/library/test/contract/](../bookhub/apps/library/test/contract/) (the storage variant is chosen by [persistence-variant.ts](../bookhub/apps/library/test/contract/support/persistence-variant.ts)), end-to-end — [book.test.ts](../bookhub/apps/library/test/e2e/book.test.ts) and [loan.test.ts](../bookhub/apps/library/test/e2e/loan.test.ts), rules — [layers.test.ts](../bookhub/apps/library/test/architecture/layers.test.ts) (samples in [bookhub/apps/library/test/architecture/cases/layers/](../bookhub/apps/library/test/architecture/cases/layers/)) and [workspace.test.ts](../bookhub/apps/library/test/architecture/workspace.test.ts) (samples in [bookhub/apps/library/test/architecture/cases/workspace/](../bookhub/apps/library/test/architecture/cases/workspace/)), links in documents — [doc-links.test.ts](../bookhub/apps/library/test/architecture/doc-links.test.ts) (samples in [bookhub/apps/library/test/architecture/cases/docs/](../bookhub/apps/library/test/architecture/cases/docs/)). Startup of the built process is in [bookhub/apps/library/test/config/](../bookhub/apps/library/test/config/): [main.test.ts](../bookhub/apps/library/test/config/main.test.ts), [migrate.test.ts](../bookhub/apps/library/test/config/migrate.test.ts) and database role privileges in [postgres-roles.test.ts](../bookhub/apps/library/test/config/postgres-roles.test.ts). The packages `@packages/core`, `@packages/persistence-memory` and `@packages/persistence-pglite` have unit tests: [bookhub/packages/core/test/unit/](../bookhub/packages/core/test/unit/), [bookhub/packages/persistence/memory/test/unit/](../bookhub/packages/persistence/memory/test/unit/), [bookhub/packages/persistence/pglite/test/unit/](../bookhub/packages/persistence/pglite/test/unit/); the tests of `@packages/persistence-postgres` run on a live database — [bookhub/packages/persistence/postgres/test/postgres/](../bookhub/packages/persistence/postgres/test/postgres/), Vitest project `postgres`.

**Names and aliases.** The apps of the monorepo are named `@apps/<app>` (currently `@apps/library`), shared packages are `@packages/<name>`; the prefix repeats the directory (`apps/`, `packages/`), there is no common `@project` root, and there are no other aliases. A package is a name from `node_modules`, as is. Tests reach app code through the alias `@apps/<app>/<path inside src>`: `paths` in [tsconfig.base.json](../bookhub/tsconfig.base.json) is the single source, read by the editor, `tsc` and Vitest (`resolve.tsconfigPaths` in `vitest.config.mts`). A single general rule `@apps/*/*` cannot be written: TypeScript allows one `*` in a `paths` pattern (error TS5061), so each app gets one line `"@apps/<app>/*": ["./apps/<app>/src/*"]`, and the `APPS` list in [eslint.config.mjs](../bookhub/eslint.config.mjs) grows along with it. The package name `@apps/library` (`exports` for `@nx/enforce-module-boundaries`) and the alias `@apps/library/…` do not overlap: a specifier without a path goes to the package, with a path it goes to `src`. The app's `tsconfig.json` is read by the editor and Vitest, and it includes `src` and `test`; the build is driven by `tsconfig.build.json` (only `src`, `references` to packages). A relative path from `test/` into `src/` is forbidden, as is any specifier that is not among the app's packages and Node modules (`@library/…`, `#src/…`, another app's `@apps/…`): they are caught by [test-imports.test.ts](../bookhub/apps/library/test/architecture/test-imports.test.ts), with the detector checked on samples so that silence counts as a failure. Nobody may take another app — the `app-entry` rule in `eslint.config.mjs`; the alias of an app's own `src` is allowed in `@nx/enforce-module-boundaries` via `allow`. Inside the layers of `src/` relative paths remain, and their direction is enforced by ESLint.

**Tools.**

- Vitest 5 with one Vitest project per level (`test.projects` in the part's `vitest.config.mts`, the project name is the level name) and type checking of tests; Nest decorator metadata is provided by unplugin-swc.
- vitest-mock-extended for port mocks: a use case is built via `new` with `mock<LoanRepository>()`, like `Substitute.For<IOrderRepository>()` in eshop (`eshop/tests/Ordering.UnitTests/Application/NewOrderCommandHandlerTest.cs:17`).
- eslint-plugin-boundaries — layer rules inside an app, `@nx/enforce-module-boundaries` — boundaries between parts (both are in [eslint.config.mjs](../bookhub/eslint.config.mjs), the rules table is in the subsection above).
- remark-validate-links — links in documents.

**Nx tasks.** Tasks are the part's `scripts`, and task assembly is the `nx.targets` field of its `package.json`:

- `test:unit` and `test:architecture` — run once, independent of the storage variant;
- `test:memory` — the contract and e2e projects with `PERSISTENCE=memory`;
- `test:pglite` — the same projects with `PERSISTENCE=pglite` and `PGLITE_DATA_DIR=memory://`: the database lives in process memory, with no data folder and no lock on it;
- `test:postgres` — the same projects with `PERSISTENCE=postgres` on the database at `DATABASE_URL`. Each check gets its own temporary run database: the migrations role at `MIGRATION_DATABASE_URL` prepares a template with grants ([database-grants.sql](../bookhub/infra/postgres/database-grants.sql)) and migrations, and the check works on a copy of it under the application role from `DATABASE_URL` ([postgres-run.ts](../bookhub/apps/library/test/support/postgres-run.ts), [postgres-run-databases.ts](../bookhub/packages/persistence/postgres/src/testing/postgres-run-databases.ts)). It needs a running database with a port on the host — `pnpm start:infra` (§7, "Storage and Compose"); both URLs come from the workspace `.env.native` (Nx expands references to passwords from `.env` in them), see the sample [.env.native.example](../bookhub/.env.native.example). The task with the same name in the `@packages/persistence-postgres` package runs its `postgres` project on the same database;
- `test:config` — startup of the built process (`main.js`, `migrate.js`): an invalid configuration is rejected before Nest starts, with the `z.prettifyError` text and exit code 1; unapplied migrations, a busy PGlite folder and an unavailable Postgres each produce their own text and exit code 1; the app role has no privilege to create and drop tables; depends on the app's `build`;
- `test` — `nx:noop` with `dependsOn` on the parts: for `@apps/library` — `test:unit`, `test:architecture`, `test:memory`, `test:pglite`, `test:postgres` and `test:config`, for a package — only its own level (`test:unit`, for `@packages/persistence-postgres` — `test:postgres`);
- `lint:docs` — links in documents; the app's `lint` task depends on it.

The list of cases is not duplicated in documents: these are the `describe` and `it` names, listed by the part's `npx vitest list`; the table of parts and tasks is shown by `npx nx show projects` and `npx nx graph`.

## 2. Port ownership

There is one rule: **a port is declared by whoever needs it, and it is always the inner side that needs it.** Hence all ports live in `application` and all adapters in `infrastructure`.

There are no nested ports. A port under an adapter is not a port: it is an internal coupling of the adapter, and calling it a port blurs the boundary we are describing.

The shape of a port is determined by the purpose of the conversation, not by the storage technology. So there are as many ports as there are use cases that differ in meaning, not one universal port for all cases.

### Links between modules

Decision of the human 2026-10-15; previously loans read the books table by their own name literal, and the rule forbids this. The rule:

- a module owns its tables, and nobody reads another module's table;
- for a foreign entity only the identifier is stored, and the fact as of the event is copied into the module's own record;
- a module exposes only the public API in the `api/` folder;
- the consumer declares its own port and imports nothing from the neighbor at any level;
- only the assembly binds the consumer's port to the owner's API ([app.module.ts](../bookhub/apps/library/src/app.module.ts));
- many links across modules mean the modules should be merged.

How this works in Nest:

- **Owner.** `api/<module>.api.ts` holds the interface and the token of what the module exposes; the types are its own, not derived from the port. In `<module>.module.ts` the token is bound by a factory to the module's own read port (`useFactory: (bookQueries: BookQueries): BookApi => bookQueries`, `inject: [BOOK_QUERIES]`) and only it is exported (`exports: [BOOK_API]`). The API methods are the same third shape of a read port: `existsById` and `existsAvailableById` (§4).
- **Consumer.** Its own port lives in `application/ports/` ([loan-book.queries.ts](../bookhub/apps/library/src/modules/loan/application/ports/loan-book.queries.ts)); the module has no adapter for this port. The module is dynamic: an empty `@Module({})` and a static `register(wiring)` that receives from the assembly the source modules (`imports`) and the bindings of external ports (`providers`) and adds them to its own.
- **Assembly.** [app.module.ts](../bookhub/apps/library/src/app.module.ts) calls `LoanModule.register({ imports: [BookModule], providers: [binding of LOAN_BOOK_QUERIES by a factory from BOOK_API] })`. The type annotations of the factory (`(bookApi: BookApi): LoanBookQueries => bookApi`) make the compiler check that the shape of the owner's API fits the consumer's port.
- **Who needs an API.** Only a module that has a consumer has an API. Today there is one link, and it carries two questions: loans ask books "does the book exist" (`existsById`) and "is it available" (`existsAvailableById`), while a loan stores only `bookId`. `BookApi` and the consumer port `LoanBookQueries` hold both methods. There are two questions, not one, because a missing book is a 404 `BOOK_NOT_FOUND`, while a withdrawn one is a 400 `BOOK_WITHDRAWN` (`FAILED_PRECONDITION`, reason of the `loan` set): a single yes/no would merge both cases into one response. The vocabulary of book statuses does not leak into loans: a method named `existsByIdAndStatus(id, "AVAILABLE")` would force loans to know book statuses, against "own types". The binding in [app.module.ts](../bookhub/apps/library/src/app.module.ts) is unchanged. Loans have no API, since their neighbors ask them nothing, and this is a difference in the questions asked, not a violation of symmetry.
- **Known limitations: there is no back link from books to loans.** The link goes one way, from loans to books; a back link would create a cycle, and many links across modules mean the modules should be merged. This gives two limitations of the same nature: (a) forbidding the withdrawal of a loaned book is impossible without a back link from books to loans: books do not know about loans, so withdrawing a loaned book goes through; this limitation is recorded and not worked around; (b) closed: previously a loan asked "is it available" before the transaction, so a withdrawal committed between that check and the loan write was not caught. Now the "is it available" check runs inside the loan write transaction, because a use case has one transaction and the checks run inside it (§6): on memory and pglite the blocks run one at a time, so a withdrawal cannot land between the check and the write; on Postgres such a collision is caught by SERIALIZABLE isolation, and the block is retried as a whole, with its checks, on a fresh snapshot (§6). A key in the record still cannot close this, since the books table belongs to someone else and a loan constraint cannot be placed on it, so here the guarantee is held by the transaction, not by a write condition.
- **Check.** Compliance is checked by ESLint, the `lint` task of the app: the rules `cross-module`, `api-only-from-module` and `api` (§1); permanent examples are in [bookhub/apps/library/test/architecture/cases/layers/](../bookhub/apps/library/test/architecture/cases/layers/).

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
| [book.repository.ts](../bookhub/apps/library/src/modules/book/application/ports/book.repository.ts) | the write interface, a single one, lives in `application` |
| [memory-book.repository.ts](../bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts) | in-memory implementation |
| [pglite-book.repository.ts](../bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.repository.ts) | PGlite implementation, Postgres inside the process |
| [postgres-book.repository.ts](../bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/postgres-book.repository.ts) | Postgres implementation |

The same for reads: one [book.queries.ts](../bookhub/apps/library/src/modules/book/application/ports/book.queries.ts) and one class per storage ([memory-book.queries.ts](../bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts), [pglite-book.queries.ts](../bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.queries.ts), [postgres-book.queries.ts](../bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/postgres-book.queries.ts)); the same goes for the event logs and the loan module. Next to each adapter lie its record `*.record.ts`, its mapper `*.mapper-persistence.ts` and its sort columns `*.constant-sort-columns.ts` with the same technology prefix. The module takes the set of adapters bound to the ports from its own map by the `PERSISTENCE` value: `BOOK_PERSISTENCE` in [book.module.ts](../bookhub/apps/library/src/modules/book/book.module.ts), `LOAN_PERSISTENCE` in [loan.module.ts](../bookhub/apps/library/src/modules/loan/loan.module.ts); the storage choice is in §7, "Storage and Compose".

What follows from this:

- **There is no shared storage layer under the repositories.** Each adapter knows its own technology, that is its job. The option of "one repository plus a storage abstraction under it" was rejected: it is a generic repository, a known anti-pattern. A common interface of the "find by condition" kind defines no contract and leaks details, and filtering would have to be done either in memory, which is wrong for a database, or by handing the storage a query language of our own.
- **We do not write our own query language.** Evans himself calls translating a specification into the language of the storage a hard special task, and an ORM translates only an expression tree, not arbitrary predicate code. The price is two parallel representations of one rule.
- **The record shape belongs to the adapter**, not to the entity. A common record shape per entity would force all adapters to agree on one shape, while a database has its own column names, date types and keys: the Postgres loan record has a `seq` column for ordering and a `timestamp` instead of a string. The entity crosses the boundary; the storage record never does.
- For an adapter on a `Map` the record will almost match the entity, and the mapper will be almost an identity. That is no reason to skip them: they are the boundary.

The storage technology lives in the shared machinery, in a package of its own technology, one package per technology of the same shape: `@packages/persistence-memory` ([bookhub/packages/persistence/memory/](../bookhub/packages/persistence/memory/)), `@packages/persistence-pglite` ([bookhub/packages/persistence/pglite/](../bookhub/packages/persistence/pglite/)) and `@packages/persistence-postgres` ([bookhub/packages/persistence/postgres/](../bookhub/packages/persistence/postgres/)). The package provides a storage handle: `MemoryStore` in [memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts) (named tables, the only place in the project where a `Map` is created), `PgliteDb` in [pglite-db.ts](../bookhub/packages/persistence/pglite/src/pglite-db.ts), `PostgresDb` in [postgres-db.ts](../bookhub/packages/persistence/postgres/src/postgres-db.ts), and its own contracts under the core tokens: `TRANSACTION` (transaction), `MIGRATIONS` (migrations) and `OPERATION_KEYS` (operation keys, [idempotency.md](idempotency.md)). The package module (`MemoryPersistenceModule`, `PglitePersistenceModule`, `PostgresPersistenceModule`) creates them and provides them under the tokens. An adapter takes its table from the handle: in memory by name, in the databases by the drizzle table; the table name and its declarations live in `*.record.ts`. The handle is a technology, like a database connection pool, and not a shared storage layer: it knows neither entities nor query conditions; each adapter builds the query conditions and the record shape, so the ban on a shared storage layer stated above still holds. The page slice is computed by the handle (`readPage`), and the structure of the page token is specific to each package (`page-token.ts`). The subject module holds the bindings of ports to adapters; the assembly connects the storage (§6, §7). Storage is shared only as a technology: a table is read only by the module that owns it, and nobody reads someone else's table (§2, "Links between modules").

**The record declares the guarantees, the technology enforces them.** The `*.record.ts` file is the place for the adapter's declarations about its table: the table name, the record shape, constraints and write conditions. The adapter checks nothing by hand and does not branch: it converts the entity to a record, calls `insert` or `update` of the technology table and returns their `Result`. The technology table throws nothing on a declared violation: the refusal arrives as a declared error.

- **Constraints** are `MEMORY_*_CONSTRAINTS`, `PGLITE_*_CONSTRAINTS`, `POSTGRES_*_CONSTRAINTS`: by constraint name, a declared error `violation: record → AppError`. In memory there is also a key `key: record → key | null` (`null` means the record is not covered by the constraint); in the databases, a unique index with the same name in the drizzle table of the same record and in the migration. Every table declares a primary key `<table>_pkey`: `books_pkey`, `loans_pkey`, `loan_events_pkey`, `book_events_pkey`. The partial key `loans_one_active_per_book` is a `bookId` key only for an active loan (in the databases, `uniqueIndex(…).where(status = 'ACTIVE')`), so a loan after a return goes through.
- **Write conditions** are `MEMORY_*_GUARDS`, `PGLITE_*_GUARDS`, `POSTGRES_*_GUARDS`: "update if still active", `when` and a declared error `otherwise: record → AppError`. In memory `when: record → boolean`, in the databases `when: table → SQL`, a part of the `WHERE`. Loans have `active` and `activeWithDueAt(currentDueAt)`, books have `available`.
- **The violation error is declared by the adapter**, with the reason of its module: `loans_pkey` → `ALREADY_EXISTS` `LOAN_ALREADY_EXISTS`, `books_pkey` → `ALREADY_EXISTS` `BOOK_ALREADY_EXISTS`, `loans_one_active_per_book` → `FAILED_PRECONDITION` `BOOK_ALREADY_LOANED`. For the logs `loan_events_pkey` and `book_events_pkey` a violation is `INTERNAL` with the reason `INTERNAL_ERROR` and the domain [bookhub](../bookhub): the `id` of a log record is generated by the server, and a collision is a violation of a system invariant, not a response to the client.

The loan declarations in memory and on Postgres have the same names and the same errors; PGlite has the same record with the `PGLITE_` prefix:

```ts
export const MEMORY_LOAN_CONSTRAINTS = {
  loans_pkey: { key: (r) => r.id, violation: (r) => AppErrors.alreadyExists(`loan ${r.id} already exists`, { reason: LOAN_ERROR_REASONS.LOAN_ALREADY_EXISTS, domain: LOAN_ERROR_DOMAIN }) },
  loans_one_active_per_book: { key: (r) => (r.status === "ACTIVE" ? r.bookId : null), violation: (r) => AppErrors.failedPrecondition(`book ${r.bookId} is already loaned`, { reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED, domain: LOAN_ERROR_DOMAIN }) },
} as const;
export const MEMORY_LOAN_GUARDS = {
  active: { when: (r) => r.status === "ACTIVE", otherwise: (r) => AppErrors.failedPrecondition(`loan ${r.id} is already returned`, { reason: LOAN_ERROR_REASONS.LOAN_ALREADY_RETURNED, domain: LOAN_ERROR_DOMAIN }) },
} as const;

export const POSTGRES_LOAN_TABLE = pgTable("loans", { id: uuid("id").primaryKey(), /* … */ },
  (table) => [uniqueIndex("loans_one_active_per_book").on(table.bookId).where(sql`${table.status} = 'ACTIVE'`)]);
export const POSTGRES_LOAN_CONSTRAINTS = { loans_pkey: { violation: /* same */ }, loans_one_active_per_book: { violation: /* same */ } } as const;
export const POSTGRES_LOAN_GUARDS = { active: { when: (table) => eq(table.status, "ACTIVE"), otherwise: /* same */ } } as const;
```

**How the technology enforces the declarations.** The shape is the same for the three technologies, only the executor differs:

| Technology | Constraint | Write condition | Transaction | Storage error → response |
|---|---|---|---|---|
| memory | `MemoryTable.insert`, `put` and `update` compare the record key `key` with the keys of the other rows of the table | `update` checks `when` on the current row before replacing it; false means `otherwise` | `MemoryTransaction`: one queue of blocks, a snapshot of the tables before `write`, a rollback to the snapshot on `err` or an exception; no retry | there is no database: a violation is the declared `violation` straight from the table |
| pglite | a named unique index in the database; the violation is recognized by `pgliteRun` | `UPDATE … WHERE id = … AND <when>`; zero rows means `otherwise` | `PgliteTransaction`: a database transaction, `read` is read-only; blocks run one at a time because PGlite has a single connection; no retry | a declared constraint name → `violation`, an undeclared one → `INTERNAL`; any other failure is an exception, and the edge responds `INTERNAL`; there is no unavailability, since the database is inside the process |
| postgres | a named unique index in the database; the violation is recognized by `postgresRun` | `UPDATE … WHERE id = … AND <when>`; zero rows means `otherwise` | `PostgresTransaction`: `write` is SERIALIZABLE, `read` is REPEATABLE READ read-only; on `40001` (`serialization_failure`) and `40P01` (`deadlock_detected`) the outer `write` block is retried as a whole by the core `retry` mechanism with the policy `POSTGRES_RETRY` (`RetryPolicy`), and exhausted attempts give `ABORTED` `TRANSACTION_ABORTED` | a declared constraint name → `violation`, an undeclared one → `INTERNAL`; a dropped connection → `UNAVAILABLE` `STORAGE_UNAVAILABLE`; any other failure is an exception, and the edge responds `INTERNAL` |

Common to all three:

- constraint names are compared only by the technology, in one place of the package (`pgliteRun` in [pglite-run.ts](../bookhub/packages/persistence/pglite/src/pglite-run.ts), `postgresRun` in [postgres-run.ts](../bookhub/packages/persistence/postgres/src/postgres-run.ts), and in memory `MemoryTable` in [memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts)); neither an adapter nor a use case compares names ([wire-contract.md](wire-contract.md) §9);
- no row on `update` gives `INTERNAL`, not the `otherwise` of the condition: the project has no deletions, the `transact` block loaded the row earlier, and its absence is a violated invariant (`code.proto` `INTERNAL`). A database table reads the row before writing and so tells "no row" from "condition not met": after a constraint violation the database transaction is aborted, and the row can no longer be read after the write;
- both adapters of one table (`*.repository.ts` and `*.queries.ts`) take the table with the same declarations from `*.record.ts`;
- there is one transaction contract (the core `Transaction`): a nested block joins the open one via `AsyncLocalStorage` and does not retry itself; `read` and `write` inside `write` run in the open frame; `write` inside `read` is a program error, the exception `write inside read transaction`, not a silent join. The frame is marked closed in `finally`, so work deferred from a block (a timer, a promise without `await`) and started after the block ends does not join the closed block but opens its own. A block failure (`err`) rolls it back and is not retried.

This is not a shared storage layer, and the ban above still holds: the technology executes the memory key the way Postgres executes an index, while the adapter declares the record shape, constraints and conditions; each adapter still builds the query conditions itself. Samples: a partial unique index — GitLab `doc/development/database/migrations_for_multiple_databases.md:64`; GitLab has 39 places with `rescue ActiveRecord::RecordNotUnique`, and none of them compares constraint names (the only comparison of error text, `lib/gitlab/ci/pipeline/chain/create.rb:68`, is an anti-example); Spring Data translates storage errors on the proxy of each repository (`PersistenceExceptionTranslationRepositoryProxyPostProcessor.java:25-31`), and there is no translation in repository code; Kubernetes returns a closed set of reasons (`client-go/example_test.go:129-131`); which database failures are retried — Nomulus `core/src/main/java/google/registry/persistence/JpaRetries.java`.

**Memory** — [memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts), [memory-transaction.ts](../bookhub/packages/persistence/memory/src/memory-transaction.ts):

- `MemoryTransaction` puts both methods of the contract, `read` and `write`, into one queue: blocks run one at a time — the same guarantee as strict database isolation, "as if one after another". A `read` block has no snapshot and no rollback — it changes nothing; standing in the same queue, it sees only committed data. There is no retry: there are no collisions, and code that never runs is a dead shape. The queue is safe because inside `transact` there is no waiting on the outside world (§6); a snapshot without a queue would break the day such a wait appears;
- `restore` returns the snapshot onto the same `Map` objects: adapters hold the table handle from the constructor, and replacing the `Map` would leave them on the old object;
- `update` creates a new record object instead of editing the record in place: the snapshot is shallow and would not restore an in-place edit;
- there is no schema, so there are no migrations: `MemoryMigrations` in [memory-migrations.ts](../bookhub/packages/persistence/memory/src/memory-migrations.ts) answers with an empty list.

**PGlite** — [pglite-db.ts](../bookhub/packages/persistence/pglite/src/pglite-db.ts), [pglite-table.ts](../bookhub/packages/persistence/pglite/src/pglite-table.ts), [pglite-run.ts](../bookhub/packages/persistence/pglite/src/pglite-run.ts), [pglite-transaction.ts](../bookhub/packages/persistence/pglite/src/pglite-transaction.ts), [pglite-lock.ts](../bookhub/packages/persistence/pglite/src/pglite-lock.ts), [pglite-migrations.ts](../bookhub/packages/persistence/pglite/src/pglite-migrations.ts):

- data lives in the `PGLITE_DATA_DIR` folder; the value `memory://` keeps the database in process memory — with no folder and no lock;
- one process holds the folder: the lock is a `<folder>.lock` directory next to the folder (proper-lockfile), the holder refreshes it every `PGLITE_LOCK.updateMs`, and the next process takes over an abandoned lock older than `PGLITE_LOCK.staleMs`. A second process on a busy folder fails at startup (`PgliteDataDirInUseError`, text "is in use by another process" and exit code 1), and a lost lock stops the process with code 1;
- queries go through `current()`: inside a block it is the block's transaction, outside a block it is the root database. PGlite has one connection, and a query bypassing the open block would wait for its end forever;
- at startup [main.ts](../bookhub/apps/library/src/main.ts) asks for unapplied migrations (`pending`) and, if the list is not empty, fails with code 1 asking to run `db:migrate`; migrations are applied by [migrate.ts](../bookhub/apps/library/src/migrate.ts) with the drizzle-orm migrator, the files are in [bookhub/apps/library/migrations/pglite/](../bookhub/apps/library/migrations/pglite/);
- the database is closed and the folder is released on `app.close()`.

**Postgres** — [postgres-db.ts](../bookhub/packages/persistence/postgres/src/postgres-db.ts), [postgres-table.ts](../bookhub/packages/persistence/postgres/src/postgres-table.ts), [postgres-run.ts](../bookhub/packages/persistence/postgres/src/postgres-run.ts), [postgres-transaction.ts](../bookhub/packages/persistence/postgres/src/postgres-transaction.ts), [postgres-migrations.ts](../bookhub/packages/persistence/postgres/src/postgres-migrations.ts):

- a `pg` pool with the `POSTGRES_POOL` limits (number of connections, connection time, idle time and query time); on opening, the pool probes the database, and an unavailable database (no address, no response, wrong password, no database) fails startup (`PostgresUnavailableError`, text without address and password);
- retry applies only to the outer `write` block and only on a conflict with a neighboring transaction: with retries on several levels the attempts would multiply (§7, "Failure resilience"). Other failures are not retried. A read-only read in REPEATABLE READ produces no serialization conflicts and is not retried;
- `isConnectionLoss` recognizes a connection drop: SQLSTATE class `08`, `57P01`–`57P03` (the server closed the connection itself), `ECONNRESET`, `ECONNREFUSED` and `pg` texts without a code;
- concurrent `db:migrate` runs go one at a time under `pg_advisory_lock`, and the list of unapplied migrations is recomputed under it; a role without the right to create objects gets the refusal `PostgresMigrationsDeniedError` (SQLSTATE `42501`). Unapplied migrations at startup are the same refusal as with PGlite; the files are in [bookhub/apps/library/migrations/postgres/](../bookhub/apps/library/migrations/postgres/);
- the pool is closed on `app.close()`.

## 4. Reads and writes

The write and read sides are separated and named by role, as in eshop: the write port is `*.repository.ts` (`LoanRepository`), the read port is `*.queries.ts` (`LoanQueries`), and the adapter is a file of the same kind with the technology at the start of the name ([memory-loan.repository.ts](../bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts), [memory-loan.queries.ts](../bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts)). The messages that arrive in the application and their handlers are named per CQRS (decision of 2026-10-16), as in the textbook and in eshop (`src/Ordering.API/Application/Commands/CreateOrderCommand.cs` and `CreateOrderCommandHandler.cs`):

| Message | Handler | Output |
|---|---|---|
| command `*.command.ts` (`CreateLoanCommand`) | command handler `*.command-handler.ts` (`CreateLoanCommandHandler`) | `*.outcome.ts` |
| read query `*.query.ts` (`GetLoanQuery`, `ListLoansQuery`) | read query handler `*.query-handler.ts` (`GetLoanQueryHandler`, `ListLoansQueryHandler`) | `*.view.ts` |

Why the ports are named `Repository` and `Queries` (decision 2026-10-16): CQRS has two words, command and query; the word mutation is a third and superfluous one, and eshop does not have it. In eshop the write port is `IOrderRepository` (`src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs:6`), the read port is `IOrderQueries` (`src/Ordering.API/Application/Queries/IOrderQueries.cs:3`), the adapter puts the technology at the start of the name — `RedisBasketRepository` for `IBasketRepository` (`src/Basket.API/Repositories/RedisBasketRepository.cs:6`), and the messages and handlers next to them are named `CreateOrderCommand` and `CreateOrderCommandHandler`. The word "port" remains only as the name of the folder `application/ports/`. Previously the write handler was named with a GraphQL word, the read input with the Spring and Hibernate word for selection conditions, and the word `query` was taken by the read handler; now `query` names the message itself — the read query — and `queries` is the read port that answers such queries.

**The write port is narrow and fails with a value**: it has only the write methods that a use case calls, and each returns `Promise<Result<…>>`. Creation is `add(loan: Loan): Promise<Result<Loan>>` for loans and `add(book: Book): Promise<Result<Book>>` for books, one shape in both modules; the precedent of "the adapter returns an error as a value" existed before — `listLoans(): Promise<Result<Page<…>>>` and the storage page slice `readPage`. A transition is a named port method: `markReturned(id)` and `renew(id, currentDueAt, dueAt)` for loans, `markWithdrawn(id)` for books; the transition condition ("if still active", "if the due date matches", "if still available") is chosen by the adapter from its declarations in `*.record.ts` (§3), and the port does not see it. The journal ports (`LoanEventRepository`, `BookEventRepository`) have only `add`. The write port has no lists, no search and no existence check: the existence check is the third shape of a read port method, below.

**Loading for a command goes through the read port**: the `load` role in the `transact` block takes the entity with a read port method inside the write transaction (`load` → `LoanQueries.getLoan`); the write port does not return entities.

**The `existsBy…` check (`ensure` in the `transact` block) is a precondition for a clear error, not a guarantee**. The check runs in the same transaction as the write (§6), but with isolation weaker than strict, another query can still manage to write its own data between the check and the write: "find, then create" is not atomic (GitLab `doc/development/sql.md:627-637`). The guarantee is held by the write — a declared constraint or condition (§3) — and it does not depend on isolation. All three main references do it this way: GitLab — a model validation, a unique index and `rescue ActiveRecord::RecordNotUnique` (`app/models/application_record.rb:90-103`); Nomulus — `verifyResourceDoesNotExist` (`core/src/main/java/google/registry/flows/domain/DomainCreateFlow.java:263`) and the partial unique index `domain_no_duplicate_active … WHERE deletion_time = END_OF_TIME` (`db/src/main/resources/sql/schema/nomulus.golden.sql:1841`); eshop — `FindAsync` and `HasIndex(…).IsUnique()` (`src/Ordering.Infrastructure/EntityConfigurations/BuyerEntityTypeConfiguration.cs:18-19`). The check and the write have one failure code — `FAILED_PRECONDITION`, reason `BOOK_ALREADY_LOANED`: the client sees the same response however the queries interleave.

**The read port** has one method per use case, each with its own read query, and returns a projection in a page container. A list method returns `Promise<Result<Page<View>>>`: the slice, the bookmark and the limit are handled by the shared machinery — the storage method `readPage` (`MemoryStore`), which the adapter calls; it validates the page request with the core `checkPageRequest` and may fail; the application sees neither the offset nor the bookmark. The page limit is one for the whole application — `PAGINATION.maxPageSize = 100`, and a list has no limit of its own. The container is `{ items, nextPageToken, totalSize }`. List queries bypass the write port: the aggregate repository is needed for loading under a command, not for lists.

The third shape of a read port method is the existence check: when a use case needs only the fact "is there one", and not the entity or a projection, the port declares a separate method answering yes or no, for example `existsById(id: string): Promise<boolean>`. The name is built from `existsBy` and the field by which the record is looked up — `existsById` — like `existsById` and the derived `existsBy…` queries in Spring Data; in Rails the same question is asked by `.exists?`. The method appears only where the use case does not need the entity, and always on the read port: the write port does not carry an existence check (decisions of 2026-10-14).

Existence checks for loans and books. `existsById` for loans is the first check of creation: "there is no loan with this `id` yet", otherwise `ALREADY_EXISTS` `LOAN_ALREADY_EXISTS` — without it, a repeat of the same creation would get 400 `BOOK_ALREADY_LOANED` (sample — Nomulus `DomainCreateFlow.java:263`, `verifyResourceDoesNotExist` as the first check); in both modules `existsById` gives the 404 of the journal of a nonexistent parent. An existence check that accounts for state has one sample per project: the state word stands between `exists` and `By` — `existsActiveByBookId` for loans (formerly `existsByBookId`: "the book has an active loan"), `existsAvailableById` for books and in `BookApi` ("the book exists and is available"). The divergence from Spring Data is recorded honestly: in Spring the word between `exists` and `By` is descriptive, and name parsing ignores it (only `Distinct` and `First`/`Top` matter there), while the predicate is built from the single `By…` (`spring-data-commons` `PartTree.java:61-67`); by Spring, `existsActiveByBookId` would mean `existsByBookId`, and the correct form would be `existsByBookIdAndStatus(bookId, status)`. In our case a machine does not parse the name — the adapter executes the meaning — and the form `existsBy<Field>And<Field>` would drag the vocabulary of book statuses into loans (§2).

| What | Where it lives |
|---|---|
| read query: filter, search, sort, page | `application`, part of the port contract |
| sort keys | `application`, a closed set, typed from its own projection |
| condition, column names, `limit`, indexes, shape of the record | the adapter only |
| mapping of a sort key to a column or a field | the adapter only |

The application knows nothing about columns, and the adapter does not invent sort keys.

**The journal is fully ordered**: by `occurredAt`, and a tie — events of the same millisecond — by insertion order in the requested direction, so `sortDir=desc` gives `WITHDRAWN` before `CREATED`. In memory the tie is resolved by the insertion index ([memory-book-event.queries.ts](../bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts), [memory-loan-event.queries.ts](../bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts), one shape); in Postgres it is `ORDER BY occurred_at, seq` with a monotonic `seq`, because a random UUID does not preserve insertion order.

The page container lives in the core `@packages/core` ([page.ts](../bookhub/packages/core/src/page.ts)) and is not a kind of file. The page type is chosen per query: an offset allows a jump to any page but degrades with depth on Postgres; a cursor keeps speed at any depth but requires sorting by a unique field.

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

Twenty-seven kinds. **A kind is a dot-separated part of the file name, and this rule holds without exceptions.** The only exception is the module file `*.module.ts`. Files of shared machinery (result, pipeline, page, replayer, filter, error body, reason sets, schema validation helper, text normalization primitive, edge failure factory, conversion of a query number to an integer, page machinery, filter bounds, in-memory store) have **no such name part at all** and therefore do not enter the catalog by the rule itself, not by a list of exceptions — see [wire-contract.md](wire-contract.md) §12.

### Write side

| Kind | What it holds |
|---|---|
| `*.command.ts` | a command is the input of a write use case: a schema from the entity fields (`.pick`) and a type from it. Why `.pick` and not a separate schema: an explicit list of fields plus the field rules on the entity, as in GitLab `permit` and model validation (`app/controllers/projects/merge_requests/application_controller.rb:85-97`, `app/models/merge_request.rb:428-447`); a command needs its own schema only when the wire shape diverges from the entity rules (nomulus `DomainCommand.Create` is an EPP protocol message, `core/src/main/java/google/registry/model/domain/DomainCommand.java:112-132`). Such a case is renewal: `LoanSchema.pick({ id: true }).extend({ currentDueAt: LoanSchema.shape.dueAt })` — the `currentDueAt` field on the wire diverges from the entity fields, while the field rule is taken from the entity |
| `*.command-handler.ts` | command handler: a write use case on `Pipeline.command` with sections `accept → transact → map` (roles `normalize`, `validate`; the `transact` block holds `load` and `ensure`, then `write`, inside the write transaction; an `after` section with the `effect` role when there is an effect), constructor dependencies are `transaction`, read ports, write ports, nothing in the header, contexts live in `*.context.ts` alongside; sections and roles are named in the pipeline, see below |
| `*.outcome.ts` | output of a command handler, one type per subject: `LoanOutcome` for creating, returning and renewing a loan, `BookOutcome` for creating and withdrawing a book — the state of the subject after the write (rule “output per subject” below); the file is named after the subject ([loan.outcome.ts](../bookhub/apps/library/src/modules/loan/application/commands/loan.outcome.ts)) |
| `*.repository.ts` | two roles by layer: in `application/ports/` — the write port, an interface and its token (`LoanRepository`, `LOAN_REPOSITORY`), methods return `Promise<Result<…>>` (§4); in `infrastructure/persistence/repositories/` — the adapter, a class with the technology at the start of the file name ([memory-loan.repository.ts](../bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts), `MemoryLoanRepository`), as in eshop `IOrderRepository` and `OrderRepository` (`src/Ordering.Infrastructure/Repositories/OrderRepository.cs:3`) |

### Read side

| Kind | What it holds |
|---|---|
| `*.query.ts` | read query: a schema with read rules (filter lengths, sort keys, page) and the type inferred from it |
| `*.query-handler.ts` | read query handler: a read use case on `Pipeline.query` with sections `accept → transact → map` (roles `normalize`, `validate`; the `transact` block holds `load` and `ensure`, in a read-only transaction; reads have no `write` or `after`), constructor dependencies are `transaction`, read ports, nothing in the header, contexts live in `*.context.ts` alongside |
| `*.view.ts` | read projection |
| `*.queries.ts` | two roles by layer: in `application/ports/` — the read port, an interface and its token (`LoanQueries`, `LOAN_QUERIES`); in `infrastructure/persistence/repositories/` — the adapter, a class with the technology at the start of the file name ([memory-loan.queries.ts](../bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts), `MemoryLoanQueries`), as in eshop `IOrderQueries` and `OrderQueries` (`src/Ordering.API/Application/Queries/OrderQueries.cs:3`) |

### Both sides

| Kind | What it holds |
|---|---|
| `*.context.ts` | contexts of a single use case; the file is named after the use case and sits next to it — [create-loan.context.ts](../bookhub/apps/library/src/modules/loan/application/commands/create-loan.context.ts) for the command handler, [get-loan.context.ts](../bookhub/apps/library/src/modules/loan/application/queries/get-loan.context.ts) and [list-loans.context.ts](../bookhub/apps/library/src/modules/loan/application/queries/list-loans.context.ts) for the read query handlers; the first context holds the input under its key (`{ command: CreateLoanCommand }`, `{ query: GetLoanQuery }`), each next one is written as an intersection and adds what the `load` or `write` role produced (`type AddedLoanContext = CreateLoanContext & { loan: Loan }`) |

### Domain, storage, dictionaries

| Kind | Layer | What it holds |
|---|---|---|
| `*.entity.ts` | `domain` | zod schema of the entity and the `z.infer` type derived from it — the single source of rules. Status is an enumeration: `LoanSchema.status: z.enum(["ACTIVE", "RETURNED"])`, `BookSchema.status: z.enum(["AVAILABLE", "WITHDRAWN"])`; the loan due date is `dueAt: z.iso.datetime({ precision: 3 })`. The journals `LoanEvent { id, loanId, kind, occurredAt }` and `BookEvent { id, bookId, kind, occurredAt }` are the same kind as their records, ports and mappers: journals have no new kinds |
| `*.normalizer.ts` | `domain` | normalization of entity fields: a field → core primitive table (trimming, plus lowercase for identifiers); pure functions that never reject |
| `*.record.ts` | `infrastructure` | the record shape of a single adapter, its table name, declarations of constraints and write conditions (`MEMORY_*_CONSTRAINTS`, `MEMORY_*_GUARDS`, §3) |
| `*.mapper-persistence.ts` | `infrastructure` | entity to storage record and record to what the adapter returns; only the directions the adapter calls; paired with the adapter |
| `*.constant-sort-keys.ts` | `application` | the closed set of sort keys of its projection |
| `*.constant-sort-columns.ts` | `infrastructure` | mapping of a sort key to a column or field |
| `*.constant-error-codes.ts` | `application`, later `domain` too | the closed set of failure reasons of its own module, `UPPER_SNAKE` |

### HTTP

| Kind | What it holds |
|---|---|
| `*.dto-request.ts` | shape of a request body or parameters; **a class with shape checks**: type, presence, closed set; everything else belongs to the schema. See [wire-contract.md](wire-contract.md) §5. A route with two sources gets one file per question with two classes: `<Question>PathDtoRequest` (path) and `<Question>DtoRequest` (body or query string), for example `RenewLoanPathDtoRequest` and `RenewLoanDtoRequest`; for the `:return` and `:withdraw` actions the body class is empty — it sits on `@Body()` so that extra body fields are rejected (AIP-136 “body: "*"”) |
| `*.dto-response.ts` | shape of the response body |
| `*.mapper-request.ts` | wire request to a command or a read query |
| `*.mapper-response.ts` | use case output to a response |
| `*.controller.ts` | only imports and one class |
| `*.constant-routes.ts` | route paths of the module — collection root, item template, child collection and actions, `as const`: `events: ":id/events"`, `return: ":id\\:return"` (the colon is escaped for path-to-regexp); the controller takes paths only from here, there are no string paths in decorators (decision 2026-10-16) |

### Public API of a module

| Kind | What it holds |
|---|---|
| `*.api.ts` | interface and token of what the module exposes to its neighbors; lives in `modules/<module>/api/`; types are its own, imports only `@packages/core`; only assembly files import it (§1, §2) |

### Assembly

| Kind | What it holds |
|---|---|
| `*.schema-config.ts` | zod schema of the environment |
| `*.module-config.ts` | assembly of the config and its delivery through a token |
| `*.constant-token.ts` | tokens that have no port of their own |
| `*.constant-tuning.ts` | assembly constants — host, shutdown timeout, the application passport `APP` (application name, in code, not in the environment) — and the numbers of a single module in its `application/constants/`: the loan period `LOAN_PERIOD` (§1) |

### Rules shared by several kinds

- **Names of inputs and outputs: input per question, output per subject** (decision 2026-10-16). An input is named after the question: [create-loan.command.ts](../bookhub/apps/library/src/modules/loan/application/commands/create-loan.command.ts), [get-loan.query.ts](../bookhub/apps/library/src/modules/loan/application/queries/get-loan.query.ts), [list-loans.query.ts](../bookhub/apps/library/src/modules/loan/application/queries/list-loans.query.ts); a handler is named after its input: [create-loan.command-handler.ts](../bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts), [get-loan.query-handler.ts](../bookhub/apps/library/src/modules/loan/application/queries/get-loan.query-handler.ts). An output is named after the subject: [loan.outcome.ts](../bookhub/apps/library/src/modules/loan/application/commands/loan.outcome.ts), [loan.view.ts](../bookhub/apps/library/src/modules/loan/application/queries/loan.view.ts); the single projection [loan.view.ts](../bookhub/apps/library/src/modules/loan/application/queries/loan.view.ts) answers both “give one” and “give a list”. Samples: eshop `src/Ordering.API/Application/Queries/OrderViewModel.cs` — the projections file is named after the subject, holding `Order` for `GetOrderAsync` and `OrderSummary` for `GetOrdersFromUserAsync`; nomulus `core/src/main/java/google/registry/model/eppoutput/CreateData.java` — the create output is `DomainCreateData`, `HostCreateData`.
- **A dependency field — a port, handler or service received through the constructor — and a constructor or factory parameter through which a dependency arrives are named after their own type with a lowercase first letter** (`loanRepository: LoanRepository`, `createLoanCommandHandler: CreateLoanCommandHandler`, `memoryStore: MemoryStore`, `useFactory: (bookQueries: BookQueries)`); internal state and functions are not covered by the rule (decision of 2026-10-16; extended to parameters by the decision of 2026-10-18). Samples: eshop `src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:9-13` (`_orderRepository: IOrderRepository`, `_identityService: IIdentityService`, `_mediator: IMediator`); nomulus `core/src/main/java/google/registry/flows/domain/DomainCreateFlow.java:215-226` (`extensionManager: ExtensionManager`, `historyBuilder: DomainHistory.Builder`).
- **Nothing in the use case header** (decision 2026-10-16). Between the imports and the handler class there are no types, constants or functions. Step contexts live in their own kind `*.context.ts` next to the use case and are written as intersections, not through interface inheritance. Previously contexts were the only exception to the rule “a type lives in its own kind”; the exception is lifted, and the rule holds without reservations, as the kind-in-file-name rule ([wire-contract.md](wire-contract.md) §12).
- **A controller declares no types and contains no private mappers.** The route body: build the input with the request mapper, call the use case once, project the response with the response mapper.
- **A mapper is an object of pure functions**, not a class. Method names start with `to`.
- **A request mapper does not validate.** It only transfers. The edge checks the shape, the validation step of the use case checks the meaning.
- **A port carries its own token** in the same file. A separate token file is needed only for tokens that have no port.
- **The sections of a use case and their words are named in the pipeline itself**, not guessed from the method body. Previously, after `validate` a single word stood for checking, loading and writing alike; steps with the same name but different meaning are exactly a “kind with two faces”, which must not exist, so the word `step` is gone. The chain is split into block sections, each with its own set of words:

  ```ts
  return Pipeline.command<ReturnLoanContext>()
    .accept((p) => p
      .normalize((ctx) => this.normalizeCommand(ctx))
      .validate((ctx) => checkSchema(ReturnLoanCommandSchema, ctx.command, LOAN_INVALID_INPUT)))
    .transact(this.transaction, (p) => p
      .load((ctx) => this.takeLoan(ctx))
      .ensure((ctx) => this.ensureActive(ctx))
      .write((ctx) => this.markReturned(ctx))
      .write((ctx) => this.addLoanEvent(ctx)))
    .map((ctx) => this.toOutcome(ctx))
    .run({ command });
  ```

  - `accept` — the input: `normalize` (context → context, synchronous and pure, brings fields to canonical form with domain normalizers, cannot reject; the role comes from the decision 2026-10-14) and `validate` (input against the schema via `checkSchema`, `Result<void>`), exactly one of each and in that order;
  - `transact(transaction, block)` — the transaction, the only section that touches the database: `load` (reads and puts into the context, `AppResult<Next>`) and `ensure` (checks, does not change the context, `AppResult<void>`) — both kinds in any order and number; state checks (“the book exists”, “the book is available”) are `ensure`; in a command they are followed by one or more `write` (writes and puts into the context, `AppResult<Next>`). For a read the block runs in a read-only transaction (`transaction.read`), for a command in a write transaction (`transaction.write`); the closing bracket of the block is the commit. The transaction may run the block again, so inside there is only database work;
  - `after` — commands only, after the commit: `effect` (does not change the context and by its type cannot reject, `Promise<void>`);
  - output — `map` (by its type cannot fail) and `run`.

  **What the type enforces**: there are two entry points — `Pipeline.query<Ctx>()` and `Pipeline.command<Ctx>()`, the kind of use case is set by the entry point, not by the presence of a section; the section order is `accept → transact → after → map → run` — no going back, sections do not nest; `accept` (exactly one `normalize`, then exactly one `validate`), `transact` and the output are mandatory for both kinds, so a command always has a transaction, even for a single write (eshop wraps every command); `write` exists only in a command block, after the first `write` there is no `load` or `ensure`, a command block without `write` does not compile; a read has no `write` and no `after`; `after` is optional for a command and stands only after `transact`; `effect` cannot return an error. The state classes from [pipeline.ts](../bookhub/packages/core/src/pipeline.ts) are not exported, so a chain without `accept` cannot be built (decision 2026-10-18 still holds); block states that match in shape are told apart by a private field so that TypeScript does not accept one for another. The type rules are pinned by `@ts-expect-error` checks in [pipeline.test.ts](../bookhub/packages/core/test/unit/pipeline.test.ts). **What the kind spec enforces**: `load` and `ensure` call only read ports — their own and the consumer port to a neighbor; `write` calls only write ports of its own database; inside `transact` there is no waiting on the outside world; `after` holds only what cannot fail, and everything unreliable goes through an event written in `transact` (outbox); the handler constructor dependencies follow the section order: `transaction` (the `transact` argument), read ports, write ports. The `after` section exists in the core but is not used in any use case — there are no effects; it is a core section, not a dead shape.

  Samples: eshop makes the transaction a stage of the command processing chain right after input validation — `LoggingBehavior → ValidatorBehavior → TransactionBehavior → handler` (`src/Ordering.API/Extensions/Extensions.cs:39-41`); GitLab uses a `transaction do … end` block with rollback on the response value (`raise ActiveRecord::Rollback if response.error?`, 17 services, for example `app/services/authn/personal_access_tokens/create_granular_service.rb:21-35`). None of the references has the transaction as a section inside the chain — this is our own decision; the basis is the stage order of eshop and the fact that our chain is responsible for the order. The kind of use case set by the entry point follows Nomulus, where a flow that changes the database declares itself as the kind `TransactionalFlow` (`flows/TransactionalFlow.java:23`), and eshop, where commands go through a pipeline with a transaction and reads go through a separate `OrderQueries` (`src/Ordering.API/Application/Queries/OrderQueries.cs:3`).

  Section words: `accept`, `transact`, `after`, the output `map` and `run`. The input section ends with the input being accepted or rejected. There is no separate checks section before the transaction (previously `inspect`): it existed so that checks run before the transaction, but now the checks run inside it (a use case has one transaction, see below), and a separate section would give two places about the transaction. The roles `load` and `ensure` kept their names and meaning and live in the `transact` block. The name `transact` is the same for both kinds: for a read it is a read-only transaction, for a command a write transaction; the kind is set by the entry point (“What the type enforces”, above), not by the section name — one shape for the question “where is the transaction”.

  There is no second transaction in a use case and never will be: every use case, command or read, has exactly one transaction, and the checks run inside it; if you need two transactions, those are two use cases linked by an event (the event is written in `transact`, sent in `after` - an outbox); a step does not open its own pipeline, and a transaction call inside an open one joins it. Samples: Nomulus wraps the whole flow in one transaction, with checks and write inside it (`flows/FlowRunner.java:92-105`, `flows/domain/DomainRenewFlow.java:170,189`); eshop has one transaction per command (`TransactionBehavior.cs`); Vernon, "Implementing Domain-Driven Design", ch. 10 - one transaction per use case, consistency between use cases through events. A second transaction within one use case, as in GitLab (`app/services/members/update_service.rb:22,43`), is not adopted by the same rule: checks and write go in one transaction. Retrying on `40001`/`40P01` makes sense only if the checks are re-run on a fresh snapshot - and they are, since they are inside the block.

  What is deliberately absent can be added without breaking anything: an explicit `.commit()` - the closing bracket of the block replaces it; a locking read inside the transaction (Nomulus) - not needed while the guarantee lives in the write; a section for assembling the entity before the write - for now the entity is assembled inside `write`.
- **The transaction contract lives in the core next to the pipeline**: [transaction.ts](../bookhub/packages/core/src/transaction.ts) - the interface `Transaction { read<T>(work: () => AppResult<T>): AppResult<T>; write<T>(work: () => AppResult<T>): AppResult<T> }` and a single `TRANSACTION` token, like `Result` and `Page`; this is shared machinery, not a module port (previously it had one method, `Transaction { run }`). A handler of any kind receives it first in the constructor (`transaction: Transaction`) and passes it to the section: `.transact(this.transaction, …)`; in a read the section calls `read`, in a command it calls `write`, so the calling code passes no flags and does not branch. The technology binds the adapter in its own module: `{ provide: TRANSACTION, useClass: MemoryTransaction }` in `MemoryPersistenceModule` (§3), `PgliteTransaction` in the pglite module. The `write` contract: run the block; on `err` roll back and return `err`; on a database conflict retry the whole `transact` block - together with `load` and `ensure`, on a fresh snapshot - a bounded number of times; once the attempts are exhausted return "aborted" - `ABORTED` (409, the first use of the code exactly per `code.proto`: "restart the read-modify-write"). The `read` contract: run the block in a read-only transaction, without retry; on `err` return `err`. A nested call joins the open transaction instead of opening a second one: `read` inside `write` and inside `read` joins the open one; `write` inside `read` is a program error, an exception, not a silent join. Adapters: memory - `read` and `write` in one queue, `read` without a snapshot (§3); PGlite - `read` as `db.root.transaction(…, { accessMode: "read only" })`, `write` as a regular transaction, blocks run one at a time under the mutex of the single connection; Postgres - `read` in read-only REPEATABLE READ without retry, `write` in SERIALIZABLE with up to 6 attempts and `ABORTED` at the end. Only database failures are retried (Nomulus `persistence/JpaRetries.java:27-36`: `40001` serialization_failure, `40P01` deadlock, `55006`, `55P03`, `OptimisticLockException`); a key violation is not retried - it is an answer to the client; a dropped connection → `UNAVAILABLE` (503). Samples: Nomulus `flows/FlowRunner.java:100-105` (`jpaTransactionManager.transact(…)` around the whole flow), `flows/CheckApiAction.java:112` (a read transaction with different isolation - `replicaTm().transact(TRANSACTION_REPEATABLE_READ, …)`), `persistence/transaction/JpaTransactionManagerImpl.java:90,204-209` (6 attempts, a nested one is not retried), `FlowRunner.java:92-96` (already in a transaction → join); eshop `TransactionBehavior.cs:27-30` (`HasActiveTransaction → next()`). Adapters take the transaction connection from the async context (`AsyncLocalStorage`; eshop - a shared `DbContext` per request, Nomulus - `ThreadLocal<TransactionInfo>`, `JpaTransactionManagerImpl.java:111`): the port methods have no parameter for it. None of the references has distributed transactions, and we will not have them either.
- **Two zones of a use case** (previously there were three). The transaction - `transact`: reads from its own database and from a neighbor through the consumer port, checks and writes; only database work, no waiting on the outside world, because the block may run again (GitLab `doc/development/database/transaction_guidelines.md:95-106`: "ideally a transaction contains only database calls; do not send email, do not call HTTP, do not touch files"). Effects go after the commit (`after`: email, neighbor, queue; eshop publishes events after the commit, `TransactionBehavior.cs:52`; GitLab `run_after_commit`, `app/models/concerns/after_commit_queue.rb:11`). A reliable effect is writing the event in `transact` and sending it in `after` (outbox: eshop `OrderingIntegrationEventService.cs:40`, `SaveEventAsync(evt, GetCurrentTransaction())`); the outbox is deferred (§8). The state guarantee is held by the write itself (§3): the write conditions in `*.record.ts` remain a safety net independent of isolation, so the transaction is short and isolation is a setting of the database adapter.
- **Allocation of responsibilities across layers**:

  | Layer | Does | Does not do |
  |---|---|---|
  | entity `*.entity.ts` | shape and what "active" means (status) | — |
  | use case, `transact` → `ensure` | a clear check through the read port (`existsBy…`) | does not guarantee |
  | use case, `transact` → `write` | calls the write port, unwraps the `Result` | does not translate errors |
  | write port `*.repository.ts` | narrow contract, returns `Result` | does not know the storage |
  | record `*.record.ts` | table, record shape, declarations of constraints and conditions | — |
  | adapter `memory-*.repository.ts` | entity ↔ record, calls the technology | does not check by hand, does not branch |
  | technology `bookhub/packages/persistence/<tech>/` | executes the declarations, the only `catch`, transaction, retry, `UNAVAILABLE`/`INTERNAL`/`ABORTED` | does not know entities and module reasons |
- **Status is an enum, the source of truth**: `LoanSchema.status: z.enum(["ACTIVE", "RETURNED"])`, `BookSchema.status: z.enum(["AVAILABLE", "WITHDRAWN"])`. Constraints and conditions are read from the status (`key: status === "ACTIVE" ? bookId : null`, `when: status === "ACTIVE"`). There are no empty strings or placeholders: `returnedAt: ""` is a substitution of the concept, and Nomulus's named placeholder `END_INSTANT` (`model/EppResource.java:118,333`) is the same trick, only named; we have no optional values. The moment of transition is the `occurredAt` of a journal record, not an entity field. Samples: eshop `OrderStatus` (`src/Ordering.Domain/AggregatesModel/OrderAggregate/Order.cs:18`), GitLab `state_machine :state_id` (`app/models/issue.rb:346`), AIP-216.
- **The client sends the `id` of a new entity**: one `randomUUID()` per new entity on the client, and a retry of the same creation goes with the same `id`. `create-*.dto-request.ts` starts with the `id` field (`@IsString() @IsNotEmpty()` - the edge checks only the shape); the command stays a `.pick` from the entity with `id` (`LoanSchema.pick({ id: true, bookId: true, memberId: true })`); the request mapper passes it through; `normalize` is `normalizeUuid`, `validate` is `z.uuid()`. A retry runs into the declared constraint `<table>_pkey` → `ALREADY_EXISTS` (409), with reasons `LOAN_ALREADY_EXISTS` and `BOOK_ALREADY_EXISTS`; the client does `GET /loans/{id}`. Journal records are internal entities, their `id` is generated by the server: `randomUUID()` in `src` remains only there. Samples: Nomulus (the domain name comes from the client, a retry → `OBJECT_EXISTS`, `flows/ResourceFlowUtils.java:129-132`), Kubernetes (creation by name → 409 `AlreadyExists`), Google AIP-133 (`{resource}_id` on creation); the operation key for retrying the same delivery is in [idempotency.md](idempotency.md).
- **A repeated transition is an error, not a silent success**: return is `markReturned(id)`, condition `active`; a repeat → `FAILED_PRECONDITION` (400) `LOAN_ALREADY_RETURNED`; withdrawal is `markWithdrawn(id)`, condition `available`, a repeat → `BOOK_ALREADY_WITHDRAWN`. This follows Google AIP-216 (an invalid transition → `FAILED_PRECONDITION`) and Nomulus (`flows/domain/DomainDeleteFlow.java:308`); a silent success would require a "skip the write" branch, which sections cannot do.
- **Renewal is an "if the current value matches" guard**: the command is `{ id, currentDueAt }`, where `currentDueAt` is the echo of `dueAt` from the response, like the AIP-154 etag. `transact`: first `ensure` "loan is active" → `LOAN_ALREADY_RETURNED` and `ensure` "due date matches" → `LOAN_DUE_DATE_MISMATCH` (both `FAILED_PRECONDITION`, 400), then `write`: `renew(id, currentDueAt, dueAt)`, write condition `activeWithDueAt(currentDueAt)`; a mismatch at write time is a race, `ABORTED` (409) `LOAN_CHANGED_CONCURRENTLY`: "re-read and retry" (AIP-154: an etag mismatch → `ABORTED`). The new due date is `dueAt + LOAN_PERIOD.durationMs`, the first is `issuedAt + LOAN_PERIOD.durationMs`; `precision: 3` in the `dueAt` schema keeps string comparison honest (a value without milliseconds → `INVALID_FORMAT`). Nomulus calls this an idempotency check (`flows/domain/DomainRenewFlow.java:331-335`, `IncorrectCurrentExpirationDateException`).
- **Route grammar - Google AIP-136 custom methods**. A slash leads inward - a resource and a child collection (`GET /loans/{id}/events`, in `*.constant-routes.ts` - `events: ":id/events"`); a colon is an action on what is on the left (`POST /loans/{id}:return`, `POST /loans/{id}:renew`, `POST /books/{id}:withdraw`; `return: ":id\\:return"`). The express 5 router parses these paths itself and hands over a clean `id`, so there is no string parsing in the code; RFC 3986 allows `:` in a path segment. An action needs `@HttpCode(HttpStatus.OK)`: Nest answers `@Post` with 201 by default, and an action creates nothing. The kind spec checks "an action goes through a colon". Rejected: the subresource `/loans/:id/return` (GitLab `…/approve`, Kubernetes `…/eviction`) - outside the adopted standard, the action is indistinguishable from a child collection; eshop `PUT /orders/cancel` with the number in the body - an action without a resource address.
- **Constructor dependency order is section order**: `transaction: Transaction` is the argument of `transact`, the first section after `accept`, then the read ports, then the write ports; for both kinds. **One "now" per write**: a journal event takes its moment from the written entity - the `occurredAt` of the `ISSUED` event equals the `issuedAt` of the loan, there is no second `new Date()`.
- **A difference from the question is not a symmetry violation**. Identical things are done identically: the transition command, the write condition, the journal and the action route have the same shape in both modules. The absence of a thing where it is not needed is not considered a violation: book creation has no `ensure` in `transact` - a repeat runs into `books_pkey` and immediately yields 409, whereas loan creation needs the first check `existsById` because it is followed by "book is available", which would otherwise answer a repeat with 400; a book has no "if the current value matches", a loan has no "available".
- **Checks are split across stages.** The edge checks only the shape, four checks and the list is closed: field type (`WRONG_TYPE`), presence of a required field (`FIELD_REQUIRED`), validity of a value from a set and rejection of extra fields (`VALUE_NOT_ALLOWED`). Meaning - length, bounds, valid state - only inside. While there are no value objects, meaning lives in a check step in the use case; with the move to DDD it moves into value objects and the step disappears. Details: [wire-contract.md](wire-contract.md) §5.
- **Normalization is its own step between the edge and the rules** (decision 2026-10-14). Input passes through three places: the edge checks the shape (`*.dto-request.ts`); the first role of the use case, `normalize`, brings values to the norm with the domain normalizer (`*.normalizer.ts` next to the entity — a table "entity field that arrives from outside → core primitive"; for text fields the primitive is `normalizeText` (trims whitespace at the ends), for identifiers it is `normalizeUuid` (trimmed by the same `normalizeText` and lowercased — a UUID per RFC 9562 is case-insensitive, while the store searches by exact string; decision 2026-10-18), both in [text-normalization.ts](../bookhub/packages/core/src/text-normalization.ts); it cannot reject); the `validate` role checks the rules with a schema. The schema only checks and changes nothing: there is no trimming in the zod chains, and a string that is empty after normalization fails `min(1)` and gets `LENGTH_OUT_OF_RANGE`. The normalized value is what gets stored. A field of a read request that the entity does not have is normalized with a core primitive directly in the use case (`search` of the book list). Trimming in `src` is written in one place — in the primitive. This is how `strip_attributes!` before `before_validation` in GitLab, `normalizes` in Rails and `PrepareForCreate` before `Validate` in Kubernetes are arranged. Only the edge checks type and shape, and the type is not rechecked inside; meaning — emptiness, length, page bounds (including `skip ≥ 0` in `checkPageRequest`) — is checked by the use case and the machinery themselves, without relying on the edge (decision 2026-10-18; GitLab `app/models/project.rb:684-690` checks emptiness, length and format, but not type; Nomulus `RequestParameters.java:70,92` answers 400 for type and presence at the edge).
- **The storage technology is not visible above its adapter.** The storage is wired once, in `AppModule`: `MemoryPersistenceModule.register({ errorDomain: PROJECT.name })` — a global module, the project values come from the `@packages/identity` passport at wiring time; the storage and the transaction queue are shared by all modules. A subject module does not import the storage, it only binds the port to the adapter — this is a single binding line, and the adapter class name in it is legitimate; there is nothing else in the module. The storage is born in the shared machinery (`MemoryStore`), and the adapter takes its table by name. With a second adapter, the wiring line in `AppModule` and the adapter class names change, and nothing above the adapters does. The HTTP edge is wired the same way: `HttpTransportModule.register({ errorDomain, errorTypeBase })` installs the array-body pipe, the shape-validation pipe and the error filter globally. The rule for passing values into packages is §7.

## 7. Configuration

Configuration lies at the layer it belongs to: project, application, foundation package, module. A value flows only top to bottom: from the project passport and the application env through the application assembly (`AppModule`) into packages and modules. A package and a module do not fetch values themselves.

### General rules

- One zod schema per application, with no default values and no `optional`: a missing variable must fail, not be substituted silently.
- Environment variables are read in **exactly one place** in the application. The variable name never appears as a string in application code or in packages.
- A value reaches the consumer through an injection token. The consumer is given a narrow slice, not the whole set: the server gets `ServerConfig { host, port }`, the storage gets `{ errorDomain }` and its own: the PGlite data folder or the Postgres database URL, not the whole env and not the whole `PROJECT`.
- The following count as magic: a port or host literal in place, a string injection token instead of a symbol, a timeout as a number in place.

### Levels

- **Project.** The only thing shared by all applications of the project is the `@packages/identity` passport: [project-identity.ts](../bookhub/packages/identity/src/project-identity.ts), `PROJECT = { name, errorTypeBase }` — the project name and the error address base `urn:<project>:error`. Only applications may take the passport. This is an Nx boundary rule: the `scope:identity` tag in `depConstraints` ([eslint.config.mjs](../bookhub/eslint.config.mjs)), a permanent example of a violation is [bookhub/apps/library/test/architecture/cases/workspace/package-identity/](../bookhub/apps/library/test/architecture/cases/workspace/package-identity/). Inside an application it is taken by the assembly and the `infrastructure` layer (ESLint, rule `project-package`); `domain`, `application` and `api` do not. There is no shared project `.env` and no shared settings package; this is a rejected option: a shared file would tie applications together through variables needed by only one of them, and a settings package would know the variable names of all applications.
- **Application.** Each application has its own, in one shape:
  - the `APP = { name }` passport in code — [app-identity.constant-tuning.ts](../bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts); the server constants are next to it, `SERVER = { shutdownTimeoutMs }` in [server.constant-tuning.ts](../bookhub/apps/library/src/bootstrap/config/server.constant-tuning.ts); the address the server listens on is not a constant but the `HOST` variable: on a machine it is 127.0.0.1, in a container 0.0.0.0, and compose exposes the port outside only on 127.0.0.1 ([compose.yaml](../bookhub/compose.yaml));
  - its own `.env`: the sample [.env.example](../bookhub/apps/library/.env.example) is kept in git, the `.env` itself is ignored (root `.gitignore`); the `start` script runs `node --env-file-if-exists=.env`, so the file may be absent; a variable set in the launch command takes precedence over a line in the file — Node does not overwrite an already set variable from the file;
  - one zod schema — [env.schema-config.ts](../bookhub/apps/library/src/bootstrap/config/env.schema-config.ts) — and the only place that reads `process.env` — [app-config.module-config.ts](../bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts); from there the value goes out as a narrow `ServerConfig` slice under the `SERVER_CONFIG` symbol ([app-config.constant-token.ts](../bookhub/apps/library/src/bootstrap/config/app-config.constant-token.ts));
  - the application chooses the variable names: server address and port `HOST` and `PORT`, storage choice `PERSISTENCE`, PGlite data folder `PGLITE_DATA_DIR` and Postgres address `DATABASE_URL`.

  A future application (`apps/notifications`) repeats the same shape with its own files: its own `APP` passport, its own `.env.example`, its own schema and its own place of reading. The project passport is shared between them.
- **Foundation packages** (`@packages/core`, `@packages/transport-*`, `@packages/persistence-*`). They hold no project values, do not read env and do not know the application variable names. A package declares what it needs — an options type and a token symbol in the file of the class that accepts them (`MEMORY_PERSISTENCE_OPTIONS` in [memory-store.ts](../bookhub/packages/persistence/memory/src/memory-store.ts), `HTTP_TRANSPORT_OPTIONS` in [app-error-filter.ts](../bookhub/packages/transport/http/src/app-error-filter.ts)) — and the application passes a ready value at wiring time in a single form, `XModule.register(options)` in `AppModule`: `MemoryPersistenceModule.register({ errorDomain })`, `HttpTransportModule.register({ errorDomain, errorTypeBase })`, with values from `PROJECT`. The database packages work the same way: `PglitePersistenceModule.register({ errorDomain, dataDir, migrationsFolder, onLockLost })` and `PostgresPersistenceModule.register({ errorDomain, databaseUrl, migrationsFolder })` receive the ready folder and address, read by the application from its own variables, and not the names `PGLITE_DATA_DIR` and `DATABASE_URL`; what to do when the folder lock is lost is decided by the application (`onLockLost`: a message and code 1). The migration folders are application constants `PERSISTENCE_MIGRATIONS` in [persistence.constant-tuning.ts](../bookhub/apps/library/src/bootstrap/config/persistence.constant-tuning.ts). Classes and functions without DI receive the value from whoever creates them: `MemoryStore` passes `errorDomain` to each table (`MemoryTable`) and from `readPage` to the core `checkPageRequest`; the core has no project values of its own, it receives them as an argument.
- **Module.** The module's own numbers and settings are constants inside the module, in `application/constants/<module>.constant-tuning.ts`: the loan period `LOAN_PERIOD` in [loan.constant-tuning.ts](../bookhub/apps/library/src/modules/loan/application/constants/loan.constant-tuning.ts). A module does not read env. Numbers about the machinery that are shared by the whole application live in the core: `PAGINATION` ([pagination-bounds.ts](../bookhub/packages/core/src/pagination-bounds.ts)) and `FILTER` ([filter-bounds.ts](../bookhub/packages/core/src/filter-bounds.ts)); details — §1, "`@packages/*` packages and the import rule".

The full path of a value:

```
PROJECT (@packages/identity) ──────────────┐
.env or command → envSchema → token ─────┼→ AppModule: XModule.register(options) → package token → package class → functions via argument
APP, SERVER (bootstrap/config) ───────────┘   module: its own *.constant-tuning.ts; core: PAGINATION, FILTER
```

### Storage and Compose

- **Storage choice** — the `PERSISTENCE` variable with the values `memory`, `pglite` and `postgres`. The `persistenceSchema` schema in [env.schema-config.ts](../bookhub/apps/library/src/bootstrap/config/env.schema-config.ts) is `z.discriminatedUnion("PERSISTENCE", …)`: each value has its own required variables, `PGLITE_DATA_DIR` for `pglite`, `DATABASE_URL` for `postgres` (a `postgres://` or `postgresql://` address), and none for `memory`. There is no default value: without `PERSISTENCE` the process does not start. By the same value the assembly takes the technology module from the `PERSISTENCE_MODULES` map in [app.module.ts](../bookhub/apps/library/src/app.module.ts), and the subject modules take their own adapters (§3).
- **A configuration failure comes before Nest starts.** [main.ts](../bookhub/apps/library/src/main.ts) checks env with the schema before `NestFactory.create`; a wrong configuration produces only the `z.prettifyError` text (`formatEnvError`) on stderr, with no stack, and exit code 1. The `db:migrate` task ([migrate.ts](../bookhub/apps/library/src/migrate.ts)) checks the same storage schema, without `HOST` and `PORT`. Known startup failures — unapplied migrations, a PGlite folder that is in use, an unavailable Postgres, a role denied in migrations — also come with their own text and code 1 (`formatStartupError` in [app.ts](../bookhub/apps/library/src/app.ts)). The check is the `test:config` task (§1).
- **Database roles.** Two login roles modeled on `initialize_roles.sql` of Nomulus. The migrations role `library_migrator` owns the `library` database and the `public` schema, creates tables and, with the `CREATEDB` privilege, the databases for check runs. The application role `library_app` is a member of `library_readwrite`: it reads and writes rows but cannot create or drop tables; it only reads the Drizzle migration journal, to find unapplied migrations at startup. This way an application bug or breach does not change the schema, and the schema changes only in a separate step under a separate role. The roles and the database are created by [01-roles.sh](../bookhub/infra/postgres/init/01-roles.sh) once, on an empty volume; the privileges inside the database are in [database-grants.sql](../bookhub/infra/postgres/database-grants.sql), which the check harness also runs on every run database. The role passwords are in the shared `.env` of the workspace (`POSTGRES_PASSWORD`, `LIBRARY_MIGRATOR_DB_PASSWORD`, `LIBRARY_APP_DB_PASSWORD`), the sample is [.env.example](../bookhub/.env.example).
- **Migrations are a one-off step.** The `migrate` service runs `node dist/src/migrate.js` under the migrations role and exits; the application and the database port forward wait for its successful completion (`service_completed_successfully`). The application itself does not apply migrations: when some are unapplied it refuses to start (§3).
- **Compose** — [compose.yaml](../bookhub/compose.yaml): one application image ([Dockerfile](../bookhub/Dockerfile)) for `migrate`, `library` and `library-debug`, and the `postgres-data` volume for the database data. Ports are exposed outside only on 127.0.0.1. A profile enables a service but does not add a port to an existing one, so the database port for processes on the machine is provided by a separate forwarding service, `postgres-host`, while `postgres` itself has no ports.

| Profile | What it adds | What is open on the machine |
|---|---|---|
| no profile | `postgres` and the one-off `migrate` | nothing |
| `native` | `postgres-host` — a forward to `postgres`, opened after migrations: a process on the machine would refuse a lagging database anyway | `127.0.0.1:5432` — for `start` with `PERSISTENCE=postgres` and `test:postgres` |
| `isolate` | `library` — the application in a container under the application role, listens on `0.0.0.0` | `127.0.0.1:3000` |
| `debug` | `library`, `library-debug` — the same image under the Node inspector, `netshoot` — network tools in the network namespace of `library`, and `postgres-host` | `127.0.0.1:9229` — inspector, `127.0.0.1:3001` — requests to `library-debug`, as well as `127.0.0.1:3000` and `127.0.0.1:5432` |

The workspace targets `check:all` and `stop:all` in [package.json](../bookhub/package.json) bring everything up, check it, and shut it down with one command: `check:all` — the database with the `native` profile, the `nx run-many -t build lint test` run, the application with the `isolate` profile and a request to it; `stop:all` — `docker compose down` with all profiles, the volume stays.

A workspace command name is `verb:object[:variant]`: the verb comes first, from the set of verbs `start`, `stop`, `reset`, `check`, as in `test:memory` and `lint:docs`. Each such command is an Nx target in the root `package.json` plus an entry in its `scripts` that merely calls the target, because `pnpm` sees only `scripts`; a target name with a colon is quoted in the call, otherwise Nx parses it as project:target:configuration. An exception, with the reason: `db:migrate` and `db:generate:*` start with the object, because `migrate:db` reads worse.

Application settings are split by mode, and the application reads only environment variables (12 factors): passwords are in the shared `.env`; `.env.native` and `.env.isolate` hold `PERSISTENCE`, `HOST`, `PORT`, `DATABASE_URL`, where the URL is built with a `${LIBRARY_APP_DB_PASSWORD}` reference to the password from `.env`, so the password is written once. Compose attaches `.env.isolate` through the service `env_file`, and `compose.yaml` has no values. The samples of all three files are in git, the files themselves are not; in a fresh clone they are created by copying the samples. When `envFile` is missing, Nx 24 prints `ENOENT` and finishes the task with exit code 0 — a false green run — so the targets with `envFile` and `start:isolate` depend on the targets `check:env:native` and `check:env:isolate` ([check-env.sh](../bookhub/scripts/check-env.sh)): without the file they fail with the text "create … from … .example". References are expanded by Compose and Nx (the task `envFile`), but `node --env-file` does not, so running on a machine goes through the targets `pnpm start:infra`, `pnpm stop:infra`, `pnpm start:native` and `pnpm start:isolate` ([package.json](../bookhub/package.json)); on a server the same keys are set by the orchestrator environment, with no files there.

### Fault tolerance

Retry after a failure is split into three levels, each answering its own question:

- **How to retry** — the core `retry` mechanism ([retry.ts](../bookhub/packages/core/src/retry.ts)): the delay doubles up to a cap with jitter, and after the last attempt it throws `RetriesExhaustedError`. The core knows neither the technology nor the error codes: a `RetryPolicy` is passed to it.
- **What and how many times to retry** — the technology package, with its own policy next to the place of the retry: `POSTGRES_RETRY` in [postgres-transaction.ts](../bookhub/packages/persistence/postgres/src/postgres-transaction.ts) retries only conflicts with a neighboring transaction (SQLSTATE `40001` — `serialization_failure` and `40P01` — `deadlock_detected`), six attempts; exhausted attempts give `ABORTED` with the reason `TRANSACTION_ABORTED`. Other database failures are not retried and go up as they are.
- **Business numbers** — the module, in its own `*.constant-tuning.ts`, like the loan period in [loan.constant-tuning.ts](../bookhub/apps/library/src/modules/loan/application/constants/loan.constant-tuning.ts). The numbers of the retry machinery do not move there.

Rules:

- A number moves to env only when it differs between environments (12-factor, III). One that is the same everywhere stays a constant in code: the number of attempts, the delay and the cap are the same for a machine, a container and CI. The server host differs, which is why it is the `HOST` variable and not a `SERVER` field.
- Retry happens at exactly one level, the transaction level: when several levels retry, the attempts multiply and the load on the failing dependency grows like an avalanche. A nested transaction runs in the frame of the outer one and does not retry itself; the HTTP edge does not retry the response; the client retries a command only with the operation key `Idempotency-Key`, and then a repeated delivery returns the stored result ([idempotency.md](idempotency.md)).
- Inside a transaction there is only database work. A retry runs the whole block again, so an email or a call to someone else's service from inside would go out as many times as there were attempts; external actions go after the commit: in the `after` section whatever cannot fail, and anything unreliable as an event written in `transact` (outbox).

Sources: Nomulus — `util/src/main/java/google/registry/util/Retrier.java` (delay doubling up to a cap), `core/src/main/java/google/registry/persistence/JpaRetries.java` (which database failures are retried), `core/src/main/java/google/registry/persistence/transaction/JpaTransactionManagerImpl.java:90,180` (number of attempts; a nested transaction is not retried); Google SRE book, chapter «Addressing Cascading Failures» (retry at one level, attempt budget, delay jitter); AWS Builders' Library, «Timeouts, retries and backoff with jitter» (exponential delay with jitter, retry only idempotent operations).

### Samples

- eshop: each service has its own configuration — `src/Ordering.API/appsettings.json`; a service takes the connection string by the name of its database (`src/Ordering.API/Extensions/Extensions.cs:17`, `GetConnectionString("orderingdb")`), and the databases are handed out to services by the build `src/eShop.AppHost/AppHost.cs:17-20`. There is no shared settings file for all services.
- GitLab: settings are collected into one object at startup, and code takes them through `Gitlab.config` (`lib/gitlab.rb:28-30`), not from env on the spot.
- Nomulus: settings are read once (`CONFIG_SETTINGS`, `core/src/main/java/google/registry/config/RegistryConfig.java:1881`) and handed out as narrow values through `@Provides @Config("projectId")` (same file, lines 115-119): the consumer gets one value, not the whole set.
- client-go: the library does not read env and receives a ready configuration — the `Config` type in `rest/config.go:56`, and the client is built from it with `NewForConfig(c)` (`kubernetes/clientset.go:500`); where the configuration came from is up to the caller.

## 8. What remains unresolved

- Appendix B in [tz.md](tz.md) describes the old shape of the project and is to be rewritten for this contract.
- Move to DDD: value objects, invariants, specifications, a separate type for the domain error, accumulation of failures. Decided to do later; places for it are left ([wire-contract.md](wire-contract.md) §11).
- Deferred, can be added without breaking anything:
  - an explicit `.commit()` — the closing bracket of the block replaces it, the place is there (the item «second transaction in one use case» is dropped: the second transaction was rejected, the check «available» runs in the write transaction, §6);
  - read with a lock inside a transaction (Nomulus) — not needed while the guarantee is in the write, and collisions on Postgres are caught by SERIALIZABLE isolation with a block retry (§3);
  - a section for building the entity before the write — currently the entity is built inside `write`;
  - outbox as an implementation — there is room: the event is recorded in `transact` and sent in `after`; to be built when the first external recipient appears;
  - an operation key for incoming messages — the queue consumer edge puts the message `id` into the command `operationKey`, the key table is the same ([idempotency.md](idempotency.md)); built together with the broker;
  - loan cancellation — a return under another name, gives no new shape;
  - a ban on writing off a loaned book — requires a back-reference from books to loans, recorded as a constraint (§2);
  - multi-tenancy and roles. Constraints for today, so as not to hit a wall: `*.record.ts` is the place for adapter declarations, and the binding of scope dimensions (tenant, owner) to a table is declared there, next to the constraints; ports accept a conditions object; no `if` on roles and tenants in adapters. The codes `FORBIDDEN` and `UNAUTHORIZED` already exist; without permissions AIP-133 prescribes answering `PERMISSION_DENIED` for a taken `id`, not 409 — this is recorded together with roles.

Closed:

- checking the shape at the edge (request classes) and the meaning in the use case (the `validate` step by schema); the storage is born in the shared machinery, not in the module; a list route with filter, search and page;
- a transaction in the use case — the `transact` section and the `Transaction` contract in the core; guarantees in the write — declared constraints and conditions in `*.record.ts`, executed by the technology; a client-supplied `id` on creation in both modules; return and extension of a loan, write-off of a book; event logs of both modules with reading in the «give a list» shape;
- three storages in one shape — memory, PGlite and Postgres, by technology package and by a set of adapters per storage in each module (§3), chosen by the `PERSISTENCE` variable (§7); the Postgres adapter: the single error translation of `postgresRun`, indexes named from the `*.record.ts` declarations, `UPDATE … WHERE` from the conditions, block retry on `40001` and `40P01`, distinguishing «no row» from «condition not met» by reading before the write, the block connection from `AsyncLocalStorage`; database roles, one-off migrations and Compose with profiles (§7); the operation key `Idempotency-Key` and the `claim` role on HTTP commands — a retry of the same delivery returns the stored result, keys older than the term are removed by cleanup inside the application process ([idempotency.md](idempotency.md)); contract and end-to-end checks on all three storages (§1, «Layout of checks»).

## 9. Sources

- Eric Evans, Domain-Driven Design, 2003: ch. 6 on the repository, ch. 9 on the specification. The repository does not give the client the flexibility of a query language; translating a specification into the store language is a hard special task.
- Vaughn Vernon, Implementing Domain-Driven Design, 2013, ch. 10: one transaction per use case, consistency between use cases through events; ch. 12: a query optimal for the use case; pagination as a parameter of a specific method.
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
- Nomulus (Google), `core/src/main/java/google/registry/`: `flows/FlowRunner.java:92-119` — a transaction around the whole flow and joining an open one; `flows/TransactionalFlow.java:23` — the kind of flow that changes the database; `flows/CheckApiAction.java:112` — a read transaction with different isolation; `persistence/transaction/JpaTransactionManagerImpl.java:90,111,204-209` — bounded retry, a nested one is not retried, the transaction in `ThreadLocal`; `persistence/JpaRetries.java:27-36` — which database failures are retried; `flows/domain/DomainCreateFlow.java:263,441` — the «does not exist yet» check first, history is written together with the domain; `flows/domain/DomainRenewFlow.java:254-256,331-335` — renewal with a check of the current term; `flows/ResourceFlowUtils.java:123-132` — repeated create → «already exists»; `db/src/main/resources/sql/schema/nomulus.golden.sql:1841` — partial unique index.
- eshop (Microsoft), `src/Ordering.API/Application/Behaviors/TransactionBehavior.cs:27-52` — the transaction as a stage of the command chain, joining the active one, publishing events after the commit; `src/Ordering.API/Extensions/Extensions.cs:39-41` — the order of stages; `src/Ordering.API/Application/Queries/OrderQueries.cs:3` — reads separate from the command pipeline.
- GitLab, `doc/development/database/transaction_guidelines.md:95-106` — only database calls inside a transaction; `doc/development/sql.md:627-637` — "find, then create" is not atomic, the guarantee is held by a unique index.
- Spring Data Commons, `PartTree.java:61-67` — parsing the name of a derived query: the word between `exists` and `By` is descriptive; `PersistenceExceptionTranslationRepositoryProxyPostProcessor.java:25-31` — translating store errors on the repository proxy.
- Google AIP-136 Custom methods (an action via a colon), AIP-154 Resource freshness (etag mismatch → `ABORTED`), AIP-216 States (an invalid transition → `FAILED_PRECONDITION`), AIP-133 Create (`{resource}_id`); `google/rpc/code.proto` — the meaning of `ABORTED`, `FAILED_PRECONDITION`, `ALREADY_EXISTS`.
