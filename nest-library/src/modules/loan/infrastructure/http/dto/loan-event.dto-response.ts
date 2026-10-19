export interface LoanEventDtoResponse {
  id: string;
  loanId: string;
  kind: string;
  occurredAt: string;
}

export interface LoanEventPageDtoResponse {
  items: LoanEventDtoResponse[];
  nextPageToken: string;
  totalSize: number;
}
