import { Inject, Injectable } from "@nestjs/common";
import { ok } from "@packages/core";
import type { Result } from "@packages/core";
import { PGLITE_DB } from "@packages/persistence-pglite";
import type { PgliteDb, PgliteTable } from "@packages/persistence-pglite";
import type { LoanEvent } from "../../../domain/loan-event.entity";
import type { LoanEventRepository } from "../../../application/ports/loan-event.repository";
import { PGLITE_LOAN_EVENT_CONSTRAINTS, PGLITE_LOAN_EVENT_TABLE } from "../records/pglite-loan-event.record";
import { pgliteLoanEventMapperPersistence } from "../mappers/pglite-loan-event.mapper-persistence";

@Injectable()
export class PgliteLoanEventRepository implements LoanEventRepository {
  private readonly table: PgliteTable<typeof PGLITE_LOAN_EVENT_TABLE>;

  constructor(@Inject(PGLITE_DB) pgliteDb: PgliteDb) {
    this.table = pgliteDb.table(PGLITE_LOAN_EVENT_TABLE, PGLITE_LOAN_EVENT_CONSTRAINTS);
  }

  async add(loanEvent: LoanEvent): Promise<Result<LoanEvent>> {
    const inserted = await this.table.insert(pgliteLoanEventMapperPersistence.toPgliteLoanEventRecord(loanEvent));
    return inserted.ok ? ok(loanEvent) : inserted;
  }
}
