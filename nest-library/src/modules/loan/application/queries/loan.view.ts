import type { Loan } from "../../domain/loan.entity";

export interface LoanView {
  id: string;
  bookId: string;
  memberId: string;
  status: Loan["status"];
  issuedAt: string;
  dueAt: string;
}
