import { Inject, Injectable } from "@nestjs/common";
import { ok } from "../../../../../shared/kernel/app-result";
import type { Result } from "../../../../../shared/kernel/app-result";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore, MemoryTable } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Book } from "../../../domain/book.entity";
import type { BookRepository } from "../../../application/ports/book.repository";
import { MEMORY_BOOK_CONSTRAINTS, MEMORY_BOOK_GUARDS, MEMORY_BOOK_TABLE } from "../records/memory-book.record";
import type { MemoryBookRecord } from "../records/memory-book.record";
import { memoryBookMapperPersistence } from "../mappers/memory-book.mapper-persistence";

@Injectable()
export class MemoryBookRepository implements BookRepository {
  private readonly table: MemoryTable<MemoryBookRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryBookRecord>(MEMORY_BOOK_TABLE, MEMORY_BOOK_CONSTRAINTS);
  }

  async add(book: Book): Promise<Result<Book>> {
    const inserted = this.table.insert(memoryBookMapperPersistence.toMemoryBookRecord(book));
    return inserted.ok ? ok(book) : inserted;
  }

  async markWithdrawn(id: string): Promise<Result<Book>> {
    const updated = this.table.update(id, { status: "WITHDRAWN" }, MEMORY_BOOK_GUARDS.available);
    return updated.ok ? ok(memoryBookMapperPersistence.toBook(updated.value)) : updated;
  }
}
