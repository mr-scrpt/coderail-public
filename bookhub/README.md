# bookhub

Monorepo of the golden mini-project of the architecture: the library application — books and loans on NestJS 11 and TypeScript strict — and packages with shared machinery that the application takes through the `@packages/<name>` entry point. The parts are assembled as pnpm workspaces ([pnpm-workspace.yaml](pnpm-workspace.yaml)), and Nx on top of them builds the graph of parts, runs their tasks and enforces the boundaries between them. How the application itself is built and how to run it on each storage is described in its README — [`bookhub/apps/library/README.md`](apps/library/README.md); the contract it is written against is [`docs/architecture.md`](../docs/architecture.md), [`docs/wire-contract.md`](../docs/wire-contract.md) and [`docs/idempotency.md`](../docs/idempotency.md).

## Layout

`apps/` — applications. `packages/identity/` — the project passport `@packages/identity` (the project name and the base of error addresses), used only by applications. `packages/` — shared code by responsibility: the core `core`, transport `transport/<technology>`, storage `persistence/<technology>` — memory, PGlite and Postgres; within a responsibility — by technology. The package name is `@packages/<responsibility>-<technology>`, the core has no technology — `@packages/core`. There is no subject-matter package: **a new area is a module inside `library`** (`bookhub/apps/library/src/modules/<module>/`, next to `book` and `loan`), not a new package and not a new application; an area becomes a separate application only if it needs its own database and talks to the rest only through events. Rules for layout and boundaries — [architecture.md](../docs/architecture.md) §1, subsection "Layout of the monorepo [bookhub/](./)".

Infrastructure lives in the workspace root because it is shared by the parts rather than belonging to one of them: [compose.yaml](compose.yaml) — the Postgres database, a one-off migrations service and the application in a container, by profile; [Dockerfile](Dockerfile) — a single application image; [bookhub/docker/](docker/) — what Compose mounts into the database container: creation of the roles and the database [01-roles.sh](docker/postgres/init/01-roles.sh) and privileges inside the database [database-grants.sql](docker/postgres/database-grants.sql). Role passwords and database addresses for processes on the machine are in the workspace `.env`, modeled on [.env.example](.env.example); the `.env` itself is not committed to git. Compose reads it on its own, Nx loads it into every task. Database roles, Compose profiles and one-off migrations — [architecture.md](../docs/architecture.md) §7, "Storage and Compose".

Each part is a directory with its own `package.json`: the name, a `description`, Nx tags in the `nx` field and tasks in `scripts`. A command lives in one place — in the part that owns it — and from the root it is run by Nx or `pnpm --filter`: a root wrapper around a part task would duplicate it and drift from it. The root [package.json](package.json) (the Nx project `bookhub`) has no part tasks, only the targets `up` and `down` in its `nx` field: they belong not to a part but to the workspace as a whole — they bring up Compose and run the tasks of all parts.

## Parts

The parts are directories with their own `package.json` under [bookhub/apps/](apps/) and [bookhub/packages/](packages/): the application `@apps/library` ([bookhub/apps/library/](apps/library/)), the passport `@packages/identity` ([bookhub/packages/identity/](packages/identity/)), the core `@packages/core` ([bookhub/packages/core/](packages/core/)), the transport `@packages/transport-http` ([bookhub/packages/transport/http/](packages/transport/http/)) and the storages `@packages/persistence-memory` ([bookhub/packages/persistence/memory/](packages/persistence/memory/)), `@packages/persistence-pglite` ([bookhub/packages/persistence/pglite/](packages/persistence/pglite/)) and `@packages/persistence-postgres` ([bookhub/packages/persistence/postgres/](packages/persistence/postgres/)). The tags are in the `nx` field of their `package.json`, and which parts a part may depend on is defined by `depConstraints` of the `@nx/enforce-module-boundaries` rule in [eslint.config.mjs](eslint.config.mjs).

## Commands

Commands are run from the root of the monorepo [bookhub/](./):

```
pnpm install --frozen-lockfile
docker compose --profile native up -d
npx nx run-many -t build lint test
npx nx show projects
npx nx graph
npx nx run @apps/library:test
npx nx run @apps/library:test:memory
npx nx run @apps/library:test:pglite
npx nx run @apps/library:test:postgres
npx nx run @apps/library:test:config
npx nx run @packages/persistence-postgres:test:postgres
npx nx run bookhub:up
npx nx run bookhub:down
```

`pnpm install --frozen-lockfile` installs the dependencies of all parts strictly per [pnpm-lock.yaml](pnpm-lock.yaml). `docker compose --profile native up -d` starts the Postgres database, applies migrations to it with the one-off `migrate` service and exposes its port on `127.0.0.1:5432`: without this the `test:postgres` tasks fail — there is no skipping. The databases of a check run take migrations from the working tree, while the `migrate` service takes them from the application image, so to run the application on this database after a new migration the command is given with `--build` ([application README](apps/library/README.md), "How to build and run"). `npx nx run-many -t build lint test` runs three tasks on every part that has them:

- `build` — a strict `tsc -b` of the part into its `dist/`; the packages the part depends on are built first (`dependsOn` in [nx.json](nx.json)), and the result is cached;
- `lint` — ESLint of a part with the `@nx/enforce-module-boundaries` rule: an import of a part that is not in the "May depend on" column is an error; the result is cached. The rule sees the graph of parts only when run from [bookhub/](./);
- `test` — checks of a part, without cache. The `test` task is `nx:noop`, assembled from the tasks of the layers via `dependsOn` in the `nx.targets` field of the part's `package.json`, and each layer task runs separately: `test:unit` — unit tests in `test/unit/`; `test:architecture` — ESLint rules and links in documents, checked on samples of violations in `test/architecture/`; contract checks of ports in `test/contract/` and end-to-end checks of the application in `test/e2e/` — one task per storage: `test:memory` on memory, `test:pglite` on PGlite with a database in process memory, `test:postgres` on Postgres with the `native` profile, each check in a temporary database of the run; `test:config` — launch of the built process with a wrong configuration, migrations and database role permissions in `test/config/`. For `@apps/library`, `test` includes all six ([bookhub/apps/library/test/](apps/library/test/)), and its `lint` task depends on `lint:docs` — links in documents; for `@packages/core`, `@packages/persistence-memory` and `@packages/persistence-pglite` — only `test:unit` ([bookhub/packages/core/test/unit/](packages/core/test/unit/), [bookhub/packages/persistence/memory/test/unit/](packages/persistence/memory/test/unit/), [bookhub/packages/persistence/pglite/test/unit/](packages/persistence/pglite/test/unit/)); for `@packages/persistence-postgres` — only `test:postgres`, its checks on a live database with the `native` profile ([bookhub/packages/persistence/postgres/test/postgres/](packages/persistence/postgres/test/postgres/)); `@packages/transport-http` has no `test` task of its own, its code is checked by the end-to-end checks of the application. Layers, folders, tools and tasks — [`docs/architecture.md`](../docs/architecture.md) §1, "Layout of checks".

`npx nx show projects` lists the parts and the root project `bookhub`, and `npx nx graph` shows the graph of parts and tasks in the browser. `npx nx run @apps/library:test` — only the `test` task of the application together with the build of what it depends on; `npx nx run @apps/library:test:memory`, `:test:pglite`, `:test:postgres` and `:test:config` — one of its layer tasks at a time. A task with a colon is written with the full project name (`@apps/library:test:pglite` or `npx nx run-many -t test:pglite -p @apps/library`): the short `library:test:pglite` is parsed by Nx as the `pglite` configuration of the `test` target. How many cases a part has and which ones, the README does not say: those are test names, listed by `npx vitest list` from the part's directory.

`npx nx run bookhub:up` brings everything up with one command, using the same steps as CI, in order: the database with the `native` profile (`docker compose --profile native up -d --wait`), the `nx run-many -t build lint test` run, the application in a container with the `isolate` profile (`docker compose --profile isolate up -d --build --wait`) and a request to it on `127.0.0.1:3000`; a failed step stops the target. `npx nx run bookhub:down` shuts down the containers of all profiles (`docker compose down`); the volume with the database data remains.

Nx works only locally: in [nx.json](nx.json) Nx Cloud (`neverConnectToCloud`), the background process (`useDaemonProcess`) and analytics (`analytics`) are turned off, and the task cache is local only.
