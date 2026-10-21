import type { Page } from "../../../../shared/kernel/page";
import type { LoanView } from "./loan.view";
import type { ListLoansQuery } from "./list-loans.query";

export type ListLoansContext = { query: ListLoansQuery };
export type ListedLoansContext = ListLoansContext & { page: Page<LoanView> };
