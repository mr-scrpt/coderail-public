import type { Page } from "@packages/core";
import type { LoanView } from "./loan.view";
import type { ListLoansQuery } from "./list-loans.query";

export type ListLoansContext = { query: ListLoansQuery };
export type ListedLoansContext = ListLoansContext & { page: Page<LoanView> };
