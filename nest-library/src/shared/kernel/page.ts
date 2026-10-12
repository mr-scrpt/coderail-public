export interface Page<T> {
  items: T[];
  nextPageToken: string;
  totalSize: number;
}

export interface PageRequest {
  pageSize: number;
  pageToken: string;
  skip: number;
}
