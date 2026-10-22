# bookhub

Monorepo of the golden mini-project of the architecture: the library application — books and loans on NestJS 11 and TypeScript strict — and packages with shared machinery that the application takes through the `@bookhub/<name>` entry point. The parts are assembled as pnpm workspaces (`bookhub/pnpm-workspace.yaml`), and Nx on top of them builds the graph of parts, runs their tasks and enforces the boundaries between them (D088). How the application itself is built is described in its README — [`bookhub/apps/library/README.md`](apps/library/README.md); the contract it is written against is [`docs/architecture.md`](../docs/architecture.md) and [`docs/wire-contract.md`](../docs/wire-contract.md).

## Layout

`apps/` — applications. `packages/` — shared code by responsibility: the core `core`, transport `transport/<technology>`, storage `persistence/<technology>`; within a responsibility, by technology. The package name is `@bookhub/<responsibility>-<technology>`; the core has no technology — `@bookhub/core`. A package has no subject matter: **a new area is a module inside `library`** (`bookhub/apps/library/src/modules/<module>/`, next to `book` and `loan`), not a new package and not a new application; an area becomes a separate application only if it needs its own database and talks to the others only through events. The layout and boundary rules are in `docs/architecture.md` §1, subsection "Layout of the `bookhub/` monorepo".

Each part is a directory with its own `package.json`: the name, the `description`, the Nx tags in the `nx` field and the tasks in `scripts`. The root `bookhub/package.json` has no tasks (D084): a command lives in one place — in the part it belongs to — and Nx or `pnpm --filter` runs it from the root.

## Parts

The table is built by the generator `bookhub/apps/library/test/readme-blocks.ts` from the live tree: one row per `package.json` under `bookhub/apps/` and `bookhub/packages/`, the tags come from its `nx` field, and "Can depend on" lists the parts that the `@nx/enforce-module-boundaries` rule in `bookhub/eslint.config.mjs` (`depConstraints`) allows. A new part breaks `check:readme` until the table is regenerated.

<!-- generated:parts -->
| Part | Path | Tag | Can depend on | What is inside |
|---|---|---|---|---|
| `@bookhub/library` | `bookhub/apps/library/` | `type:app` | `@bookhub/core`, `@bookhub/persistence-memory`, `@bookhub/transport-http` | NestJS application: modules of the subjects (books and loans) split into the layers domain, application, infrastructure, the assembly and eleven HTTP routes |
| `@bookhub/core` | `bookhub/packages/core/` | `scope:core` | — | Core: result, error, sectioned pipeline, transaction contract, schema helper, text normalization, page, reason sets |
| `@bookhub/persistence-memory` | `bookhub/packages/persistence/memory/` | `scope:persistence` | `@bookhub/core` | In-memory storage: tables with declared keys and write conditions, in-memory transaction, page machinery |
| `@bookhub/transport-http` | `bookhub/packages/transport/http/` | `scope:transport` | `@bookhub/core` | HTTP edge: replier, error filter, RFC 9457 error body, conversion of a request number to an integer |
<!-- /generated:parts -->

## Commands

Commands are run from the root of the `bookhub/` monorepo:

```
pnpm install --frozen-lockfile
npx nx run-many -t build lint test
npx nx graph
npx nx run @bookhub/library:test
pnpm --filter @bookhub/library readme:generate
```

`pnpm install --frozen-lockfile` installs the dependencies of all parts strictly per `bookhub/pnpm-lock.yaml`. `npx nx run-many -t build lint test` runs three tasks for every part that has them:

- `build` — a strict `tsc -b` of the part into its `dist/`; the packages the part depends on are built first (`dependsOn` in `bookhub/nx.json`), and the result is cached;
- `lint` — ESLint of the part with the `@nx/enforce-module-boundaries` rule: importing a part that is not in the "Can depend on" column is an error; the result is cached. The rule sees the graph of parts only when run from `bookhub/`;
- `test` — checks of the part after its build, without a cache. For `@bookhub/library` it is a chain of checks of imports, part boundaries, the Nx graph, paths in documents, README blocks and a run of the application — the steps are listed in the application README; for `@bookhub/persistence-memory` it is the test of the in-memory storage machinery; `@bookhub/core` and `@bookhub/transport-http` have no `test` task of their own, their code is verified by the application run.

`npx nx graph` shows the graph of parts and tasks in the browser. `npx nx run @bookhub/library:test` runs only the `test` task of the application together with the build of what it depends on. `pnpm --filter @bookhub/library readme:generate` rewrites the generated blocks of this README and of the application README; `pnpm --filter @bookhub/library check:readme` only compares them and fails on a block that has drifted.

Nx works only locally: in `bookhub/nx.json` Nx Cloud (`neverConnectToCloud`), the background process (`useDaemonProcess`) and analytics (`analytics`) are turned off, and the task cache is local only.

## Check results

The lines below are the latest lines of the live output of the checks; the generator maintains them too:

- the import check inside the application `check:imports`: <!-- generated:passed:library/check-imports -->`IMPORTS PASSED 114 files`<!-- /generated:passed:library/check-imports -->;
- the permanent cases of part boundary violations `check:boundaries:cases`: <!-- generated:passed:library/check-boundary-cases -->`BOUNDARY CASES PASSED 5/5`<!-- /generated:passed:library/check-boundary-cases -->;
- the Nx graph of parts, tags and settings `check:workspace`: <!-- generated:passed:library/check-workspace -->`WORKSPACE PASSED 4 projects 5 edges`<!-- /generated:passed:library/check-workspace -->;
- the application run `smoke`: <!-- generated:passed:library/smoke -->`SMOKE PASSED 125/125`<!-- /generated:passed:library/smoke -->;
- the test of the in-memory storage machinery, the `test` task of the `@bookhub/persistence-memory` package: <!-- generated:passed:persistence-memory/check-machinery -->`MACHINERY PASSED 16/16`<!-- /generated:passed:persistence-memory/check-machinery -->.
