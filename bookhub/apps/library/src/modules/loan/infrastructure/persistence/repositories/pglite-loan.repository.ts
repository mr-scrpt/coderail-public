import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb, PgliteTable } from "@packages/persistence-pglite";
import type { Loan } from "../../../domain/loan.entity";
import type { LoanRepository } from "../../../application/ports/loan.repository";
import { PGLITE_LOAN_CONSTRAINTS, PGLITE_LOAN_GUARDS, PGLITE_LOAN_TABLE } from "../records/pglite-loan.record";
import { pgliteLoanMapperPersistence } from "../mappers/pglite-loan.mapper-persistence";

@Injectable()
export class PgliteLoanRepository implements LoanRepository {
  private readonly table: PgliteTable<typeof PGLITE_LOAN_TABLE>;

  constructor(@Inject(PGLITE_DB) pgliteDb: PgliteDb) {
    this.table = pgliteDb.table(PGLITE_LOAN_TABLE, PGLITE_LOAN_CONSTRAINTS);
  }

  async add(loan: Loan): Promise<Result<Loan>> {
    const inserted = await this.table.insert(pgliteLoanMapperPersistence.toPgliteLoanRecord(loan));
    return inserted.ok ? ok(loan) : inserted;
  }

  async markReturned(id: string): Promise<Result<Loan>> {
    const updated = await this.table.update(id, { status: "RETURNED" }, PGLITE_LOAN_GUARDS.active);
    return updated.ok ? ok(pgliteLoanMapperPersistence.toLoan(updated.value)) : updated;
  }

  async renew(id: string, currentDueAt: string, dueAt: string): Promise<Result<Loan>> {
    const updated = await this.table.update(id, { dueAt: new Date(dueAt) }, PGLITE_LOAN_GUARDS.activeWithDueAt(currentDueAt));
    return updated.ok ? ok(pgliteLoanMapperPersistence.toLoan(updated.value)) : updated;
  }
}
