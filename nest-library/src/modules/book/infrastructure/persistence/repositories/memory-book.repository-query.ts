import { Inject, Injectable } from "@nestjs/common";
import type { Result } from "../../../../../shared/kernel/app-result";
import type { Page } from "../../../../../shared/kernel/page";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import { readOffsetPage } from "../../../../../shared/infrastructure/persistence/memory/memory-read";
import type { BookView } from "../../../application/queries/book.view";
import type { GetBookCriteria } from "../../../application/queries/get-book.criteria";
import { LIST_BOOKS } from "../../../application/constants/list-books.constant-tuning";
import type { ListBooksCriteria } from "../../../application/queries/list-books.criteria";
import type { BookPortQuery } from "../../../application/ports/book.port-query";
import { MEMORY_BOOK_TABLE } from "../records/memory-book.record";
import type { MemoryBookRecord } from "../records/memory-book.record";
import { memoryBookMapperPersistence } from "../mappers/memory-book.mapper-persistence";
import { MEMORY_BOOK_SORT_COLUMNS } from "../constants/memory-book.constant-sort-columns";

@Injectable()
export class MemoryBookRepositoryQuery implements BookPortQuery {
  private readonly table: Map<string, MemoryBookRecord>;

  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {
    this.table = store.table<MemoryBookRecord>(MEMORY_BOOK_TABLE);
  }

  async getBook(criteria: GetBookCriteria): Promise<BookView | undefined> {
    const record = this.table.get(criteria.id);
    return record ? memoryBookMapperPersistence.toBookView(record) : undefined;
  }

  async listBooks(criteria: ListBooksCriteria): Promise<Result<Page<BookView>>> {
    let records = Array.from(this.table.values());

    if (criteria.author !== undefined) {
      records = records.filter((record) => record.author === criteria.author);
    }

    if (criteria.search !== undefined) {
      const needle = criteria.search.toLowerCase();
      records = records.filter(
        (record) => record.title.toLowerCase().includes(needle) || record.author.toLowerCase().includes(needle),
      );
    }

    const column = MEMORY_BOOK_SORT_COLUMNS[criteria.sort.key];
    const direction = criteria.sort.direction === "asc" ? 1 : -1;
    const sorted = [...records].sort((a, b) => direction * a[column].localeCompare(b[column]));

    return readOffsetPage(sorted, criteria.page, { maxPageSize: LIST_BOOKS.maxPageSize }, (record) =>
      memoryBookMapperPersistence.toBookView(record),
    );
  }

  async existsById(id: string): Promise<boolean> {
    return this.table.has(id);
  }
}
