import { Inject, Injectable } from "@nestjs/common";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Loan } from "../../../domain/loan.entity";
import type { LoanPortMutation } from "../../../application/ports/loan.port-mutation";
import { MEMORY_LOAN_TABLE } from "../records/memory-loan.record";
import type { MemoryLoanRecord } from "../records/memory-loan.record";
import { memoryLoanMapperPersistence } from "../mappers/memory-loan.mapper-persistence";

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
}
