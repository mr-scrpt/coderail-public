import { Inject, Injectable } from "@nestjs/common";
import type { Result } from "../../../../../shared/kernel/app-result";
import type { Page } from "../../../../../shared/kernel/page";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore, MemoryTable } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import { readOffsetPage } from "../../../../../shared/infrastructure/persistence/memory/memory-read";
import type { LoanEventView } from "../../../application/queries/loan-event.view";
import type { ListLoanEventsQuery } from "../../../application/queries/list-loan-events.query";
import type { LoanEventQueries } from "../../../application/ports/loan-event.queries";
import { MEMORY_LOAN_EVENT_CONSTRAINTS, MEMORY_LOAN_EVENT_TABLE } from "../records/memory-loan-event.record";
import type { MemoryLoanEventRecord } from "../records/memory-loan-event.record";
import { memoryLoanEventMapperPersistence } from "../mappers/memory-loan-event.mapper-persistence";
import { MEMORY_LOAN_EVENT_SORT_COLUMNS } from "../constants/memory-loan-event.constant-sort-columns";

@Injectable()
export class MemoryLoanEventQueries implements LoanEventQueries {
  private readonly table: MemoryTable<MemoryLoanEventRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryLoanEventRecord>(MEMORY_LOAN_EVENT_TABLE, MEMORY_LOAN_EVENT_CONSTRAINTS);
  }

  async listLoanEvents(query: ListLoanEventsQuery): Promise<Result<Page<LoanEventView>>> {
    const records = this.table.values().filter((record) => record.loanId === query.loanId);

    const column = MEMORY_LOAN_EVENT_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? 1 : -1;
    const sorted = records
      .map((record, index) => ({ record, index }))
      .sort((a, b) => direction * (a.record[column].localeCompare(b.record[column]) || a.index - b.index))
      .map(({ record }) => record);

    return readOffsetPage(sorted, query.page, (record) => memoryLoanEventMapperPersistence.toLoanEventView(record));
  }
}
