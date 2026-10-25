import { Inject, Injectable } from "@nestjs/common";
import { asc, count, desc, eq } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb } from "@packages/persistence-postgres";
import type { BookEventView } from "../../../application/queries/book-event.view";
import type { ListBookEventsQuery } from "../../../application/queries/list-book-events.query";
import type { BookEventQueries } from "../../../application/ports/book-event.queries";
import { POSTGRES_BOOK_EVENT_TABLE } from "../records/postgres-book-event.record";
import { postgresBookEventMapperPersistence } from "../mappers/postgres-book-event.mapper-persistence";
import { POSTGRES_BOOK_EVENT_SORT_COLUMNS } from "../constants/postgres-book-event.constant-sort-columns";

@Injectable()
export class PostgresBookEventQueries implements BookEventQueries {
  constructor(@Inject(POSTGRES_DB) private readonly postgresDb: PostgresDb) {}

  async listBookEvents(query: ListBookEventsQuery): Promise<Result<Page<BookEventView>>> {
    const filter = eq(POSTGRES_BOOK_EVENT_TABLE.bookId, query.bookId);

    // Equal keys go in insertion order in the same direction as the key: in memory the index is multiplied by the direction.
    const column = POSTGRES_BOOK_EVENT_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.postgresDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.postgresDb
            .current()
            .select({ total: count() })
            .from(POSTGRES_BOOK_EVENT_TABLE)
            .where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.postgresDb
            .current()
            .select()
            .from(POSTGRES_BOOK_EVENT_TABLE)
            .where(filter)
            .orderBy(direction(column), direction(POSTGRES_BOOK_EVENT_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => postgresBookEventMapperPersistence.toBookEventView(record),
    );
  }
}
