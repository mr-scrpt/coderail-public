import type { Page } from "@bookhub/core";
import type { LoanView } from "./loan.view";
import type { ListLoansQuery } from "./list-loans.query";

export type ListLoansContext = { query: ListLoansQuery };
export type ListedLoansContext = ListLoansContext & { page: Page<LoanView> };
