import type { Loan } from "../../domain/loan.entity";
import type { LoanEvent } from "../../domain/loan-event.entity";
import type { LoanView } from "../queries/loan.view";
import type { ReturnLoanCommand } from "./return-loan.command";

export type ReturnLoanContext = { command: ReturnLoanCommand };
export type TakenLoanContext = ReturnLoanContext & { current: LoanView };
export type ReturnedLoanContext = TakenLoanContext & { loan: Loan };
export type AddedLoanEventContext = ReturnedLoanContext & { loanEvent: LoanEvent };
