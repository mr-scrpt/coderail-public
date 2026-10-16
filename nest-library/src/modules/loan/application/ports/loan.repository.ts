import type { Loan } from "../../domain/loan.entity";

export interface LoanRepository {
  add(loan: Loan): Promise<Loan>;
}

export const LOAN_REPOSITORY = Symbol("LoanRepository");
