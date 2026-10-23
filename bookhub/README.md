# bookhub

Monorepo of the golden mini-project of the architecture: the library app — books and loans on NestJS 11 and TypeScript strict — and packages with shared machinery, which the app takes through the entry point `@project/<name>`. Parts are assembled by pnpm workspaces ([pnpm-workspace.yaml](pnpm-workspace.yaml)), and Nx on top of them builds the graph of parts, runs their tasks and enforces the boundaries between them (D088). How the app itself is organized is described by its README — [`bookhub/apps/library/README.md`](apps/library/README.md); the contract it is written against is [`docs/architecture.md`](../docs/architecture.md) and [`docs/wire-contract.md`](../docs/wire-contract.md).

## Layout

`apps/` — apps. `packages/identity/` — the project passport `@project/identity` (the project name and the base of the error URL), only apps depend on it. `packages/` — shared code by responsibility: the core `core`, transport `transport/<technology>`, storage `persistence/<technology>`; within a responsibility — by technology. The package name is `@project/<responsibility>-<technology>`, the core has no technology — `@project/core`. There is no subject in a package: **a new scope is a module inside `library`** (`bookhub/apps/library/src/modules/<module>/`, next to `book` and `loan`), not a new package and not a new app; a scope becomes a separate app only if it needs its own database and talks to the rest only through events. Rules of layout and boundaries — [architecture.md](../docs/architecture.md) §1, subsection "Layout of the monorepo [bookhub/](./)".

Each part is a directory with its own `package.json`: the name, a `description`, Nx tags in the `nx` field and tasks in `scripts`. The root [package.json](package.json) has no tasks (D084): a command lives in one place — in the part that owns it — and from the root it is run by Nx or `pnpm --filter`.

## Parts

The parts are directories with their own `package.json` under [bookhub/apps/](apps/) and [bookhub/packages/](packages/): the tags are in its `nx` field, and which parts a part may depend on is defined by `depConstraints` of the `@nx/enforce-module-boundaries` rule in [eslint.config.mjs](eslint.config.mjs).

## Commands

Commands are run from the root of the monorepo [bookhub/](./):

```
pnpm install --frozen-lockfile
npx nx run-many -t build lint test
npx nx show projects
npx nx graph
npx nx run @project/library:test
npx nx run @project/library:test:memory
```

`pnpm install --frozen-lockfile` installs the dependencies of all parts strictly according to [pnpm-lock.yaml](pnpm-lock.yaml). `npx nx run-many -t build lint test` runs three tasks for each part that has them:

- `build` — a strict `tsc -b` of the part into its `dist/`; the packages the part depends on are built first (`dependsOn` in [nx.json](nx.json)), and the result is cached;
- `lint` — ESLint of a part with the `@nx/enforce-module-boundaries` rule: an import of a part that is not in the "May depend on" column is an error; the result is cached. The rule sees the graph of parts only when run from [bookhub/](./);
- `test` — checks of a part after it is built, without cache. The `test` task is `nx:noop`, assembled from the layer tasks via `dependsOn`, and each layer task runs separately: `test:unit` — unit tests in `test/unit/`, `test:architecture` — ESLint rules and links in docs on violation samples in `test/architecture/`, `test:memory` — contract checks of ports in `test/contract/` and end-to-end checks of the app in `test/e2e/` on the in-memory storage. `@project/library` has all the layers ([bookhub/apps/library/test/unit/](apps/library/test/unit/), [bookhub/apps/library/test/contract/](apps/library/test/contract/), [book.test.ts](apps/library/test/e2e/book.test.ts), [loan.test.ts](apps/library/test/e2e/loan.test.ts), [bookhub/apps/library/test/architecture/](apps/library/test/architecture/)), and its `lint` task depends on `lint:docs` — links in docs; `@project/core` and `@project/persistence-memory` have only `test:unit` ([bookhub/packages/core/test/unit/](packages/core/test/unit/), [bookhub/packages/persistence/memory/test/unit/](packages/persistence/memory/test/unit/)); `@project/transport-http` has no `test` task of its own, its code is checked by the end-to-end checks of the app. Layers, folders, tools and tasks — [`docs/architecture.md`](../docs/architecture.md) §1, "Test layout".

`npx nx show projects` lists the parts, `npx nx graph` shows the graph of parts and tasks in the browser. `npx nx run @project/library:test` runs only the `test` task of the application together with the build of what it depends on; `npx nx run @project/library:test:memory` runs only its contract and end-to-end checks on the in-memory storage. The README does not state how many cases a part has or which: these are test names, and `npx vitest list` lists them from the part directory.

Nx works only locally: in [nx.json](nx.json) Nx Cloud (`neverConnectToCloud`), the background process (`useDaemonProcess`) and analytics (`analytics`) are turned off, and the task cache is local only.
