export interface RetryPolicy {
  readonly attempts: number;
  readonly baseDelayMs: number;
  readonly maxDelayMs: number;
  readonly jitter: number;
  isRetryable(error: unknown): boolean;
}

export interface RetryClock {
  sleep(ms: number): Promise<void>;
  random(): number;
}

export class RetriesExhaustedError extends Error {
  constructor(
    readonly attempts: number,
    cause: unknown,
  ) {
    super(`gave up after ${attempts} attempts`, { cause });
    this.name = "RetriesExhaustedError";
  }
}

const SYSTEM_CLOCK: RetryClock = {
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random: () => Math.random(),
};

export async function retry<T>(work: () => Promise<T>, policy: RetryPolicy, clock: RetryClock = SYSTEM_CLOCK): Promise<T> {
  if (!Number.isInteger(policy.attempts) || policy.attempts < 1) {
    throw new RangeError(`retry attempts must be a whole number from 1, got ${policy.attempts}`);
  }
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await work();
    } catch (error) {
      if (!policy.isRetryable(error)) {
        throw error;
      }
      if (attempt === policy.attempts) {
        throw new RetriesExhaustedError(attempt, error);
      }
      await clock.sleep(pauseAfter(attempt, policy, clock));
    }
  }
}

function pauseAfter(failed: number, policy: RetryPolicy, clock: RetryClock): number {
  const backoff = Math.min(policy.maxDelayMs, policy.baseDelayMs * 2 ** (failed - 1));
  const spread = 1 - policy.jitter + 2 * policy.jitter * clock.random();
  return backoff * spread;
}
