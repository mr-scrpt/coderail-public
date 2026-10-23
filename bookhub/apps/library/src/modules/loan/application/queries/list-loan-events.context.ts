import type { Page } from "@project/core";
import type { LoanEventView } from "./loan-event.view";
import type { ListLoanEventsQuery } from "./list-loan-events.query";

export type ListLoanEventsContext = { query: ListLoanEventsQuery };
export type ListedLoanEventsContext = ListLoanEventsContext & { page: Page<LoanEventView> };
