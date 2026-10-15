import { Inject, Injectable } from "@nestjs/common";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { LoanView } from "../../../application/queries/loan.view";
import type { GetLoanCriteria } from "../../../application/queries/get-loan.criteria";
import type { LoanPortQuery } from "../../../application/ports/loan.port-query";
import { MEMORY_LOAN_TABLE } from "../records/memory-loan.record";
import type { MemoryLoanRecord } from "../records/memory-loan.record";
import { memoryLoanMapperPersistence } from "../mappers/memory-loan.mapper-persistence";

@Injectable()
export class MemoryLoanRepositoryQuery implements LoanPortQuery {
  private readonly table: Map<string, MemoryLoanRecord>;

  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {
    this.table = store.table<MemoryLoanRecord>(MEMORY_LOAN_TABLE);
  }

  async getLoan(criteria: GetLoanCriteria): Promise<LoanView | undefined> {
    const record = this.table.get(criteria.id);
    return record ? memoryLoanMapperPersistence.toLoanView(record) : undefined;
  }

  async existsByBookId(bookId: string): Promise<boolean> {
    return Array.from(this.table.values()).some((record) => record.bookId === bookId);
  }
}
