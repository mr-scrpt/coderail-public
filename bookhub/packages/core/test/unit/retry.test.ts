import { expect, it } from "vitest";
import { RetriesExhaustedError, retry } from "../../src/index";
import type { RetryClock, RetryPolicy } from "../../src/index";

const RETRYABLE = "retryable";

class AttemptFailed extends Error {
  constructor(
    readonly kind: string,
    readonly attempt: number,
  ) {
    super(`attempt ${attempt} failed`);
  }
}

function policyOf(attempts: number, jitter = 0): RetryPolicy {
  return {
    attempts,
    baseDelayMs: 100,
    maxDelayMs: 1_000,
    jitter,
    isRetryable: (error) => error instanceof AttemptFailed && error.kind === RETRYABLE,
  };
}

// Pauses are not waited for but recorded; random returns the given numbers in a cycle.
class StubClock implements RetryClock {
  readonly pauses: number[] = [];
  private draws = 0;

  constructor(private readonly randoms: readonly number[] = [0.5]) {}

  async sleep(ms: number): Promise<void> {
    this.pauses.push(ms);
  }

  random(): number {
    const drawn = this.randoms[this.draws % this.randoms.length];
    this.draws += 1;
    return drawn;
  }
}

// Fails the first failures times with a kind error, then returns the attempt number.
function failing(failures: number, kind = RETRYABLE): { calls: () => number; work: () => Promise<number> } {
  let calls = 0;
  return {
    calls: () => calls,
    work: async () => {
      calls += 1;
      if (calls <= failures) {
        throw new AttemptFailed(kind, calls);
      }
      return calls;
    },
  };
}

it("retry first success runs once without a pause", async () => {
  const clock = new StubClock();
  const once = failing(0);

  expect(await retry(once.work, policyOf(3), clock)).toBe(1);
  expect(once.calls()).toBe(1);
  expect(clock.pauses).toEqual([]);
});

it("retry two failures then success", async () => {
  const clock = new StubClock();
  const twice = failing(2);

  expect(await retry(twice.work, policyOf(3), clock)).toBe(3);
  expect(twice.calls()).toBe(3);
  expect(clock.pauses).toEqual([100, 200]);
});

it("retry pauses double up to the ceiling", async () => {
  const clock = new StubClock();
  const growing = failing(6);

  expect(await retry(growing.work, policyOf(7), clock)).toBe(7);
  expect(clock.pauses).toEqual([100, 200, 400, 800, 1_000, 1_000]);
});

it("retry pauses stay within the jitter bounds", async () => {
  const clock = new StubClock([0, 0.999_999, 0.5]);
  const spread = failing(3);

  await retry(spread.work, policyOf(4, 0.2), clock);

  expect(clock.pauses[0]).toBe(80);
  expect(clock.pauses[1]).toBeCloseTo(240, 3);
  expect(clock.pauses[1]).toBeLessThan(240);
  expect(clock.pauses[2]).toBe(400);
});

it("retry non retryable error is thrown after one attempt", async () => {
  const clock = new StubClock();
  const fatal = failing(1, "fatal");
  const thrown = retry(fatal.work, policyOf(3), clock);

  await expect(thrown).rejects.toMatchObject({ kind: "fatal", attempt: 1 });
  await expect(thrown).rejects.not.toBeInstanceOf(RetriesExhaustedError);
  expect(fatal.calls()).toBe(1);
  expect(clock.pauses).toEqual([]);
});

it("retry exhausted runs exactly attempts times and keeps the last cause", async () => {
  const clock = new StubClock();
  const endless = failing(Number.POSITIVE_INFINITY);
  const exhausted = retry(endless.work, policyOf(4), clock);

  await expect(exhausted).rejects.toBeInstanceOf(RetriesExhaustedError);
  await expect(exhausted).rejects.toMatchObject({ attempts: 4, cause: { attempt: 4 } });
  expect(endless.calls()).toBe(4);
  expect(clock.pauses).toEqual([100, 200, 400]);
});

it("retry refuses attempts below one", async () => {
  const never = failing(0);

  await expect(retry(never.work, policyOf(0), new StubClock())).rejects.toBeInstanceOf(RangeError);
  await expect(retry(never.work, policyOf(1.5), new StubClock())).rejects.toBeInstanceOf(RangeError);
  expect(never.calls()).toBe(0);
});
