import { Inject, Injectable } from "@nestjs/common";
import type { Book } from "../../domain/book.entity";
import type { BookPortMutation } from "../../application/book.port-mutation";
import { MEMORY_BOOK_TABLE } from "./memory-book-table.constant-token";
import type { MemoryBookTable } from "./memory-book-table.constant-token";
import { memoryBookMapperPersistence } from "./memory-book.mapper-persistence";

@Injectable()
export class MemoryBookRepositoryMutation implements BookPortMutation {
  constructor(@Inject(MEMORY_BOOK_TABLE) private readonly table: MemoryBookTable) {}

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
