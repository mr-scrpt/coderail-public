import type { LoanEvent } from "../../../domain/loan-event.entity";
import type { MemoryLoanEventRecord } from "../records/memory-loan-event.record";

export const memoryLoanEventMapperPersistence = {
  toMemoryLoanEventRecord(loanEvent: LoanEvent): MemoryLoanEventRecord {
    return { id: loanEvent.id, loanId: loanEvent.loanId, kind: loanEvent.kind, occurredAt: loanEvent.occurredAt };
  },
};
