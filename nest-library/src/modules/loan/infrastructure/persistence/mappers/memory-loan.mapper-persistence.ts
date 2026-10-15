import type { Loan } from "../../../domain/loan.entity";
import type { MemoryLoanRecord } from "../records/memory-loan.record";

export const memoryLoanMapperPersistence = {
  toMemoryLoanRecord(loan: Loan): MemoryLoanRecord {
    return { id: loan.id, bookId: loan.bookId, memberId: loan.memberId, issuedAt: loan.issuedAt };
  },
};
