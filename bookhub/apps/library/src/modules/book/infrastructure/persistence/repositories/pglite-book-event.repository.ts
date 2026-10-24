import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb, PgliteTable } from "@packages/persistence-pglite";
import type { BookEvent } from "../../../domain/book-event.entity";
import type { BookEventRepository } from "../../../application/ports/book-event.repository";
import { PGLITE_BOOK_EVENT_CONSTRAINTS, PGLITE_BOOK_EVENT_TABLE } from "../records/pglite-book-event.record";
import { pgliteBookEventMapperPersistence } from "../mappers/pglite-book-event.mapper-persistence";

@Injectable()
export class PgliteBookEventRepository implements BookEventRepository {
  private readonly table: PgliteTable<typeof PGLITE_BOOK_EVENT_TABLE>;

  constructor(@Inject(PGLITE_DB) pgliteDb: PgliteDb) {
    this.table = pgliteDb.table(PGLITE_BOOK_EVENT_TABLE, PGLITE_BOOK_EVENT_CONSTRAINTS);
  }

  async add(bookEvent: BookEvent): Promise<Result<BookEvent>> {
    const inserted = await this.table.insert(pgliteBookEventMapperPersistence.toPgliteBookEventRecord(bookEvent));
    return inserted.ok ? ok(bookEvent) : inserted;
  }
}
