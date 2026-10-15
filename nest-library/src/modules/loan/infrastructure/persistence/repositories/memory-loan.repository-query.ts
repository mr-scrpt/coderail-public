import { Inject, Injectable } from "@nestjs/common";
import type { Result } from "../../../../../shared/kernel/app-result";
import type { Page } from "../../../../../shared/kernel/page";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import { readOffsetPage } from "../../../../../shared/infrastructure/persistence/memory/memory-read";
import type { LoanView } from "../../../application/queries/loan.view";
import type { GetLoanCriteria } from "../../../application/queries/get-loan.criteria";
import { LIST_LOANS } from "../../../application/constants/list-loans.constant-tuning";
import type { ListLoansCriteria } from "../../../application/queries/list-loans.criteria";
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

  async getLoan(criteria: GetLoanCriteria): Promise<LoanView | undefined> {
    const record = this.table.get(criteria.id);
    return record ? memoryLoanMapperPersistence.toLoanView(record) : undefined;
  }

  async listLoans(criteria: ListLoansCriteria): Promise<Result<Page<LoanView>>> {
    let records = Array.from(this.table.values());

    if (criteria.bookId !== undefined) {
      records = records.filter((record) => record.bookId === criteria.bookId);
    }

    if (criteria.memberId !== undefined) {
      records = records.filter((record) => record.memberId === criteria.memberId);
    }

    const column = MEMORY_LOAN_SORT_COLUMNS[criteria.sort.key];
    const direction = criteria.sort.direction === "asc" ? 1 : -1;
    const sorted = [...records].sort((a, b) => direction * a[column].localeCompare(b[column]));

    return readOffsetPage(sorted, criteria.page, { maxPageSize: LIST_LOANS.maxPageSize }, (record) =>
      memoryLoanMapperPersistence.toLoanView(record),
    );
  }

  async existsByBookId(bookId: string): Promise<boolean> {
    return Array.from(this.table.values()).some((record) => record.bookId === bookId);
  }
}
