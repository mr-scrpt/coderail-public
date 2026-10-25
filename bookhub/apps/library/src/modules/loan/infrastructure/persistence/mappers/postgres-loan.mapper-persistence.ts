import type { PostgresInsertRow } from "@packages/persistence-postgres";
import type { Loan } from "../../../domain/loan.entity";
import type { LoanView } from "../../../application/queries/loan.view";
import type { POSTGRES_LOAN_TABLE, PostgresLoanRecord } from "../records/postgres-loan.record";

export const postgresLoanMapperPersistence = {
  toPostgresLoanRecord(loan: Loan): PostgresInsertRow<typeof POSTGRES_LOAN_TABLE> {
    return {
      id: loan.id,
      bookId: loan.bookId,
      memberId: loan.memberId,
      status: loan.status,
      issuedAt: new Date(loan.issuedAt),
      dueAt: new Date(loan.dueAt),
    };
  },
  toLoan(record: PostgresLoanRecord): Loan {
    return {
      id: record.id,
      bookId: record.bookId,
      memberId: record.memberId,
      status: record.status,
      issuedAt: record.issuedAt.toISOString(),
      dueAt: record.dueAt.toISOString(),
    };
  },
  toLoanView(record: PostgresLoanRecord): LoanView {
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
