export interface LoanDtoResponse {
  id: string;
  bookId: string;
  memberId: string;
  issuedAt: string;
}

export interface LoanPageDtoResponse {
  items: LoanDtoResponse[];
  nextPageToken: string;
  totalSize: number;
}
