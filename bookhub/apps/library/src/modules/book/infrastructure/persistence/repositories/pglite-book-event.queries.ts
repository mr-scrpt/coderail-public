import { Inject, Injectable } from "@nestjs/common";
import { asc, count, desc, eq } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb } from "@packages/persistence-pglite";
import type { BookEventView } from "../../../application/queries/book-event.view";
import type { ListBookEventsQuery } from "../../../application/queries/list-book-events.query";
import type { BookEventQueries } from "../../../application/ports/book-event.queries";
import { PGLITE_BOOK_EVENT_TABLE } from "../records/pglite-book-event.record";
import { pgliteBookEventMapperPersistence } from "../mappers/pglite-book-event.mapper-persistence";
import { PGLITE_BOOK_EVENT_SORT_COLUMNS } from "../constants/pglite-book-event.constant-sort-columns";

@Injectable()
export class PgliteBookEventQueries implements BookEventQueries {
  constructor(@Inject(PGLITE_DB) private readonly pgliteDb: PgliteDb) {}

  async listBookEvents(query: ListBookEventsQuery): Promise<Result<Page<BookEventView>>> {
    const filter = eq(PGLITE_BOOK_EVENT_TABLE.bookId, query.bookId);

    // Equal keys go in insertion order in the same direction as the key: in memory the index is multiplied by the direction.
    const column = PGLITE_BOOK_EVENT_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.pgliteDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.pgliteDb
            .current()
            .select({ total: count() })
            .from(PGLITE_BOOK_EVENT_TABLE)
            .where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.pgliteDb
            .current()
            .select()
            .from(PGLITE_BOOK_EVENT_TABLE)
            .where(filter)
            .orderBy(direction(column), direction(PGLITE_BOOK_EVENT_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => pgliteBookEventMapperPersistence.toBookEventView(record),
    );
  }
}
