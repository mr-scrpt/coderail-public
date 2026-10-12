export const MEMORY_LOAN_TABLE = "loans";

export interface MemoryLoanRecord {
  id: string;
  bookId: string;
  memberId: string;
  issuedAt: string;
}
