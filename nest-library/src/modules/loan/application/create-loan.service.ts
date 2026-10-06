import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { AppResult, err, ok } from "../../../shared/app-result";
import { Pipeline } from "../../../shared/pipeline";
import type { Book } from "../../book/domain/book.entity";
import { BookRepository } from "../../book/infrastructure/book.repository";
import type { Loan } from "../domain/loan.entity";
import { LoanRepository } from "../infrastructure/loan.repository";

export interface CreateLoanCommand {
  bookId: string;
  memberId: string;
}

export interface CreatedLoanDto {
  id: string;
  bookId: string;
  memberId: string;
  issuedAt: string;
}

interface CreateLoanCtx {
  cmd: CreateLoanCommand;
}

interface ResolvedBookCtx extends CreateLoanCtx {
  book: Book;
}

interface CreatedLoanCtx extends ResolvedBookCtx {
  loan: Loan;
}

@Injectable()
export class CreateLoanService {
  constructor(
    private readonly bookRepository: BookRepository,
    private readonly loanRepository: LoanRepository,
  ) {}

  async execute(cmd: CreateLoanCommand): AppResult<CreatedLoanDto> {
    return Pipeline.start<CreateLoanCtx>()
      .step((ctx) => this.resolveBook(ctx))
      .step((ctx) => this.ensureBookAvailable(ctx))
      .step((ctx) => this.insertLoan(ctx))
      .step((ctx) => this.toDto(ctx))
      .run({ cmd });
  }

  private async resolveBook(ctx: CreateLoanCtx): AppResult<ResolvedBookCtx> {
    const book = await this.bookRepository.findById(ctx.cmd.bookId);
    return book ? ok({ ...ctx, book }) : err("not-found", `book ${ctx.cmd.bookId} not found`);
  }

  private async ensureBookAvailable(ctx: ResolvedBookCtx): AppResult<ResolvedBookCtx> {
    const activeLoan = await this.loanRepository.findActiveByBookId(ctx.cmd.bookId);
    return activeLoan ? err("conflict", `book ${ctx.cmd.bookId} is already loaned`) : ok(ctx);
  }

  private async insertLoan(ctx: ResolvedBookCtx): AppResult<CreatedLoanCtx> {
    const loan = await this.loanRepository.insert({
      id: randomUUID(),
      bookId: ctx.cmd.bookId,
      memberId: ctx.cmd.memberId,
      issuedAt: new Date().toISOString(),
    });
    return ok({ ...ctx, loan });
  }

  private async toDto(ctx: CreatedLoanCtx): AppResult<CreatedLoanDto> {
    return ok({ id: ctx.loan.id, bookId: ctx.loan.bookId, memberId: ctx.loan.memberId, issuedAt: ctx.loan.issuedAt });
  }
}
