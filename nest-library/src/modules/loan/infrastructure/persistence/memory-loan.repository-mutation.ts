import { Inject, Injectable } from "@nestjs/common";
import { MEMORY_STORE } from "../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Loan } from "../../domain/loan.entity";
import type { LoanPortMutation } from "../../application/loan.port-mutation";
import { MEMORY_LOAN_TABLE } from "./memory-loan.record";
import type { MemoryLoanRecord } from "./memory-loan.record";
import { memoryLoanMapperPersistence } from "./memory-loan.mapper-persistence";

@Injectable()
export class MemoryLoanRepositoryMutation implements LoanPortMutation {
  private readonly table: Map<string, MemoryLoanRecord>;

  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {
    this.table = store.table<MemoryLoanRecord>(MEMORY_LOAN_TABLE);
  }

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
