import { Injectable } from "@nestjs/common";
import { AuthorRepository } from "./author.repository";
import { Author } from "./author.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class AuthorService {
  constructor(private readonly authorRepository: AuthorRepository) {}

  async findAll(): Promise<Author[]> {
    return this.authorRepository.findAll();
  }

  async findById(id: string): Promise<Author> {
    const author = await this.authorRepository.findById(id);
    if (!author) throw new NotFoundError('author');
    return author;
  }

  async create(data: Author): Promise<Author> {
    return this.authorRepository.insert(data);
  }
}
