import type { LoanView } from "../queries/loan.view";
import type { GetLoanCriteria } from "../queries/get-loan.criteria";

export interface LoanPortQuery {
  getLoan(criteria: GetLoanCriteria): Promise<LoanView | undefined>;
  existsByBookId(bookId: string): Promise<boolean>;
}

export const LOAN_PORT_QUERY = Symbol("LoanPortQuery");
