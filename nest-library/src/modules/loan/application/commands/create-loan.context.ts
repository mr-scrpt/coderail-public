import type { Loan } from "../../domain/loan.entity";
import type { LoanEvent } from "../../domain/loan-event.entity";
import type { CreateLoanCommand } from "./create-loan.command";

export type CreateLoanContext = { command: CreateLoanCommand };
export type AddedLoanContext = CreateLoanContext & { loan: Loan };
export type AddedLoanEventContext = AddedLoanContext & { loanEvent: LoanEvent };
