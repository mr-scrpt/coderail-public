export interface BookEventDtoResponse {
  id: string;
  bookId: string;
  kind: string;
  occurredAt: string;
}

export interface BookEventPageDtoResponse {
  items: BookEventDtoResponse[];
  nextPageToken: string;
  totalSize: number;
}
