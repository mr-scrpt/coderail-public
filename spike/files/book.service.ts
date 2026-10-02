import { Injectable } from "@nestjs/common";
import { BookRepository } from "./book.repository";
import { Book } from "./book.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class BookService {
  constructor(private readonly bookRepository: BookRepository) {}

  async findAll(): Promise<Book[]> {
    return this.bookRepository.findAll();
  }

  async findById(id: string): Promise<Book> {
    const book = await this.bookRepository.findById(id);
    if (!book) throw new NotFoundError('book');
    return book;
  }

  async create(data: Book): Promise<Book> {
    return this.bookRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const book = await this.bookRepository.findById(id);
    if (!book) throw new NotFoundError('book');
    await this.bookRepository.delete(id);
  }
}
