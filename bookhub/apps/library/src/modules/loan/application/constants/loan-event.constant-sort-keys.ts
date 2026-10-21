import type { LoanEventView } from "../queries/loan-event.view";

export const LOAN_EVENT_SORT_KEYS = ["occurredAt", "kind"] as const satisfies readonly (keyof LoanEventView)[];

export type LoanEventSortKey = (typeof LOAN_EVENT_SORT_KEYS)[number];
