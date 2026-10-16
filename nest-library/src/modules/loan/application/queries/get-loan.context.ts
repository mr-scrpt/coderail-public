import type { LoanView } from "./loan.view";
import type { GetLoanQuery } from "./get-loan.query";

export type GetLoanContext = { query: GetLoanQuery };
export type FoundLoanContext = GetLoanContext & { view: LoanView };
