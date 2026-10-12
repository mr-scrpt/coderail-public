export interface ListBooksDtoRequest {
  author: string | undefined;
  search: string | undefined;
  sort: string | undefined;
  direction: string | undefined;
  offset: string | undefined;
  size: string | undefined;
}
