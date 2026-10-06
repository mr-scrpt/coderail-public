import { Injectable } from "@nestjs/common";
import type { Book } from "../domain/book.entity";
import type { InsertBookResult } from "./insert-book.repo-result";
import type { FindBookByIdResult } from "./find-book-by-id.repo-result";

@Injectable()
export class BookRepository {
  private readonly items = new Map<string, Book>();

  async insert(book: Book): Promise<InsertBookResult> {
    this.items.set(book.id, book);
    return book;
  }

  async findById(id: string): Promise<FindBookByIdResult> {
    return this.items.get(id);
  }
}
