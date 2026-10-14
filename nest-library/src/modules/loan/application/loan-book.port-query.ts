export interface LoanBookPortQuery {
  existsById(id: string): Promise<boolean>;
}

export const LOAN_BOOK_PORT_QUERY = Symbol("LoanBookPortQuery");
