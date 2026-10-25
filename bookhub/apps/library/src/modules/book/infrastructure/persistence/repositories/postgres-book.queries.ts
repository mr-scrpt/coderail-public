import { Inject, Injectable } from "@nestjs/common";
import { and, asc, count, desc, eq, or, sql } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb } from "@packages/persistence-postgres";
import type { BookView } from "../../../application/queries/book.view";
import type { GetBookQuery } from "../../../application/queries/get-book.query";
import type { ListBooksQuery } from "../../../application/queries/list-books.query";
import type { BookQueries } from "../../../application/ports/book.queries";
import { POSTGRES_BOOK_TABLE } from "../records/postgres-book.record";
import { postgresBookMapperPersistence } from "../mappers/postgres-book.mapper-persistence";
import { POSTGRES_BOOK_SORT_COLUMNS } from "../constants/postgres-book.constant-sort-columns";

@Injectable()
export class PostgresBookQueries implements BookQueries {
  constructor(@Inject(POSTGRES_DB) private readonly postgresDb: PostgresDb) {}

  async getBook(query: GetBookQuery): Promise<BookView | undefined> {
    const [record] = await this.postgresDb.current().select().from(POSTGRES_BOOK_TABLE).where(eq(POSTGRES_BOOK_TABLE.id, query.id));
    return record ? postgresBookMapperPersistence.toBookView(record) : undefined;
  }

  async listBooks(query: ListBooksQuery): Promise<Result<Page<BookView>>> {
    const filter = and(
      query.author === undefined ? undefined : eq(POSTGRES_BOOK_TABLE.author, query.author),
      query.search === undefined
        ? undefined
        : or(
            sql`strpos(lower(${POSTGRES_BOOK_TABLE.title}), lower(${query.search})) > 0`,
            sql`strpos(lower(${POSTGRES_BOOK_TABLE.author}), lower(${query.search})) > 0`,
          ),
    );

    // Equal keys go in insertion order in either direction, like the stable sort of memory.
    const column = POSTGRES_BOOK_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.postgresDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.postgresDb.current().select({ total: count() }).from(POSTGRES_BOOK_TABLE).where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.postgresDb
            .current()
            .select()
            .from(POSTGRES_BOOK_TABLE)
            .where(filter)
            .orderBy(direction(column), asc(POSTGRES_BOOK_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => postgresBookMapperPersistence.toBookView(record),
    );
  }

  async existsById(id: string): Promise<boolean> {
    const found = await this.postgresDb
      .current()
      .select({ id: POSTGRES_BOOK_TABLE.id })
      .from(POSTGRES_BOOK_TABLE)
      .where(eq(POSTGRES_BOOK_TABLE.id, id));
    return found.length > 0;
  }

  async existsAvailableById(id: string): Promise<boolean> {
    const found = await this.postgresDb
      .current()
      .select({ id: POSTGRES_BOOK_TABLE.id })
      .from(POSTGRES_BOOK_TABLE)
      .where(and(eq(POSTGRES_BOOK_TABLE.id, id), eq(POSTGRES_BOOK_TABLE.status, "AVAILABLE")));
    return found.length > 0;
  }
}
