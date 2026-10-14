export interface LoanPortQuery {
  existsByBookId(bookId: string): Promise<boolean>;
}

export const LOAN_PORT_QUERY = Symbol("LoanPortQuery");
