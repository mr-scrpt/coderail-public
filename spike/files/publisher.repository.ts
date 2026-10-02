import { Injectable } from "@nestjs/common";
import { Publisher } from "./publisher.entity";

type PublisherFilter = {
  country?: string;
};

@Injectable()
export class PublisherRepository {
  private readonly items = new Map<string, Publisher>();

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async update(entry: Publisher): Promise<Publisher> {
    this.items.set(entry.id, entry);
    return entry;
  }

  async findAll(filter?: PublisherFilter): Promise<Publisher[]> {
    const all = [...this.items.values()];
    return filter ? all.filter((publisher) => publisher.country === filter.country) : all;
  }

  async insert(entry: Publisher): Promise<Publisher> {
    this.items.set(entry.id, entry);
    return entry;
  }

  async findById(id: string): Promise<Publisher | undefined> {
    return this.items.get(id);
  }
}
