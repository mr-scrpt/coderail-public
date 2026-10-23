# bookhub

Monorepo of the golden mini-project of the architecture: the library application — books and loans on NestJS 11 and TypeScript strict — and packages with shared machinery that the application takes through the `@project/<name>` entry point. The parts are assembled as pnpm workspaces (`bookhub/pnpm-workspace.yaml`), and Nx on top of them builds the graph of parts, runs their tasks and enforces the boundaries between them (D088). How the application itself is built is described in its README — [`bookhub/apps/library/README.md`](apps/library/README.md); the contract it is written against is [`docs/architecture.md`](../docs/architecture.md) and [`docs/wire-contract.md`](../docs/wire-contract.md).

## Layout

`apps/` — applications. `packages/identity/` — the project passport `@project/identity` (the project name and the base of the error URLs), which only applications use. `packages/` — shared code by responsibility: the core `core`, transport `transport/<technology>`, storage `persistence/<technology>`; within a responsibility, by technology. The package name is `@project/<responsibility>-<technology>`; the core has no technology — `@project/core`. A package has no subject matter: **a new area is a module inside `library`** (`bookhub/apps/library/src/modules/<module>/`, next to `book` and `loan`), not a new package and not a new application; an area becomes a separate application only if it needs its own database and talks to the others only through events. The layout and boundary rules are in `docs/architecture.md` §1, subsection "Layout of the `bookhub/` monorepo".

Each part is a directory with its own `package.json`: the name, the `description`, the Nx tags in the `nx` field and the tasks in `scripts`. The root `bookhub/package.json` has no tasks (D084): a command lives in one place — in the part it belongs to — and Nx or `pnpm --filter` runs it from the root.

## Parts

The parts are directories with their own `package.json` under `bookhub/apps/` and `bookhub/packages/`: the tags are in its `nx` field, and which parts a part may depend on is set by `depConstraints` of the `@nx/enforce-module-boundaries` rule in `bookhub/eslint.config.mjs`.

## Commands

Commands are run from the root of the `bookhub/` monorepo:

```
pnpm install --frozen-lockfile
npx nx run-many -t build lint test
npx nx show projects
npx nx graph
npx nx run @project/library:test
npx nx run @project/library:test:memory
```

`pnpm install --frozen-lockfile` installs the dependencies of all parts strictly per `bookhub/pnpm-lock.yaml`. `npx nx run-many -t build lint test` runs three tasks for every part that has them:

- `build` — a strict `tsc -b` of the part into its `dist/`; the packages the part depends on are built first (`dependsOn` in `bookhub/nx.json`), and the result is cached;
- `lint` — ESLint of the part with the `@nx/enforce-module-boundaries` rule: importing a part that is not in the "Can depend on" column is an error; the result is cached. The rule sees the graph of parts only when run from `bookhub/`;
- `test` — checks of the part after its build, without a cache. The `test` task is `nx:noop`, assembled from the level tasks through `dependsOn`, and each level task can be run separately: `test:unit` — unit tests in `test/unit/`, `test:architecture` — ESLint rules on violation samples in `test/architecture/`, `test:memory` — contract checks of the ports in `test/contract/` and end-to-end checks of the application in `test/e2e/` on the in-memory storage. `@project/library` has all the levels (`bookhub/apps/library/test/unit/`, `bookhub/apps/library/test/contract/`, `bookhub/apps/library/test/e2e/book.test.ts`, `bookhub/apps/library/test/e2e/loan.test.ts`, `bookhub/apps/library/test/architecture/`) and also `test:legacy` — the check of paths in documents; `@project/core` and `@project/persistence-memory` have only `test:unit` (`bookhub/packages/core/test/unit/`, `bookhub/packages/persistence/memory/test/unit/`); `@project/transport-http` has no `test` task of its own, its code is verified by the end-to-end checks of the application. The levels, folders, tools and tasks are in [`docs/architecture.md`](../docs/architecture.md) §1, "Layout of the checks".

`npx nx show projects` lists the parts, `npx nx graph` shows the graph of parts and tasks in the browser. `npx nx run @project/library:test` runs only the `test` task of the application together with the build of what it depends on; `npx nx run @project/library:test:memory` runs only its contract and end-to-end checks on the in-memory storage. The README does not state how many cases a part has or which: these are test names, and `npx vitest list` lists them from the part directory.

Nx works only locally: in `bookhub/nx.json` Nx Cloud (`neverConnectToCloud`), the background process (`useDaemonProcess`) and analytics (`analytics`) are turned off, and the task cache is local only.
