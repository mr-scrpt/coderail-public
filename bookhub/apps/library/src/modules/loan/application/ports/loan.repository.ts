import type { Result } from "@project/core";
import type { Loan } from "../../domain/loan.entity";

export interface LoanRepository {
  add(loan: Loan): Promise<Result<Loan>>;
  markReturned(id: string): Promise<Result<Loan>>;
  renew(id: string, currentDueAt: string, dueAt: string): Promise<Result<Loan>>;
}

export const LOAN_REPOSITORY = Symbol("LoanRepository");
