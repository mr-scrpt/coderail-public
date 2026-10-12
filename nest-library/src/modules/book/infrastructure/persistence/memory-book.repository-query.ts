import { Inject, Injectable } from "@nestjs/common";
import type { BookView } from "../../application/book.view";
import type { GetBookCriteria } from "../../application/get-book.criteria";
import type { BookPortQuery } from "../../application/book.port-query";
import { MEMORY_BOOK_TABLE } from "./memory-book-table.constant-token";
import type { MemoryBookTable } from "./memory-book-table.constant-token";
import { memoryBookMapperPersistence } from "./memory-book.mapper-persistence";

@Injectable()
export class MemoryBookRepositoryQuery implements BookPortQuery {
  constructor(@Inject(MEMORY_BOOK_TABLE) private readonly table: MemoryBookTable) {}

  async getBook(criteria: GetBookCriteria): Promise<BookView | undefined> {
    const record = this.table.get(criteria.bookId);
    return record ? memoryBookMapperPersistence.toBookView(record) : undefined;
  }
}
