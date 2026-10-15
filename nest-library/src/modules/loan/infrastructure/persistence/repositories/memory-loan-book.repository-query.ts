import { Inject, Injectable } from "@nestjs/common";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { LoanBookPortQuery } from "../../../application/ports/loan-book.port-query";
import { MEMORY_LOAN_BOOK_TABLE } from "../records/memory-loan-book.record";
import type { MemoryLoanBookRecord } from "../records/memory-loan-book.record";

@Injectable()
export class MemoryLoanBookRepositoryQuery implements LoanBookPortQuery {
  private readonly table: Map<string, MemoryLoanBookRecord>;

  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {
    this.table = store.table<MemoryLoanBookRecord>(MEMORY_LOAN_BOOK_TABLE);
  }

  async existsById(id: string): Promise<boolean> {
    return this.table.has(id);
  }
}
