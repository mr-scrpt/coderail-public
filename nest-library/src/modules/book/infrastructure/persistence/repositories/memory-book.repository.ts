import { Inject, Injectable } from "@nestjs/common";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Book } from "../../../domain/book.entity";
import type { BookRepository } from "../../../application/ports/book.repository";
import { MEMORY_BOOK_TABLE } from "../records/memory-book.record";
import type { MemoryBookRecord } from "../records/memory-book.record";
import { memoryBookMapperPersistence } from "../mappers/memory-book.mapper-persistence";

@Injectable()
export class MemoryBookRepository implements BookRepository {
  private readonly table: Map<string, MemoryBookRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryBookRecord>(MEMORY_BOOK_TABLE);
  }

  async add(book: Book): Promise<Book> {
    const record = memoryBookMapperPersistence.toMemoryBookRecord(book);
    this.table.set(record.id, record);
    return book;
  }
}
