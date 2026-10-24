import type { AppResult } from "./app-result";

// read means the use case does not change data, write means it does. A read inside an open write joins it,
// A write inside a read is a programmer error.
export interface Transaction {
  read<T>(work: () => AppResult<T>): AppResult<T>;
  write<T>(work: () => AppResult<T>): AppResult<T>;
}

export const TRANSACTION = Symbol("Transaction");
