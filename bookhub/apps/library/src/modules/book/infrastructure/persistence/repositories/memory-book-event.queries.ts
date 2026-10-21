import { Inject, Injectable } from "@nestjs/common";
import type { Result } from "../../../../../shared/kernel/app-result";
import type { Page } from "../../../../../shared/kernel/page";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore, MemoryTable } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import { readOffsetPage } from "../../../../../shared/infrastructure/persistence/memory/memory-read";
import type { BookEventView } from "../../../application/queries/book-event.view";
import type { ListBookEventsQuery } from "../../../application/queries/list-book-events.query";
import type { BookEventQueries } from "../../../application/ports/book-event.queries";
import { MEMORY_BOOK_EVENT_CONSTRAINTS, MEMORY_BOOK_EVENT_TABLE } from "../records/memory-book-event.record";
import type { MemoryBookEventRecord } from "../records/memory-book-event.record";
import { memoryBookEventMapperPersistence } from "../mappers/memory-book-event.mapper-persistence";
import { MEMORY_BOOK_EVENT_SORT_COLUMNS } from "../constants/memory-book-event.constant-sort-columns";

@Injectable()
export class MemoryBookEventQueries implements BookEventQueries {
  private readonly table: MemoryTable<MemoryBookEventRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryBookEventRecord>(MEMORY_BOOK_EVENT_TABLE, MEMORY_BOOK_EVENT_CONSTRAINTS);
  }

  async listBookEvents(query: ListBookEventsQuery): Promise<Result<Page<BookEventView>>> {
    const records = this.table.values().filter((record) => record.bookId === query.bookId);

    const column = MEMORY_BOOK_EVENT_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? 1 : -1;
    const sorted = records
      .map((record, index) => ({ record, index }))
      .sort((a, b) => direction * (a.record[column].localeCompare(b.record[column]) || a.index - b.index))
      .map(({ record }) => record);

    return readOffsetPage(sorted, query.page, (record) => memoryBookEventMapperPersistence.toBookEventView(record));
  }
}
