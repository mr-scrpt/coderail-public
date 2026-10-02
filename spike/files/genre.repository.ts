import { Injectable } from "@nestjs/common";
import { Genre } from "./genre.entity";

export const DEFAULT_GENRE_LIMIT = 50;

@Injectable()
export class GenreRepository {
  private readonly items = new Map<string, Genre>();

  async update(item: Genre): Promise<Genre> {
    this.items.set(item.id, item);
    return item;
  }

  async insert(item: Genre): Promise<Genre> {
    this.items.set(item.id, item);
    return item;
  }

  async findById(id: string): Promise<Genre | undefined> {
    return this.items.get(id);
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findAll(): Promise<Genre[]> {
    return [...this.items.values()];
  }
}
