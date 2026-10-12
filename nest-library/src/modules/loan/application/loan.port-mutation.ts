import type { Loan } from "../domain/loan.entity";

export interface LoanPortMutation {
  add(loan: Loan): Promise<Loan>;
  findActiveByBookId(bookId: string): Promise<Loan | undefined>;
}

export const LOAN_PORT_MUTATION = Symbol("LoanPortMutation");
