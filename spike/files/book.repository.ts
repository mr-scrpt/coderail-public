import { Injectable } from "@nestjs/common";
import { Book } from "./book.entity";

@Injectable()
export class BookRepository {
  private readonly items = new Map<string, Book>();

  async findAll(): Promise<Book[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Book | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Book): Promise<Book> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Book): Promise<Book> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
