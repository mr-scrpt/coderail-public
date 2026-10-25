import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb, PostgresTable } from "@packages/persistence-postgres";
import type { Book } from "../../../domain/book.entity";
import type { BookRepository } from "../../../application/ports/book.repository";
import { POSTGRES_BOOK_CONSTRAINTS, POSTGRES_BOOK_GUARDS, POSTGRES_BOOK_TABLE } from "../records/postgres-book.record";
import { postgresBookMapperPersistence } from "../mappers/postgres-book.mapper-persistence";

@Injectable()
export class PostgresBookRepository implements BookRepository {
  private readonly table: PostgresTable<typeof POSTGRES_BOOK_TABLE>;

  constructor(@Inject(POSTGRES_DB) postgresDb: PostgresDb) {
    this.table = postgresDb.table(POSTGRES_BOOK_TABLE, POSTGRES_BOOK_CONSTRAINTS);
  }

  async add(book: Book): Promise<Result<Book>> {
    const inserted = await this.table.insert(postgresBookMapperPersistence.toPostgresBookRecord(book));
    return inserted.ok ? ok(book) : inserted;
  }

  async markWithdrawn(id: string): Promise<Result<Book>> {
    const updated = await this.table.update(id, { status: "WITHDRAWN" }, POSTGRES_BOOK_GUARDS.available);
    return updated.ok ? ok(postgresBookMapperPersistence.toBook(updated.value)) : updated;
  }
}
