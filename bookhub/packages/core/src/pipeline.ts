import { ok } from "./app-result";
import type { AppResult, Result } from "./app-result";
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
  ): CommandTransacted<In, Next> {
    const block = build(new CommandBlockStart<Cur>()).fn;
    return new CommandTransacted<In, Next>(transactAfter(this.fn, block, (work) => transaction.write(work)));
  }
}

class CommandTransacted<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  after(build: (p: AfterStart<Cur>) => AfterSteps<Cur>): CommandAfter<In, Cur> {
    const effects = build(new AfterStart<Cur>()).effects;
    return new CommandAfter<In, Cur>(
      chain(this.fn, async (ctx) => {
        for (const effect of effects) {
          await effect(ctx);
        }
        return ok(ctx);
      }),
    );
  }

  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> {
    return mapAfter(this.fn, fn);
  }
}

class CommandAfter<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> {
    return mapAfter(this.fn, fn);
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

class CommandBlockStart<Cur> {
  load<Next>(fn: Step<Cur, Next>): CommandBlockChecked<Cur, Next> {
    return new CommandBlockChecked<Cur, Next>(fn);
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): CommandBlockChecked<Cur, Cur> {
    return new CommandBlockChecked<Cur, Cur>(check(fn));
  }

  write<Next>(fn: Step<Cur, Next>): CommandBlockWritten<Cur, Next> {
    return new CommandBlockWritten<Cur, Next>(fn);
  }
}

class CommandBlockChecked<In, Cur> {
  private readonly stage = "checked";

  constructor(readonly fn: Step<In, Cur>) {}

  load<Next>(fn: Step<Cur, Next>): CommandBlockChecked<In, Next> {
    return new CommandBlockChecked<In, Next>(chain(this.fn, fn));
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): CommandBlockChecked<In, Cur> {
    return new CommandBlockChecked<In, Cur>(chain(this.fn, check(fn)));
  }

  write<Next>(fn: Step<Cur, Next>): CommandBlockWritten<In, Next> {
    return new CommandBlockWritten<In, Next>(chain(this.fn, fn));
  }
}

class CommandBlockWritten<In, Cur> {
  private readonly stage = "written";

  constructor(readonly fn: Step<In, Cur>) {}

  write<Next>(fn: Step<Cur, Next>): CommandBlockWritten<In, Next> {
    return new CommandBlockWritten<In, Next>(chain(this.fn, fn));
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
