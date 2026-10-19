import type { LoanEvent } from "../../../domain/loan-event.entity";
import type { LoanEventView } from "../../../application/queries/loan-event.view";
import type { MemoryLoanEventRecord } from "../records/memory-loan-event.record";

export const memoryLoanEventMapperPersistence = {
  toMemoryLoanEventRecord(loanEvent: LoanEvent): MemoryLoanEventRecord {
    return { id: loanEvent.id, loanId: loanEvent.loanId, kind: loanEvent.kind, occurredAt: loanEvent.occurredAt };
  },
  toLoanEventView(record: MemoryLoanEventRecord): LoanEventView {
    return { id: record.id, loanId: record.loanId, kind: record.kind, occurredAt: record.occurredAt };
  },
};
