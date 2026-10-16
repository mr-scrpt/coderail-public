import { Inject, Injectable } from "@nestjs/common";
import type { Result } from "../../../../../shared/kernel/app-result";
import type { Page } from "../../../../../shared/kernel/page";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import { readOffsetPage } from "../../../../../shared/infrastructure/persistence/memory/memory-read";
import type { LoanView } from "../../../application/queries/loan.view";
import type { GetLoanQuery } from "../../../application/queries/get-loan.query";
import type { ListLoansQuery } from "../../../application/queries/list-loans.query";
import type { LoanPortQuery } from "../../../application/ports/loan.port-query";
import { MEMORY_LOAN_TABLE } from "../records/memory-loan.record";
import type { MemoryLoanRecord } from "../records/memory-loan.record";
import { memoryLoanMapperPersistence } from "../mappers/memory-loan.mapper-persistence";
import { MEMORY_LOAN_SORT_COLUMNS } from "../constants/memory-loan.constant-sort-columns";

@Injectable()
export class MemoryLoanRepositoryQuery implements LoanPortQuery {
  private readonly table: Map<string, MemoryLoanRecord>;

  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {
    this.table = store.table<MemoryLoanRecord>(MEMORY_LOAN_TABLE);
  }

  async getLoan(query: GetLoanQuery): Promise<LoanView | undefined> {
    const record = this.table.get(query.id);
    return record ? memoryLoanMapperPersistence.toLoanView(record) : undefined;
  }

  async listLoans(query: ListLoansQuery): Promise<Result<Page<LoanView>>> {
    let records = Array.from(this.table.values());

    if (query.bookId !== undefined) {
      records = records.filter((record) => record.bookId === query.bookId);
    }

    if (query.memberId !== undefined) {
      records = records.filter((record) => record.memberId === query.memberId);
    }

    const column = MEMORY_LOAN_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? 1 : -1;
    const sorted = [...records].sort((a, b) => direction * a[column].localeCompare(b[column]));

    return readOffsetPage(sorted, query.page, (record) => memoryLoanMapperPersistence.toLoanView(record));
  }

  async existsByBookId(bookId: string): Promise<boolean> {
    return Array.from(this.table.values()).some((record) => record.bookId === bookId);
  }
}
