import type { Loan } from "../../domain/loan.entity";
import type { MemoryLoanRecord } from "./memory-loan.record";

export const memoryLoanMapperPersistence = {
  toMemoryLoanRecord(loan: Loan): MemoryLoanRecord {
    return { id: loan.id, bookId: loan.bookId, memberId: loan.memberId, issuedAt: loan.issuedAt };
  },
  toLoan(record: MemoryLoanRecord): Loan {
    return { id: record.id, bookId: record.bookId, memberId: record.memberId, issuedAt: record.issuedAt };
  },
};
