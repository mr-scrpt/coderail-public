export interface Failure {
  matches(error: unknown): boolean;
  text(error: unknown): string;
}

export function defineFailure<E extends Error>(
  type: abstract new (...args: never[]) => E,
  text: (error: E) => string,
): Failure {
  return {
    matches: (error) => error instanceof type,
    text: (error) => (error instanceof type ? text(error) : String(error)),
  };
}

export function failureText(failures: readonly Failure[], error: unknown): string | undefined {
  return failures.find((failure) => failure.matches(error))?.text(error);
}
