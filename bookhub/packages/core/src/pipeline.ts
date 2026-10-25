import { ok } from "./app-result";
import type { AppResult, Result } from "./app-result";
import { operationFingerprint } from "./operation-keys";
import type { OperationClaim, OperationKeys } from "./operation-keys";
import type { Transaction } from "./transaction";

type Step<A, B> = (ctx: A) => AppResult<B>;

function chain<A, B, C>(first: Step<A, B>, second: Step<B, C>): Step<A, C> {
  return async (input) => {
    const result = await first(input);
    return result.ok ? second(result.value) : result;
  };
}

function check<Cur>(fn: (ctx: Cur) => AppResult<void>): Step<Cur, Cur> {
  return async (ctx) => {
    const checked = await fn(ctx);
    return checked.ok ? ok(ctx) : checked;
  };
}

function acceptStep<In>(build: (p: AcceptStart<In>) => AcceptDone<In>): Step<In, In> {
  return build(new AcceptStart<In>()).fn;
}

// The block is built once but runs on every call of work: the transaction, by retrying the block,,
// goes through all of its steps again.
function transactAfter<In, Cur, Next>(
  fn: Step<In, Cur>,
  block: Step<Cur, Next>,
  open: (work: () => AppResult<Next>) => AppResult<Next>,
): Step<In, Next> {
  return chain(fn, (ctx) => open(() => block(ctx)));
}

function mapAfter<In, Cur, Out>(fn: Step<In, Cur>, map: (ctx: Cur) => Out): PipelineEnd<In, Out> {
  return new PipelineEnd<In, Out>(chain(fn, async (ctx) => ok(map(ctx))));
}

interface CommandClaim<Cur> {
  readonly operationKeys: OperationKeys;
  readonly operation: string;
  readonly keyOf: (ctx: Cur) => string;
}

interface CommandParts<In, Cur, Next> {
  readonly accept: Step<In, Cur>;
  readonly transaction: Transaction;
  readonly claim: CommandClaim<Cur>;
  readonly block: Step<Cur, Next>;
  readonly effects: ReadonlyArray<(ctx: Next) => Promise<void>>;
}

type Executed<Next, Out> =
  | { readonly replayed: true; readonly outcome: Out }
  | { readonly replayed: false; readonly ctx: Next; readonly outcome: Out };

// the command map runs inside write: the use case result is stored next to the operation key and written in the same transaction,
// as the block, so a retry with the same key returns it without running the block, map or after (D113, decision 3).
// The fingerprint is taken from ctx at the block input, that is the command after normalize. When work is retried, the transaction goes
// through both claim and the block steps again; after runs after commit and only for a new execution.
function commandEnd<In, Cur, Next, Out>(parts: CommandParts<In, Cur, Next>, map: (ctx: Next) => Out): PipelineEnd<In, Out> {
  const { transaction, claim, block, effects } = parts;
  const execute = (ctx: Cur): AppResult<Executed<Next, Out>> => {
    const operationClaim: OperationClaim = {
      operation: claim.operation,
      key: claim.keyOf(ctx),
      fingerprint: operationFingerprint(ctx),
    };
    return transaction.write(async (): AppResult<Executed<Next, Out>> => {
      const claimed = await claim.operationKeys.claim(operationClaim);
      if (!claimed.ok) {
        return claimed;
      }
      if (claimed.value.kind === "replayed") {
        return ok({ replayed: true, outcome: claimed.value.outcome as Out });
      }
      const done = await block(ctx);
      if (!done.ok) {
        return done;
      }
      const outcome = map(done.value);
      const completed = await claim.operationKeys.complete(operationClaim, outcome);
      return completed.ok ? ok({ replayed: false, ctx: done.value, outcome }) : completed;
    });
  };
  return new PipelineEnd<In, Out>(
    chain(parts.accept, async (ctx) => {
      const executed = await execute(ctx);
      if (!executed.ok) {
        return executed;
      }
      if (!executed.value.replayed) {
        for (const effect of effects) {
          await effect(executed.value.ctx);
        }
      }
      return ok(executed.value.outcome);
    }),
  );
}

export class Pipeline {
  static query<In>(): QueryStart<In> {
    return new QueryStart<In>();
  }

  static command<In>(): CommandStart<In> {
    return new CommandStart<In>();
  }
}

class QueryStart<In> {
  accept(build: (p: AcceptStart<In>) => AcceptDone<In>): QueryAccepted<In, In> {
    return new QueryAccepted<In, In>(acceptStep(build));
  }
}

class QueryAccepted<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  transact<Next>(
    transaction: Transaction,
    build: (p: QueryBlockStart<Cur>) => QueryBlockSteps<Cur, Next>,
  ): QueryTransacted<In, Next> {
    const block = build(new QueryBlockStart<Cur>()).fn;
    return new QueryTransacted<In, Next>(transactAfter(this.fn, block, (work) => transaction.read(work)));
  }
}

class QueryTransacted<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> {
    return mapAfter(this.fn, fn);
  }
}

class CommandStart<In> {
  accept(build: (p: AcceptStart<In>) => AcceptDone<In>): CommandAccepted<In, In> {
    return new CommandAccepted<In, In>(acceptStep(build));
  }
}

class CommandAccepted<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  transact<Next>(
    transaction: Transaction,
    build: (p: CommandBlockStart<Cur>) => CommandBlockWritten<Cur, Next>,
  ): CommandTransacted<In, Cur, Next> {
    const block = build(new CommandBlockStart<Cur>());
    return new CommandTransacted<In, Cur, Next>({ accept: this.fn, transaction, claim: block.claim, block: block.fn, effects: [] });
  }
}

class CommandTransacted<In, Cur, Next> {
  constructor(private readonly parts: CommandParts<In, Cur, Next>) {}

  after(build: (p: AfterStart<Next>) => AfterSteps<Next>): CommandAfter<In, Cur, Next> {
    return new CommandAfter<In, Cur, Next>({ ...this.parts, effects: build(new AfterStart<Next>()).effects });
  }

  map<Out>(fn: (ctx: Next) => Out): PipelineEnd<In, Out> {
    return commandEnd(this.parts, fn);
  }
}

class CommandAfter<In, Cur, Next> {
  constructor(private readonly parts: CommandParts<In, Cur, Next>) {}

  map<Out>(fn: (ctx: Next) => Out): PipelineEnd<In, Out> {
    return commandEnd(this.parts, fn);
  }
}

class PipelineEnd<In, Out> {
  constructor(private readonly fn: Step<In, Out>) {}

  run(input: In): AppResult<Out> {
    return this.fn(input);
  }
}

class AcceptStart<In> {
  normalize(fn: (ctx: In) => In): AcceptNormalized<In> {
    return new AcceptNormalized<In>(fn);
  }
}

class AcceptNormalized<In> {
  constructor(private readonly normalizeFn: (ctx: In) => In) {}

  validate(fn: (ctx: In) => Result<void>): AcceptDone<In> {
    const normalizeFn = this.normalizeFn;
    return new AcceptDone<In>(async (input) => {
      const normalized = normalizeFn(input);
      const checked = fn(normalized);
      return checked.ok ? ok(normalized) : checked;
    });
  }
}

class AcceptDone<In> {
  constructor(readonly fn: Step<In, In>) {}
}

// The stage field of the block states is private: this way TypeScript compares them by class, not by shape,
// and does not accept a command block without write where a block after write is required.
class QueryBlockStart<Cur> {
  load<Next>(fn: Step<Cur, Next>): QueryBlockSteps<Cur, Next> {
    return new QueryBlockSteps<Cur, Next>(fn);
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): QueryBlockSteps<Cur, Cur> {
    return new QueryBlockSteps<Cur, Cur>(check(fn));
  }
}

class QueryBlockSteps<In, Cur> {
  private readonly stage = "read";

  constructor(readonly fn: Step<In, Cur>) {}

  load<Next>(fn: Step<Cur, Next>): QueryBlockSteps<In, Next> {
    return new QueryBlockSteps<In, Next>(chain(this.fn, fn));
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): QueryBlockSteps<In, Cur> {
    return new QueryBlockSteps<In, Cur>(chain(this.fn, check(fn)));
  }
}

// The start of a command block has only claim: the operation key is taken first, in the same transaction as the block.
class CommandBlockStart<Cur> {
  claim(operationKeys: OperationKeys, operation: string, keyOf: (ctx: Cur) => string): CommandBlockClaimed<Cur> {
    return new CommandBlockClaimed<Cur>({ operationKeys, operation, keyOf });
  }
}

class CommandBlockClaimed<Cur> {
  private readonly stage = "claimed";

  constructor(private readonly claim: CommandClaim<Cur>) {}

  load<Next>(fn: Step<Cur, Next>): CommandBlockChecked<Cur, Next> {
    return new CommandBlockChecked<Cur, Next>(this.claim, fn);
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): CommandBlockChecked<Cur, Cur> {
    return new CommandBlockChecked<Cur, Cur>(this.claim, check(fn));
  }

  write<Next>(fn: Step<Cur, Next>): CommandBlockWritten<Cur, Next> {
    return new CommandBlockWritten<Cur, Next>(this.claim, fn);
  }
}

class CommandBlockChecked<In, Cur> {
  private readonly stage = "checked";

  constructor(
    private readonly claim: CommandClaim<In>,
    readonly fn: Step<In, Cur>,
  ) {}

  load<Next>(fn: Step<Cur, Next>): CommandBlockChecked<In, Next> {
    return new CommandBlockChecked<In, Next>(this.claim, chain(this.fn, fn));
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): CommandBlockChecked<In, Cur> {
    return new CommandBlockChecked<In, Cur>(this.claim, chain(this.fn, check(fn)));
  }

  write<Next>(fn: Step<Cur, Next>): CommandBlockWritten<In, Next> {
    return new CommandBlockWritten<In, Next>(this.claim, chain(this.fn, fn));
  }
}

class CommandBlockWritten<In, Cur> {
  private readonly stage = "written";

  constructor(
    readonly claim: CommandClaim<In>,
    readonly fn: Step<In, Cur>,
  ) {}

  write<Next>(fn: Step<Cur, Next>): CommandBlockWritten<In, Next> {
    return new CommandBlockWritten<In, Next>(this.claim, chain(this.fn, fn));
  }
}

class AfterStart<Cur> {
  effect(fn: (ctx: Cur) => Promise<void>): AfterSteps<Cur> {
    return new AfterSteps<Cur>([fn]);
  }
}

class AfterSteps<Cur> {
  constructor(readonly effects: ReadonlyArray<(ctx: Cur) => Promise<void>>) {}

  effect(fn: (ctx: Cur) => Promise<void>): AfterSteps<Cur> {
    return new AfterSteps<Cur>([...this.effects, fn]);
  }
}
