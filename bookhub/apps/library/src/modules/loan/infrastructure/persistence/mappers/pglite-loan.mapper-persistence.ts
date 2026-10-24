import type { PgliteInsertRow } from "@packages/persistence-pglite";
import type { Loan } from "../../../domain/loan.entity";
import type { LoanView } from "../../../application/queries/loan.view";
import type { PGLITE_LOAN_TABLE, PgliteLoanRecord } from "../records/pglite-loan.record";

export const pgliteLoanMapperPersistence = {
  toPgliteLoanRecord(loan: Loan): PgliteInsertRow<typeof PGLITE_LOAN_TABLE> {
    return {
      id: loan.id,
      bookId: loan.bookId,
      memberId: loan.memberId,
      status: loan.status,
      issuedAt: new Date(loan.issuedAt),
      dueAt: new Date(loan.dueAt),
    };
  },
  toLoan(record: PgliteLoanRecord): Loan {
    return {
      id: record.id,
      bookId: record.bookId,
      memberId: record.memberId,
      status: record.status,
      issuedAt: record.issuedAt.toISOString(),
      dueAt: record.dueAt.toISOString(),
    };
  },
  toLoanView(record: PgliteLoanRecord): LoanView {
    return {
      id: record.id,
      bookId: record.bookId,
      memberId: record.memberId,
      status: record.status,
      issuedAt: record.issuedAt.toISOString(),
      dueAt: record.dueAt.toISOString(),
    };
  },
};
