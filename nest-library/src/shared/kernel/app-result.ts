import type { AppError } from "./app-error";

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

export function err(error: AppError): Err {
  return { ok: false, error };
}
