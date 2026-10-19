import type { Page } from "../../../../shared/kernel/page";
import type { LoanEventView } from "./loan-event.view";
import type { ListLoanEventsQuery } from "./list-loan-events.query";

export type ListLoanEventsContext = { query: ListLoanEventsQuery };
export type ListedLoanEventsContext = ListLoanEventsContext & { page: Page<LoanEventView> };
