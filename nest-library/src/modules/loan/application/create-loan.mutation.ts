import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../shared/kernel/app-result";
import { err, ok } from "../../../shared/kernel/app-result";
import { Pipeline } from "../../../shared/kernel/pipeline";
import type { Book } from "../../book/domain/book.entity";
import type { BookPortMutation } from "../../book/application/book.port-mutation";
import { BOOK_PORT_MUTATION } from "../../book/application/book.port-mutation";
import type { Loan } from "../domain/loan.entity";
import type { CreateLoanCommand } from "./create-loan.command";
import type { CreatedLoanOutcome } from "./created-loan.outcome";
import type { LoanPortMutation } from "./loan.port-mutation";
import { LOAN_PORT_MUTATION } from "./loan.port-mutation";

type CreateLoanCtx = { command: CreateLoanCommand };
type TakenBookCtx = CreateLoanCtx & { book: Book };
type AddedLoanCtx = TakenBookCtx & { loan: Loan };

@Injectable()
export class CreateLoanMutation {
  constructor(
    @Inject(BOOK_PORT_MUTATION) private readonly books: BookPortMutation,
    @Inject(LOAN_PORT_MUTATION) private readonly loans: LoanPortMutation,
  ) {}

  async execute(command: CreateLoanCommand): AppResult<CreatedLoanOutcome> {
    return Pipeline.start<CreateLoanCtx>()
      .step((ctx) => this.takeBook(ctx))
      .step((ctx) => this.ensureBookFree(ctx))
      .step((ctx) => this.addLoan(ctx))
      .step((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private async takeBook(ctx: CreateLoanCtx): AppResult<TakenBookCtx> {
    const book = await this.books.takeById(ctx.command.bookId);
    return book ? ok({ ...ctx, book }) : err("not-found", `book ${ctx.command.bookId} not found`);
  }

  private async ensureBookFree(ctx: TakenBookCtx): AppResult<TakenBookCtx> {
    const activeLoan = await this.loans.findActiveByBookId(ctx.command.bookId);
    return activeLoan ? err("conflict", `book ${ctx.command.bookId} is already loaned`) : ok(ctx);
  }

  private async addLoan(ctx: TakenBookCtx): AppResult<AddedLoanCtx> {
    const loan = await this.loans.add({
      id: randomUUID(),
      bookId: ctx.command.bookId,
      memberId: ctx.command.memberId,
      issuedAt: new Date().toISOString(),
    });
    return ok({ ...ctx, loan });
  }

  private async toOutcome(ctx: AddedLoanCtx): AppResult<CreatedLoanOutcome> {
    return ok({ id: ctx.loan.id, bookId: ctx.loan.bookId, memberId: ctx.loan.memberId, issuedAt: ctx.loan.issuedAt });
  }
}
