import type { Loan } from "../../../domain/loan.entity";
import type { LoanView } from "../../../application/queries/loan.view";
import type { MemoryLoanRecord } from "../records/memory-loan.record";

export const memoryLoanMapperPersistence = {
  toMemoryLoanRecord(loan: Loan): MemoryLoanRecord {
    return { id: loan.id, bookId: loan.bookId, memberId: loan.memberId, issuedAt: loan.issuedAt };
  },
  toLoanView(record: MemoryLoanRecord): LoanView {
    return { id: record.id, bookId: record.bookId, memberId: record.memberId, issuedAt: record.issuedAt };
  },
};
