import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb, PostgresTable } from "@packages/persistence-postgres";
import type { BookEvent } from "../../../domain/book-event.entity";
import type { BookEventRepository } from "../../../application/ports/book-event.repository";
import { POSTGRES_BOOK_EVENT_CONSTRAINTS, POSTGRES_BOOK_EVENT_TABLE } from "../records/postgres-book-event.record";
import { postgresBookEventMapperPersistence } from "../mappers/postgres-book-event.mapper-persistence";

@Injectable()
export class PostgresBookEventRepository implements BookEventRepository {
  private readonly table: PostgresTable<typeof POSTGRES_BOOK_EVENT_TABLE>;

  constructor(@Inject(POSTGRES_DB) postgresDb: PostgresDb) {
    this.table = postgresDb.table(POSTGRES_BOOK_EVENT_TABLE, POSTGRES_BOOK_EVENT_CONSTRAINTS);
  }

  async add(bookEvent: BookEvent): Promise<Result<BookEvent>> {
    const inserted = await this.table.insert(postgresBookEventMapperPersistence.toPostgresBookEventRecord(bookEvent));
    return inserted.ok ? ok(bookEvent) : inserted;
  }
}
