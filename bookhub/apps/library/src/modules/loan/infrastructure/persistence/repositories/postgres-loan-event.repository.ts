import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb, PostgresTable } from "@packages/persistence-postgres";
import type { LoanEvent } from "../../../domain/loan-event.entity";
import type { LoanEventRepository } from "../../../application/ports/loan-event.repository";
import { POSTGRES_LOAN_EVENT_CONSTRAINTS, POSTGRES_LOAN_EVENT_TABLE } from "../records/postgres-loan-event.record";
import { postgresLoanEventMapperPersistence } from "../mappers/postgres-loan-event.mapper-persistence";

@Injectable()
export class PostgresLoanEventRepository implements LoanEventRepository {
  private readonly table: PostgresTable<typeof POSTGRES_LOAN_EVENT_TABLE>;

  constructor(@Inject(POSTGRES_DB) postgresDb: PostgresDb) {
    this.table = postgresDb.table(POSTGRES_LOAN_EVENT_TABLE, POSTGRES_LOAN_EVENT_CONSTRAINTS);
  }

  async add(loanEvent: LoanEvent): Promise<Result<LoanEvent>> {
    const inserted = await this.table.insert(postgresLoanEventMapperPersistence.toPostgresLoanEventRecord(loanEvent));
    return inserted.ok ? ok(loanEvent) : inserted;
  }
}
