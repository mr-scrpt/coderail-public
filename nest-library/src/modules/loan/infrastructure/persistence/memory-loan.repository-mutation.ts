import { Inject, Injectable } from "@nestjs/common";
import type { Loan } from "../../domain/loan.entity";
import type { LoanPortMutation } from "../../application/loan.port-mutation";
import { MEMORY_LOAN_TABLE } from "./memory-loan-table.constant-token";
import type { MemoryLoanTable } from "./memory-loan-table.constant-token";
import { memoryLoanMapperPersistence } from "./memory-loan.mapper-persistence";

@Injectable()
export class MemoryLoanRepositoryMutation implements LoanPortMutation {
  constructor(@Inject(MEMORY_LOAN_TABLE) private readonly table: MemoryLoanTable) {}

  async add(loan: Loan): Promise<Loan> {
    const record = memoryLoanMapperPersistence.toMemoryLoanRecord(loan);
    this.table.set(record.id, record);
    return loan;
  }

  async findActiveByBookId(bookId: string): Promise<Loan | undefined> {
    const record = Array.from(this.table.values()).find((candidate) => candidate.bookId === bookId);
    return record ? memoryLoanMapperPersistence.toLoan(record) : undefined;
  }
}
