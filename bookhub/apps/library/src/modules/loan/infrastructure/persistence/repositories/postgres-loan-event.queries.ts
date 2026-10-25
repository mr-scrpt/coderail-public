import { Inject, Injectable } from "@nestjs/common";
import { asc, count, desc, eq } from "drizzle-orm";
import type { Result, Page } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb } from "@packages/persistence-postgres";
import type { LoanEventView } from "../../../application/queries/loan-event.view";
import type { ListLoanEventsQuery } from "../../../application/queries/list-loan-events.query";
import type { LoanEventQueries } from "../../../application/ports/loan-event.queries";
import { POSTGRES_LOAN_EVENT_TABLE } from "../records/postgres-loan-event.record";
import { postgresLoanEventMapperPersistence } from "../mappers/postgres-loan-event.mapper-persistence";
import { POSTGRES_LOAN_EVENT_SORT_COLUMNS } from "../constants/postgres-loan-event.constant-sort-columns";

@Injectable()
export class PostgresLoanEventQueries implements LoanEventQueries {
  constructor(@Inject(POSTGRES_DB) private readonly postgresDb: PostgresDb) {}

  async listLoanEvents(query: ListLoanEventsQuery): Promise<Result<Page<LoanEventView>>> {
    const filter = eq(POSTGRES_LOAN_EVENT_TABLE.loanId, query.loanId);

    // Equal keys go in insertion order in the same direction as the key: in memory the index is multiplied by the direction.
    const column = POSTGRES_LOAN_EVENT_SORT_COLUMNS[query.sort.key];
    const direction = query.sort.direction === "asc" ? asc : desc;

    return this.postgresDb.readPage(
      query.page,
      {
        count: async () => {
          const [counted] = await this.postgresDb
            .current()
            .select({ total: count() })
            .from(POSTGRES_LOAN_EVENT_TABLE)
            .where(filter);
          return counted?.total ?? 0;
        },
        rows: (limit, offset) =>
          this.postgresDb
            .current()
            .select()
            .from(POSTGRES_LOAN_EVENT_TABLE)
            .where(filter)
            .orderBy(direction(column), direction(POSTGRES_LOAN_EVENT_TABLE.seq))
            .limit(limit)
            .offset(offset),
      },
      (record) => postgresLoanEventMapperPersistence.toLoanEventView(record),
    );
  }
}
