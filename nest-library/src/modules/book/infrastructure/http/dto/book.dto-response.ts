export interface BookDtoResponse {
  id: string;
  title: string;
  author: string;
  status: string;
}

export interface BookPageDtoResponse {
  items: BookDtoResponse[];
  nextPageToken: string;
  totalSize: number;
}
