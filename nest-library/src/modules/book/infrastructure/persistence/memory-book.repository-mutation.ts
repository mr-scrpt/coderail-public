import { Inject, Injectable } from "@nestjs/common";
import { MEMORY_STORE } from "../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore } from "../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Book } from "../../domain/book.entity";
import type { BookPortMutation } from "../../application/book.port-mutation";
import { MEMORY_BOOK_TABLE } from "./memory-book.record";
import type { MemoryBookRecord } from "./memory-book.record";
import { memoryBookMapperPersistence } from "./memory-book.mapper-persistence";

@Injectable()
export class MemoryBookRepositoryMutation implements BookPortMutation {
  private readonly table: Map<string, MemoryBookRecord>;

  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {
    this.table = store.table<MemoryBookRecord>(MEMORY_BOOK_TABLE);
  }

  async add(book: Book): Promise<Book> {
    const record = memoryBookMapperPersistence.toMemoryBookRecord(book);
    this.table.set(record.id, record);
    return book;
  }

  async takeById(id: string): Promise<Book | undefined> {
    const record = this.table.get(id);
    return record ? memoryBookMapperPersistence.toBook(record) : undefined;
  }
}
