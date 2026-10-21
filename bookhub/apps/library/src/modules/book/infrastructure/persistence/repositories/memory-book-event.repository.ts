import { Inject, Injectable } from "@nestjs/common";
import { ok } from "../../../../../shared/kernel/app-result";
import type { Result } from "../../../../../shared/kernel/app-result";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore, MemoryTable } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { BookEvent } from "../../../domain/book-event.entity";
import type { BookEventRepository } from "../../../application/ports/book-event.repository";
import { MEMORY_BOOK_EVENT_CONSTRAINTS, MEMORY_BOOK_EVENT_TABLE } from "../records/memory-book-event.record";
import type { MemoryBookEventRecord } from "../records/memory-book-event.record";
import { memoryBookEventMapperPersistence } from "../mappers/memory-book-event.mapper-persistence";

@Injectable()
export class MemoryBookEventRepository implements BookEventRepository {
  private readonly table: MemoryTable<MemoryBookEventRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryBookEventRecord>(MEMORY_BOOK_EVENT_TABLE, MEMORY_BOOK_EVENT_CONSTRAINTS);
  }

  async add(bookEvent: BookEvent): Promise<Result<BookEvent>> {
    const inserted = this.table.insert(memoryBookEventMapperPersistence.toMemoryBookEventRecord(bookEvent));
    return inserted.ok ? ok(bookEvent) : inserted;
  }
}
