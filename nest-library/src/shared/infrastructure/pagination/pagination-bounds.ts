export const PAGINATION = { maxPageSize: 100 } as const;

export interface PageBounds {
  readonly maxPageSize: number;
}
