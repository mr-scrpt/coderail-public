import type { Result } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import type { LoanView } from "../queries/loan.view";
import type { GetLoanQuery } from "../queries/get-loan.query";
import type { ListLoansQuery } from "../queries/list-loans.query";

export interface LoanPortQuery {
  getLoan(query: GetLoanQuery): Promise<LoanView | undefined>;
  listLoans(query: ListLoansQuery): Promise<Result<Page<LoanView>>>;
  existsByBookId(bookId: string): Promise<boolean>;
}

export const LOAN_PORT_QUERY = Symbol("LoanPortQuery");
