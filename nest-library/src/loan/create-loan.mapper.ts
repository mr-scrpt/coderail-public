import type { CreateLoanCommand } from "./create-loan.service";

export interface CreateLoanRequest {
  bookId: string;
  memberId: string;
}

export function toCreateLoanCommand(req: CreateLoanRequest): CreateLoanCommand {
  return { bookId: req.bookId, memberId: req.memberId };
}
