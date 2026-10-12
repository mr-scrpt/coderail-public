export interface BookDtoResponse {
  id: string;
  title: string;
  author: string;
}

export interface BookPageDtoResponse {
  items: BookDtoResponse[];
  total: number;
}
