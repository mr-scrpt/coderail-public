import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { POSTGRES_DB } from "@packages/persistence-postgres";
import type { PostgresDb, PostgresTable } from "@packages/persistence-postgres";
import type { Loan } from "../../../domain/loan.entity";
import type { LoanRepository } from "../../../application/ports/loan.repository";
import { POSTGRES_LOAN_CONSTRAINTS, POSTGRES_LOAN_GUARDS, POSTGRES_LOAN_TABLE } from "../records/postgres-loan.record";
import { postgresLoanMapperPersistence } from "../mappers/postgres-loan.mapper-persistence";

@Injectable()
export class PostgresLoanRepository implements LoanRepository {
  private readonly table: PostgresTable<typeof POSTGRES_LOAN_TABLE>;

  constructor(@Inject(POSTGRES_DB) postgresDb: PostgresDb) {
    this.table = postgresDb.table(POSTGRES_LOAN_TABLE, POSTGRES_LOAN_CONSTRAINTS);
  }

  async add(loan: Loan): Promise<Result<Loan>> {
    const inserted = await this.table.insert(postgresLoanMapperPersistence.toPostgresLoanRecord(loan));
    return inserted.ok ? ok(loan) : inserted;
  }

  async markReturned(id: string): Promise<Result<Loan>> {
    const updated = await this.table.update(id, { status: "RETURNED" }, POSTGRES_LOAN_GUARDS.active);
    return updated.ok ? ok(postgresLoanMapperPersistence.toLoan(updated.value)) : updated;
  }

  async renew(id: string, currentDueAt: string, dueAt: string): Promise<Result<Loan>> {
    const updated = await this.table.update(id, { dueAt: new Date(dueAt) }, POSTGRES_LOAN_GUARDS.activeWithDueAt(currentDueAt));
    return updated.ok ? ok(postgresLoanMapperPersistence.toLoan(updated.value)) : updated;
  }
}
