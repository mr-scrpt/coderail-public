import { Inject, Injectable } from "@nestjs/common";
import { MEMORY_STORE } from "../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Page } from "../../../../shared/kernel/page";
import type { BookView } from "../../application/book.view";
import type { GetBookCriteria } from "../../application/get-book.criteria";
import type { ListBooksCriteria } from "../../application/list-books.criteria";
import type { BookPortQuery } from "../../application/book.port-query";
import { MEMORY_BOOK_TABLE } from "./memory-book.record";
import type { MemoryBookRecord } from "./memory-book.record";
import { memoryBookMapperPersistence } from "./memory-book.mapper-persistence";
import { MEMORY_BOOK_SORT_COLUMNS } from "./memory-book-sort.constant-sort-columns";

@Injectable()
export class MemoryBookRepositoryQuery implements BookPortQuery {
  private readonly table: Map<string, MemoryBookRecord>;

  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {
    this.table = store.table<MemoryBookRecord>(MEMORY_BOOK_TABLE);
  }

  async getBook(criteria: GetBookCriteria): Promise<BookView | undefined> {
    const record = this.table.get(criteria.bookId);
    return record ? memoryBookMapperPersistence.toBookView(record) : undefined;
  }

  async listBooks(criteria: ListBooksCriteria): Promise<Page<BookView>> {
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

    const total = sorted.length;
    const items = sorted
      .slice(criteria.page.offset, criteria.page.offset + criteria.page.size)
      .map((record) => memoryBookMapperPersistence.toBookView(record));

    return { items, total };
  }
}
