import { Injectable } from "@nestjs/common";
import { Tag } from "./tag.entity";

@Injectable()
export class TagRepository {
  private readonly items: Tag[] = [];

  async insert(record: Tag): Promise<Tag> {
    this.items.push(record);
    return record;
  }

  async delete(id: string): Promise<void> {
    const index = this.items.findIndex((tag) => tag.id === id);
    if (index >= 0) this.items.splice(index, 1);
  }

  async findAll(): Promise<Tag[]> {
    return [...this.items];
  }

  async findById(id: string): Promise<Tag | undefined> {
    return this.items.find((tag) => tag.id === id);
  }

  async update(record: Tag): Promise<Tag> {
    const index = this.items.findIndex((tag) => tag.id === record.id);
    if (index >= 0) this.items[index] = record;
    return record;
  }
}
