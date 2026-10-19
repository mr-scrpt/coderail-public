import type { Loan } from "../../../domain/loan.entity";
import type { LoanView } from "../../../application/queries/loan.view";
import type { MemoryLoanRecord } from "../records/memory-loan.record";

export const memoryLoanMapperPersistence = {
  toMemoryLoanRecord(loan: Loan): MemoryLoanRecord {
    return {
      id: loan.id,
      bookId: loan.bookId,
      memberId: loan.memberId,
      status: loan.status,
      issuedAt: loan.issuedAt,
      dueAt: loan.dueAt,
    };
  },
  toLoan(record: MemoryLoanRecord): Loan {
    return {
      id: record.id,
      bookId: record.bookId,
      memberId: record.memberId,
      status: record.status,
      issuedAt: record.issuedAt,
      dueAt: record.dueAt,
    };
  },
  toLoanView(record: MemoryLoanRecord): LoanView {
    return {
      id: record.id,
      bookId: record.bookId,
      memberId: record.memberId,
      status: record.status,
      issuedAt: record.issuedAt,
      dueAt: record.dueAt,
    };
  },
};
