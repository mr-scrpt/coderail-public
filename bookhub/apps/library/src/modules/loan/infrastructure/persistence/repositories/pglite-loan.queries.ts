import { Inject, Injectable } from "@nestjs/common";
import { and, asc, count, desc, eq } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb } from "@packages/persistence-pglite";
import type { LoanView } from "../../../application/queries/loan.view";
import type { GetLoanQuery } from "../../../application/queries/get-loan.query";
import type { ListLoansQuery } from "../../../application/queries/list-loans.query";
import type { LoanQueries } from "../../../application/ports/loan.queries";
import { PGLITE_LOAN_TABLE } from "../records/pglite-loan.record";
import { pgliteLoanMapperPersistence } from "../mappers/pglite-loan.mapper-persistence";
import { PGLITE_LOAN_SORT_COLUMNS } from "../constants/pglite-loan.constant-sort-columns";

@Injectable()
export class PgliteLoanQueries implements LoanQueries {
  constructor(@Inject(PGLITE_DB) private readonly pgliteDb: PgliteDb) {}

  async getLoan(query: GetLoanQuery): Promise<LoanView | undefined> {
    const [record] = await this.pgliteDb.current().select().from(PGLITE_LOAN_TABLE).where(eq(PGLITE_LOAN_TABLE.id, query.id));
    return record ? pgliteLoanMapperPersistence.toLoanView(record) : undefined;
  }

  async listLoans(query: ListLoansQuery): Promise<Result<Page<LoanView>>> {
    const filter = and(
      query.bookId === undefined ? undefined : eq(PGLITE_LOAN_TABLE.bookId, query.bookId),
      query.memberId === undefined ? undefined : eq(PGLITE_LOAN_TABLE.memberId, query.memberId),
    );

    // Equal keys go in insertion order in either direction, like the stable sort of memory.
    const column = PGLITE_LOAN_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.pgliteDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.pgliteDb.current().select({ total: count() }).from(PGLITE_LOAN_TABLE).where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.pgliteDb
            .current()
            .select()
            .from(PGLITE_LOAN_TABLE)
            .where(filter)
            .orderBy(direction(column), asc(PGLITE_LOAN_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => pgliteLoanMapperPersistence.toLoanView(record),
    );
  }

  async existsById(id: string): Promise<boolean> {
    const found = await this.pgliteDb
      .current()
      .select({ id: PGLITE_LOAN_TABLE.id })
      .from(PGLITE_LOAN_TABLE)
      .where(eq(PGLITE_LOAN_TABLE.id, id));
    return found.length > 0;
  }

  async existsActiveByBookId(bookId: string): Promise<boolean> {
    const found = await this.pgliteDb
      .current()
      .select({ id: PGLITE_LOAN_TABLE.id })
      .from(PGLITE_LOAN_TABLE)
      .where(and(eq(PGLITE_LOAN_TABLE.bookId, bookId), eq(PGLITE_LOAN_TABLE.status, "ACTIVE")));
    return found.length > 0;
  }
}
