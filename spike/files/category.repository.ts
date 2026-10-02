import { Injectable } from "@nestjs/common";
import { Category } from "./category.entity";

@Injectable()
export class CategoryRepository {
  private readonly records = new Map<string, Category>();

  async update(item: Category): Promise<Category> {
    this.records.set(item.id, item);
    return item;
  }

  async insert(item: Category): Promise<Category> {
    this.records.set(item.id, item);
    return item;
  }

  async findById(id: string): Promise<Category | undefined> {
    return this.records.get(id);
  }

  async delete(id: string): Promise<void> {
    this.records.delete(id);
  }

  async findAll(): Promise<Category[]> {
    return [...this.records.values()];
  }
}
