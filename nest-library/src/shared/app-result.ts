export interface AppError {
  kind: "not-found" | "conflict" | "bad-request";
  message: string;
}

export interface Ok<T> {
  ok: true;
  value: T;
}

export interface Err {
  ok: false;
  error: AppError;
}

export type Result<T> = Ok<T> | Err;

export type AppResult<T> = Promise<Result<T>>;

export function ok<T>(value: T): Ok<T> {
  return { ok: true, value };
}

export function err(kind: AppError["kind"], message: string): Err {
  return { ok: false, error: { kind, message } };
}

export class AppErrorException extends Error {
  readonly error: AppError;

  constructor(error: AppError) {
    super(error.message);
    this.error = error;
  }
}

export function unwrap<T>(result: Result<T>): T {
  return result.ok ? result.value : raise(result.error);
}

function raise(error: AppError): never {
  throw new AppErrorException(error);
}
