import { Inject, Injectable } from "@nestjs/common";
import { asc, count, desc, eq } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb } from "@packages/persistence-pglite";
import type { LoanEventView } from "../../../application/queries/loan-event.view";
import type { ListLoanEventsQuery } from "../../../application/queries/list-loan-events.query";
import type { LoanEventQueries } from "../../../application/ports/loan-event.queries";
import { PGLITE_LOAN_EVENT_TABLE } from "../records/pglite-loan-event.record";
import { pgliteLoanEventMapperPersistence } from "../mappers/pglite-loan-event.mapper-persistence";
import { PGLITE_LOAN_EVENT_SORT_COLUMNS } from "../constants/pglite-loan-event.constant-sort-columns";

@Injectable()
export class PgliteLoanEventQueries implements LoanEventQueries {
  constructor(@Inject(PGLITE_DB) private readonly pgliteDb: PgliteDb) {}

  async listLoanEvents(query: ListLoanEventsQuery): Promise<Result<Page<LoanEventView>>> {
    const filter = eq(PGLITE_LOAN_EVENT_TABLE.loanId, query.loanId);

    // Equal keys go in insertion order in the same direction as the key: in memory the index is multiplied by the direction.
    const column = PGLITE_LOAN_EVENT_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.pgliteDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.pgliteDb
            .current()
            .select({ total: count() })
            .from(PGLITE_LOAN_EVENT_TABLE)
            .where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.pgliteDb
            .current()
            .select()
            .from(PGLITE_LOAN_EVENT_TABLE)
            .where(filter)
            .orderBy(direction(column), direction(PGLITE_LOAN_EVENT_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => pgliteLoanEventMapperPersistence.toLoanEventView(record),
    );
  }
}
