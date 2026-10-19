import type { Loan } from "../../domain/loan.entity";

export interface LoanOutcome {
  id: string;
  bookId: string;
  memberId: string;
  status: Loan["status"];
  issuedAt: string;
  dueAt: string;
}
