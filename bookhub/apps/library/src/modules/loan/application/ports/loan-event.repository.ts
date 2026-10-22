import type { Result } from "@bookhub/core";
import type { LoanEvent } from "../../domain/loan-event.entity";

export interface LoanEventRepository {
  add(loanEvent: LoanEvent): Promise<Result<LoanEvent>>;
}

export const LOAN_EVENT_REPOSITORY = Symbol("LoanEventRepository");
