export interface LoanBookPortQuery {
  exists(bookId: string): Promise<boolean>;
}

export const LOAN_BOOK_PORT_QUERY = Symbol("LoanBookPortQuery");
