import type { Result } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import type { LoanEventView } from "../queries/loan-event.view";
import type { ListLoanEventsQuery } from "../queries/list-loan-events.query";

export interface LoanEventQueries {
  listLoanEvents(query: ListLoanEventsQuery): Promise<Result<Page<LoanEventView>>>;
}

export const LOAN_EVENT_QUERIES = Symbol("LoanEventQueries");
