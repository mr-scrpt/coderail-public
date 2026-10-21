export interface LoanBookQueries {
  existsById(id: string): Promise<boolean>;
  existsAvailableById(id: string): Promise<boolean>;
}

export const LOAN_BOOK_QUERIES = Symbol("LoanBookQueries");
