import { Injectable } from "@nestjs/common";
import { Patron } from "./patron.entity";

@Injectable()
export class PatronRepository {
  private items = new Map<string, Patron>();

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async update(entry: Patron): Promise<Patron> {
    this.items.set(entry.id, entry);
    return entry;
  }

  async findAll(): Promise<Patron[]> {
    return [...this.items.values()];
  }

  async insert(entry: Patron): Promise<Patron> {
    this.items.set(entry.id, entry);
    return entry;
  }

  async findById(id: string): Promise<Patron | undefined> {
    return this.items.get(id);
  }
}
