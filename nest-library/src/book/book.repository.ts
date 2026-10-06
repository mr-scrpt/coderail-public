import { Injectable } from "@nestjs/common";
import type { Book } from "./book.entity";
import type { InsertBookResult } from "./insert-book.repo-result";

@Injectable()
export class BookRepository {
  private readonly items = new Map<string, Book>();

  async insert(book: Book): Promise<InsertBookResult> {
    this.items.set(book.id, book);
    return book;
  }
}
