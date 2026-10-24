import type { PgliteInsertRow } from "@packages/persistence-pglite";
import type { LoanEvent } from "../../../domain/loan-event.entity";
import type { LoanEventView } from "../../../application/queries/loan-event.view";
import type { PGLITE_LOAN_EVENT_TABLE, PgliteLoanEventRecord } from "../records/pglite-loan-event.record";

export const pgliteLoanEventMapperPersistence = {
  toPgliteLoanEventRecord(loanEvent: LoanEvent): PgliteInsertRow<typeof PGLITE_LOAN_EVENT_TABLE> {
    return { id: loanEvent.id, loanId: loanEvent.loanId, kind: loanEvent.kind, occurredAt: new Date(loanEvent.occurredAt) };
  },
  toLoanEventView(record: PgliteLoanEventRecord): LoanEventView {
    return { id: record.id, loanId: record.loanId, kind: record.kind, occurredAt: record.occurredAt.toISOString() };
  },
};
