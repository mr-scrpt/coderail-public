import { Inject, Injectable } from "@nestjs/common";
import { and, asc, count, desc, eq } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb } from "@packages/persistence-postgres";
import type { LoanView } from "../../../application/queries/loan.view";
import type { GetLoanQuery } from "../../../application/queries/get-loan.query";
import type { ListLoansQuery } from "../../../application/queries/list-loans.query";
import type { LoanQueries } from "../../../application/ports/loan.queries";
import { POSTGRES_LOAN_TABLE } from "../records/postgres-loan.record";
import { postgresLoanMapperPersistence } from "../mappers/postgres-loan.mapper-persistence";
import { POSTGRES_LOAN_SORT_COLUMNS } from "../constants/postgres-loan.constant-sort-columns";

@Injectable()
export class PostgresLoanQueries implements LoanQueries {
  constructor(@Inject(POSTGRES_DB) private readonly postgresDb: PostgresDb) {}

  async getLoan(query: GetLoanQuery): Promise<LoanView | undefined> {
    const [record] = await this.postgresDb.current().select().from(POSTGRES_LOAN_TABLE).where(eq(POSTGRES_LOAN_TABLE.id, query.id));
    return record ? postgresLoanMapperPersistence.toLoanView(record) : undefined;
  }

  async listLoans(query: ListLoansQuery): Promise<Result<Page<LoanView>>> {
    const filter = and(
      query.bookId === undefined ? undefined : eq(POSTGRES_LOAN_TABLE.bookId, query.bookId),
      query.memberId === undefined ? undefined : eq(POSTGRES_LOAN_TABLE.memberId, query.memberId),
    );

    // Equal keys go in insertion order in either direction, like the stable sort of memory.
    const column = POSTGRES_LOAN_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.postgresDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.postgresDb.current().select({ total: count() }).from(POSTGRES_LOAN_TABLE).where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.postgresDb
            .current()
            .select()
            .from(POSTGRES_LOAN_TABLE)
            .where(filter)
            .orderBy(direction(column), asc(POSTGRES_LOAN_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => postgresLoanMapperPersistence.toLoanView(record),
    );
  }

  async existsById(id: string): Promise<boolean> {
    const found = await this.postgresDb
      .current()
      .select({ id: POSTGRES_LOAN_TABLE.id })
      .from(POSTGRES_LOAN_TABLE)
      .where(eq(POSTGRES_LOAN_TABLE.id, id));
    return found.length > 0;
  }

  async existsActiveByBookId(bookId: string): Promise<boolean> {
    const found = await this.postgresDb
      .current()
      .select({ id: POSTGRES_LOAN_TABLE.id })
      .from(POSTGRES_LOAN_TABLE)
      .where(and(eq(POSTGRES_LOAN_TABLE.bookId, bookId), eq(POSTGRES_LOAN_TABLE.status, "ACTIVE")));
    return found.length > 0;
  }
}
