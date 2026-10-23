import { Inject, Injectable } from "@nestjs/common";
import type { Result, Page } from "@packages/core";
import { MEMORY_STORE } from "@packages/persistence-memory";
import type { MemoryStore, MemoryTable } from "@packages/persistence-memory";
import type { BookView } from "../../../application/queries/book.view";
import type { GetBookQuery } from "../../../application/queries/get-book.query";
import type { ListBooksQuery } from "../../../application/queries/list-books.query";
import type { BookQueries } from "../../../application/ports/book.queries";
import { MEMORY_BOOK_CONSTRAINTS, MEMORY_BOOK_TABLE } from "../records/memory-book.record";
import type { MemoryBookRecord } from "../records/memory-book.record";
import { memoryBookMapperPersistence } from "../mappers/memory-book.mapper-persistence";
import { MEMORY_BOOK_SORT_COLUMNS } from "../constants/memory-book.constant-sort-columns";

@Injectable()
export class MemoryBookQueries implements BookQueries {
  private readonly table: MemoryTable<MemoryBookRecord>;

  constructor(@Inject(MEMORY_STORE) private readonly memoryStore: MemoryStore) {
    this.table = this.memoryStore.table<MemoryBookRecord>(MEMORY_BOOK_TABLE, MEMORY_BOOK_CONSTRAINTS);
  }

  async getBook(query: GetBookQuery): Promise<BookView | undefined> {
    const record = this.table.get(query.id);
    return record ? memoryBookMapperPersistence.toBookView(record) : undefined;
  }

  async listBooks(query: ListBooksQuery): Promise<Result<Page<BookView>>> {
    let records = this.table.values();

    if (query.author !== undefined) {
      records = records.filter((record) => record.author === query.author);
    }

    if (query.search !== undefined) {
      const needle = query.search.toLowerCase();
      records = records.filter(
        (record) => record.title.toLowerCase().includes(needle) || record.author.toLowerCase().includes(needle),
      );
    }

    const column = MEMORY_BOOK_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? 1 : -1;
    const sorted = [...records].sort((a, b) => direction * a[column].localeCompare(b[column]));

    return this.memoryStore.readPage(sorted, query.page, (record) => memoryBookMapperPersistence.toBookView(record));
  }

  async existsById(id: string): Promise<boolean> {
    return this.table.get(id) !== undefined;
  }

  async existsAvailableById(id: string): Promise<boolean> {
    return this.table.get(id)?.status === "AVAILABLE";
  }
}
