import type { Loan } from "../../domain/loan.entity";
import type { CreateLoanCommand } from "./create-loan.command";

export type CreateLoanContext = { command: CreateLoanCommand };
export type AddedLoanContext = CreateLoanContext & { loan: Loan };
