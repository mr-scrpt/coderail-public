export interface BookApi {
  existsById(id: string): Promise<boolean>;
  existsAvailableById(id: string): Promise<boolean>;
}

export const BOOK_API = Symbol("BookApi");
