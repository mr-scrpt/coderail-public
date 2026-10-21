import type { LoanEvent } from "../../domain/loan-event.entity";

export interface LoanEventView {
  id: string;
  loanId: string;
  kind: LoanEvent["kind"];
  occurredAt: string;
}
