import { Inject, Injectable } from "@nestjs/common";
import { and, asc, count, desc, eq, or, sql } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb } from "@packages/persistence-pglite";
import type { BookView } from "../../../application/queries/book.view";
import type { GetBookQuery } from "../../../application/queries/get-book.query";
import type { ListBooksQuery } from "../../../application/queries/list-books.query";
import type { BookQueries } from "../../../application/ports/book.queries";
import { PGLITE_BOOK_TABLE } from "../records/pglite-book.record";
import { pgliteBookMapperPersistence } from "../mappers/pglite-book.mapper-persistence";
import { PGLITE_BOOK_SORT_COLUMNS } from "../constants/pglite-book.constant-sort-columns";

@Injectable()
export class PgliteBookQueries implements BookQueries {
  constructor(@Inject(PGLITE_DB) private readonly pgliteDb: PgliteDb) {}

  async getBook(query: GetBookQuery): Promise<BookView | undefined> {
    const [record] = await this.pgliteDb.current().select().from(PGLITE_BOOK_TABLE).where(eq(PGLITE_BOOK_TABLE.id, query.id));
    return record ? pgliteBookMapperPersistence.toBookView(record) : undefined;
  }

  async listBooks(query: ListBooksQuery): Promise<Result<Page<BookView>>> {
    const filter = and(
      query.author === undefined ? undefined : eq(PGLITE_BOOK_TABLE.author, query.author),
      query.search === undefined
        ? undefined
        : or(
            sql`strpos(lower(${PGLITE_BOOK_TABLE.title}), lower(${query.search})) > 0`,
            sql`strpos(lower(${PGLITE_BOOK_TABLE.author}), lower(${query.search})) > 0`,
          ),
    );

    // Equal keys go in insertion order in either direction, like the stable sort of memory.
    const column = PGLITE_BOOK_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.pgliteDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.pgliteDb.current().select({ total: count() }).from(PGLITE_BOOK_TABLE).where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.pgliteDb
            .current()
            .select()
            .from(PGLITE_BOOK_TABLE)
            .where(filter)
            .orderBy(direction(column), asc(PGLITE_BOOK_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => pgliteBookMapperPersistence.toBookView(record),
    );
  }

  async existsById(id: string): Promise<boolean> {
    const found = await this.pgliteDb
      .current()
      .select({ id: PGLITE_BOOK_TABLE.id })
      .from(PGLITE_BOOK_TABLE)
      .where(eq(PGLITE_BOOK_TABLE.id, id));
    return found.length > 0;
  }

  async existsAvailableById(id: string): Promise<boolean> {
    const found = await this.pgliteDb
      .current()
      .select({ id: PGLITE_BOOK_TABLE.id })
      .from(PGLITE_BOOK_TABLE)
      .where(and(eq(PGLITE_BOOK_TABLE.id, id), eq(PGLITE_BOOK_TABLE.status, "AVAILABLE")));
    return found.length > 0;
  }
}
