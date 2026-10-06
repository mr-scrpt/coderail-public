import type { AppResult, Result } from "./app-result";

export class Pipeline<In, Cur> {
  private constructor(private readonly fn: (input: In) => AppResult<Cur>) {}

  static start<In>(): Pipeline<In, In> {
    return new Pipeline<In, In>((input) => Promise.resolve({ ok: true, value: input } as Result<In>));
  }

  step<Next>(fn: (ctx: Cur) => AppResult<Next>): Pipeline<In, Next> {
    const previous = this.fn;
    return new Pipeline<In, Next>(async (input) => {
      const result = await previous(input);
      return result.ok ? fn(result.value) : result;
    });
  }

  async run(input: In): AppResult<Cur> {
    return this.fn(input);
  }
}
