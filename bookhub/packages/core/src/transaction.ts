import type { AppResult } from "./app-result";

export interface Transaction {
  read<T>(work: () => AppResult<T>): AppResult<T>;
  write<T>(work: () => AppResult<T>): AppResult<T>;
}

export const TRANSACTION = Symbol("Transaction");
