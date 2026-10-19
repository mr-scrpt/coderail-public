import type { AppResult } from "./app-result";

export interface Transaction {
  run<T>(work: () => AppResult<T>): AppResult<T>;
}

export const TRANSACTION = Symbol("Transaction");
