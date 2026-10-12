import type { AppResult, Result } from "./app-result";

export class Pipeline {
  static start<In>(): PipelineStart<In> {
    return new PipelineStart<In>();
  }
}

export class PipelineStart<In> {
  validate(fn: (ctx: In) => Result<void>): PipelineSteps<In, In> {
    return new PipelineSteps<In, In>(async (input) => {
      const checked = fn(input);
      return checked.ok ? { ok: true, value: input } : checked;
    });
  }
}

export class PipelineSteps<In, Cur> {
  constructor(private readonly fn: (input: In) => AppResult<Cur>) {}

  step<Next>(fn: (ctx: Cur) => AppResult<Next>): PipelineSteps<In, Next> {
    const previous = this.fn;
    return new PipelineSteps<In, Next>(async (input) => {
      const result = await previous(input);
      return result.ok ? fn(result.value) : result;
    });
  }

  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> {
    const previous = this.fn;
    return new PipelineEnd<In, Out>(async (input) => {
      const result = await previous(input);
      return result.ok ? { ok: true, value: fn(result.value) } : result;
    });
  }
}

export class PipelineEnd<In, Out> {
  constructor(private readonly fn: (input: In) => AppResult<Out>) {}

  run(input: In): AppResult<Out> {
    return this.fn(input);
  }
}
