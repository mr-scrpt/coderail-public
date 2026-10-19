import type { Result } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import type { LoanView } from "../queries/loan.view";
import type { GetLoanQuery } from "../queries/get-loan.query";
import type { ListLoansQuery } from "../queries/list-loans.query";

export interface LoanQueries {
  getLoan(query: GetLoanQuery): Promise<LoanView | undefined>;
  listLoans(query: ListLoansQuery): Promise<Result<Page<LoanView>>>;
  existsById(id: string): Promise<boolean>;
  existsActiveByBookId(bookId: string): Promise<boolean>;
}

export const LOAN_QUERIES = Symbol("LoanQueries");
