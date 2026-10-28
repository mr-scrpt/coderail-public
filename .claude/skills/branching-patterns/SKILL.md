---
name: branching-patterns
description: Choosing behavior without switch/case and if/else if chains. Apply when code selects behavior by type, key, or condition — both when writing and when reviewing code. The selection branch is replaced by a table, a registry, or a list; guard conditions, early returns, null checks, and boolean flags stay as they are. First find how the same choice is already made in the project — per the symmetry skill.
---

# Choosing behavior without branching

## Rule

`switch/case` and `if/else if` chains for choosing behavior are forbidden: three branches or more, as well as an `instanceof` chain of any length. Choosing behavior is data: a key in a table, a handler in a list, a step in a pipeline. A new variant is a new row in a table or a new list element, not a new branch in someone else's function.

Allowed, because they are execution order, not a choice of behavior:

- guard condition and early return: `if (!checked.ok) { return checked; }`;
- null or `undefined` check: `if (existing !== undefined) { … }`;
- boolean flag and a ternary operator with two values: `next < sorted.length ? encodeOffsetToken(next) : ""`.

Take the simplest suitable shape of choice: a table rather than a pipeline if a table is enough. The same question in a neighboring module or package is solved with the same shape — [symmetry](../symmetry/SKILL.md).

## Decision tree

```
need to choose behavior?
├─ key is a string or enum, all keys are known at compile time → Record<Key, Handler>
├─ keys are open, come from outside                             → Map and an explicit "no handler" error
├─ condition is complex, one handler is needed                  → canHandle chain: handlers.find((h) => h.matches(x))
├─ handler has state, several methods, DI dependencies          → classes of a common interface and a registry
├─ several handlers are needed in order                         → pipeline
└─ guard, null, early return                                    → plain if, this is not a choice
```

### Key known at compile time — `Record<Key, Handler>`

A module takes its set of storage adapters from its own map by the `PERSISTENCE` value — `BOOK_PERSISTENCE` in [book.module.ts](../../../bookhub/apps/library/src/modules/book/book.module.ts), `LOAN_PERSISTENCE` in [loan.module.ts](../../../bookhub/apps/library/src/modules/loan/loan.module.ts), and the technology module — `PERSISTENCE_MODULES` in [app.module.ts](../../../bookhub/apps/library/src/app.module.ts):

```ts
const BOOK_PERSISTENCE = {
  memory: { repository: MemoryBookRepository, queries: MemoryBookQueries, /* … */ },
  pglite: { repository: PgliteBookRepository, queries: PgliteBookQueries, /* … */ },
  postgres: { repository: PostgresBookRepository, queries: PostgresBookQueries, /* … */ },
} satisfies Record<PersistenceKind, BookPersistence>;
```

`satisfies Record<PersistenceKind, …>` enforces completeness: a new storage in the environment schema without a row in the map will not build. If a map row depends on the environment variant, it is fetched by a generic function with a `K` parameter (`persistenceModuleOf` in [app.module.ts](../../../bookhub/apps/library/src/app.module.ts)), not by a branch on `env.PERSISTENCE`.

### Open keys — `Map` and an explicit error

The key comes from outside and the set is not closed in advance: handlers live in a `Map`, and a missing handler is an explicit error with the key in the text, not a silent skip and not a `default` branch. The project has no such choice yet; when it appears, the shape is this:

```ts
const handler = handlers.get(kind);
if (handler === undefined) {
  throw new Error(`no handler for ${kind}`);
}
return handler(message);
```

### Complex condition, one handler — canHandle chain

Each handler says for itself whether it fits, and `find` picks the first one that does. This is how the bootstrap package chooses the failure text — `defineFailure` and `failureText` in [failure.ts](../../../bookhub/packages/bootstrap/src/failure.ts):

```ts
export function failureText(failures: readonly Failure[], error: unknown): string | undefined {
  return failures.find((failure) => failure.matches(error))?.text(error);
}
```

A failure is declared by the system that owns the error (`PGLITE_HOOKS`, `POSTGRES_HOOKS`, `MIGRATIONS_CHECK_HOOKS`), with one line `defineFailure(PgliteDataDirInUseError, (error) => …)`. Previously this spot held a function with an `if (error instanceof …)` chain in the application, and every new package failure added a branch to it.

### Handler with state and DI — classes of a common interface and a registry

The handler is large: its own state, several methods, dependencies via the constructor. Then these are classes of one interface, the choice is a registry of them (in Nest — providers under one token), and the call goes through the interface. This is how port adapters work: `MemoryBookRepository`, `PgliteBookRepository`, and `PostgresBookRepository` implement `BookRepository`, and the use case calls the port and does not know which adapter is bound.

### Several in order — pipeline

All handlers fire, in a given order. This is how the bootstrap package combines the parts of the systems: `AppHooks` fragments with lists of steps and failures, combined by `composeHooks` in [app.hooks.ts](../../../bookhub/apps/library/src/app.hooks.ts):

```ts
export const SERVER_HOOKS = composeHooks(MIGRATIONS_CHECK_HOOKS, PGLITE_HOOKS, POSTGRES_HOOKS);
```

The launcher walks the steps as a list (`beforeStart`, `afterStart`, `beforeShutdown`, `afterShutdown`, `work`); a new system adds its own fragment to the composition, not a branch to the launcher. The use case has the same shape — the sections and roles of the core `Pipeline` ([pipeline.ts](../../../bookhub/packages/core/src/pipeline.ts)). If only one handler is needed, a pipeline is excessive — use a canHandle chain.

## Anti-patterns

| Forbidden | Replace with |
|---|---|
| `switch (persistence) { case "memory": … case "pglite": … }` | `Record<PersistenceKind, …>` with `satisfies` |
| `if (kind === "a") … else if (kind === "b") … else if …` — three branches or more | `Record`, `Map`, or a canHandle chain |
| an `if (error instanceof A) … if (error instanceof B) …` chain | a list of `defineFailure(type, text)` and `failureText` |
| nested `if` by type, then by subtype | a canHandle chain with a composite `matches` |
| a new `case` branch in someone else's function for a new variant | a new row in a table or a new list element at the owner |

## Checklist

1. Is it a guard, null, early return, or a two-value flag? — a plain `if`, nothing further needed.
2. How is the same choice already made in a neighboring module or package? — repeat the shape ([symmetry](../symmetry/SKILL.md)).
3. Are the keys known at compile time? — `Record` with `satisfies`, the type enforces completeness.
4. Are the keys open? — `Map` and an explicit "no handler" error.
5. Is the condition complex and the handler single? — a canHandle chain, `find`.
6. Does the handler need state and DI? — classes of one interface and a registry.
7. Do several fire in order? — a pipeline as a list.
8. Is a new variant added as a row at the owner, not as a branch in someone else's code? If not, the wrong shape was chosen.
