import { Injectable } from "@nestjs/common";
import { Author } from "./author.entity";

@Injectable()
export class AuthorRepository {
  private readonly items = new Map<string, Author>();

  async findById(id: string): Promise<Author | undefined> {
    return this.items.get(id);
  }

  async findAll(): Promise<Author[]> {
    return Array.from(this.items.values());
  }

  async update(entity: Author): Promise<Author> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async insert(entity: Author): Promise<Author> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
