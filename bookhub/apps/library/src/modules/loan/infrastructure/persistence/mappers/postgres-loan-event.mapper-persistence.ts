import type { PostgresInsertRow } from "@packages/persistence-postgres";
import type { LoanEvent } from "../../../domain/loan-event.entity";
import type { LoanEventView } from "../../../application/queries/loan-event.view";
import type { POSTGRES_LOAN_EVENT_TABLE, PostgresLoanEventRecord } from "../records/postgres-loan-event.record";

export const postgresLoanEventMapperPersistence = {
  toPostgresLoanEventRecord(loanEvent: LoanEvent): PostgresInsertRow<typeof POSTGRES_LOAN_EVENT_TABLE> {
    return { id: loanEvent.id, loanId: loanEvent.loanId, kind: loanEvent.kind, occurredAt: new Date(loanEvent.occurredAt) };
  },
  toLoanEventView(record: PostgresLoanEventRecord): LoanEventView {
    return { id: record.id, loanId: record.loanId, kind: record.kind, occurredAt: record.occurredAt.toISOString() };
  },
};
