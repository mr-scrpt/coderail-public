import { Inject, Injectable } from "@nestjs/common";
import { ok } from "../../../../../shared/kernel/app-result";
import type { Result } from "../../../../../shared/kernel/app-result";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore, MemoryTable } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { LoanEvent } from "../../../domain/loan-event.entity";
import type { LoanEventRepository } from "../../../application/ports/loan-event.repository";
import { MEMORY_LOAN_EVENT_CONSTRAINTS, MEMORY_LOAN_EVENT_TABLE } from "../records/memory-loan-event.record";
import type { MemoryLoanEventRecord } from "../records/memory-loan-event.record";
import { memoryLoanEventMapperPersistence } from "../mappers/memory-loan-event.mapper-persistence";

@Injectable()
export class MemoryLoanEventRepository implements LoanEventRepository {
  private readonly table: MemoryTable<MemoryLoanEventRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryLoanEventRecord>(MEMORY_LOAN_EVENT_TABLE, MEMORY_LOAN_EVENT_CONSTRAINTS);
  }

  async add(loanEvent: LoanEvent): Promise<Result<LoanEvent>> {
    const inserted = this.table.insert(memoryLoanEventMapperPersistence.toMemoryLoanEventRecord(loanEvent));
    return inserted.ok ? ok(loanEvent) : inserted;
  }
}
