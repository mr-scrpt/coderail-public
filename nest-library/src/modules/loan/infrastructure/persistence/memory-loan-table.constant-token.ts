import type { MemoryLoanRecord } from "./memory-loan.record";

export const MEMORY_LOAN_TABLE = Symbol("MemoryLoanTable");

export type MemoryLoanTable = Map<string, MemoryLoanRecord>;
