import { Injectable } from "@nestjs/common";
import type { Loan } from "../domain/loan.entity";
import type { InsertLoanResult } from "./insert-loan.repo-result";
import type { FindActiveLoanByBookIdResult } from "./find-active-loan-by-book-id.repo-result";

@Injectable()
export class LoanRepository {
  private readonly items = new Map<string, Loan>();

  async insert(loan: Loan): Promise<InsertLoanResult> {
    this.items.set(loan.id, loan);
    return loan;
  }

  async findActiveByBookId(bookId: string): Promise<FindActiveLoanByBookIdResult> {
    return Array.from(this.items.values()).find((loan) => loan.bookId === bookId);
  }
}
