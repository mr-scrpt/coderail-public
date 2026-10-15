import type { Result } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import type { LoanView } from "../queries/loan.view";
import type { GetLoanCriteria } from "../queries/get-loan.criteria";
import type { ListLoansCriteria } from "../queries/list-loans.criteria";

export interface LoanPortQuery {
  getLoan(criteria: GetLoanCriteria): Promise<LoanView | undefined>;
  listLoans(criteria: ListLoansCriteria): Promise<Result<Page<LoanView>>>;
  existsByBookId(bookId: string): Promise<boolean>;
}

export const LOAN_PORT_QUERY = Symbol("LoanPortQuery");
