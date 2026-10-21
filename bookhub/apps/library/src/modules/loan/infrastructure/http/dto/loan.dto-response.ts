export interface LoanDtoResponse {
  id: string;
  bookId: string;
  memberId: string;
  status: string;
  issuedAt: string;
  dueAt: string;
}

export interface LoanPageDtoResponse {
  items: LoanDtoResponse[];
  nextPageToken: string;
  totalSize: number;
}
