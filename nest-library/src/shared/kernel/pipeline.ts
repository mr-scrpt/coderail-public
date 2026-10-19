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

function transactAfter<In, Cur, Next>(
  fn: Step<In, Cur>,
  transaction: Transaction,
  build: (p: TransactStart<Cur>) => TransactSteps<Cur, Next>,
): PipelineTransacted<In, Next> {
  const block = build(new TransactStart<Cur>()).fn;
  return new PipelineTransacted<In, Next>(chain(fn, (ctx) => transaction.run(() => block(ctx))));
}

function mapAfter<In, Cur, Out>(fn: Step<In, Cur>, map: (ctx: Cur) => Out): PipelineEnd<In, Out> {
  return new PipelineEnd<In, Out>(chain(fn, async (ctx) => ok(map(ctx))));
}

export class Pipeline {
  static start<In>(): PipelineStart<In> {
    return new PipelineStart<In>();
  }
}

class PipelineStart<In> {
  accept(build: (p: AcceptStart<In>) => AcceptDone<In>): PipelineAccepted<In, In> {
    return new PipelineAccepted<In, In>(build(new AcceptStart<In>()).fn);
  }
}

class PipelineAccepted<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  inspect<Next>(build: (p: InspectStart<Cur>) => InspectSteps<Cur, Next>): PipelineInspected<In, Next> {
    return new PipelineInspected<In, Next>(chain(this.fn, build(new InspectStart<Cur>()).fn));
  }

  transact<Next>(
    transaction: Transaction,
    build: (p: TransactStart<Cur>) => TransactSteps<Cur, Next>,
  ): PipelineTransacted<In, Next> {
    return transactAfter(this.fn, transaction, build);
  }

  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> {
    return mapAfter(this.fn, fn);
  }
}

class PipelineInspected<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  transact<Next>(
    transaction: Transaction,
    build: (p: TransactStart<Cur>) => TransactSteps<Cur, Next>,
  ): PipelineTransacted<In, Next> {
    return transactAfter(this.fn, transaction, build);
  }

  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> {
    return mapAfter(this.fn, fn);
  }
}

class PipelineTransacted<In, Cur> {
  constructor(private readonly fn: Step<In, Cur>) {}

  after(build: (p: AfterStart<Cur>) => AfterSteps<Cur>): PipelineAfter<In, Cur> {
    const effects = build(new AfterStart<Cur>()).effects;
    return new PipelineAfter<In, Cur>(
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

class PipelineAfter<In, Cur> {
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

class InspectStart<Cur> {
  load<Next>(fn: Step<Cur, Next>): InspectSteps<Cur, Next> {
    return new InspectSteps<Cur, Next>(fn);
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): InspectSteps<Cur, Cur> {
    return new InspectSteps<Cur, Cur>(check(fn));
  }
}

class InspectSteps<In, Cur> {
  constructor(readonly fn: Step<In, Cur>) {}

  load<Next>(fn: Step<Cur, Next>): InspectSteps<In, Next> {
    return new InspectSteps<In, Next>(chain(this.fn, fn));
  }

  ensure(fn: (ctx: Cur) => AppResult<void>): InspectSteps<In, Cur> {
    return new InspectSteps<In, Cur>(chain(this.fn, check(fn)));
  }
}

class TransactStart<Cur> {
  write<Next>(fn: Step<Cur, Next>): TransactSteps<Cur, Next> {
    return new TransactSteps<Cur, Next>(fn);
  }
}

class TransactSteps<In, Cur> {
  constructor(readonly fn: Step<In, Cur>) {}

  write<Next>(fn: Step<Cur, Next>): TransactSteps<In, Next> {
    return new TransactSteps<In, Next>(chain(this.fn, fn));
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
