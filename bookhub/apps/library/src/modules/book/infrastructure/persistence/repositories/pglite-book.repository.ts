import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb, PgliteTable } from "@packages/persistence-pglite";
import type { Book } from "../../../domain/book.entity";
import type { BookRepository } from "../../../application/ports/book.repository";
import { PGLITE_BOOK_CONSTRAINTS, PGLITE_BOOK_GUARDS, PGLITE_BOOK_TABLE } from "../records/pglite-book.record";
import { pgliteBookMapperPersistence } from "../mappers/pglite-book.mapper-persistence";

@Injectable()
export class PgliteBookRepository implements BookRepository {
  private readonly table: PgliteTable<typeof PGLITE_BOOK_TABLE>;

  constructor(@Inject(PGLITE_DB) pgliteDb: PgliteDb) {
    this.table = pgliteDb.table(PGLITE_BOOK_TABLE, PGLITE_BOOK_CONSTRAINTS);
  }

  async add(book: Book): Promise<Result<Book>> {
    const inserted = await this.table.insert(pgliteBookMapperPersistence.toPgliteBookRecord(book));
    return inserted.ok ? ok(book) : inserted;
  }

  async markWithdrawn(id: string): Promise<Result<Book>> {
    const updated = await this.table.update(id, { status: "WITHDRAWN" }, PGLITE_BOOK_GUARDS.available);
    return updated.ok ? ok(pgliteBookMapperPersistence.toBook(updated.value)) : updated;
  }
}
