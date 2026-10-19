import type { Loan } from "../../domain/loan.entity";
import type { LoanEvent } from "../../domain/loan-event.entity";
import type { LoanView } from "../queries/loan.view";
import type { RenewLoanCommand } from "./renew-loan.command";

export type RenewLoanContext = { command: RenewLoanCommand };
export type TakenLoanContext = RenewLoanContext & { current: LoanView };
export type RenewedLoanContext = TakenLoanContext & { loan: Loan };
export type AddedLoanEventContext = RenewedLoanContext & { loanEvent: LoanEvent };
