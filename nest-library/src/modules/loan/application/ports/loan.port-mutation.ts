import type { Loan } from "../../domain/loan.entity";

export interface LoanPortMutation {
  add(loan: Loan): Promise<Loan>;
}

export const LOAN_PORT_MUTATION = Symbol("LoanPortMutation");
