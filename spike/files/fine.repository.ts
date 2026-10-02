import { Injectable } from "@nestjs/common";
import { Fine } from "./fine.entity";

function formatFineAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

@Injectable()
export class FineRepository {
  private readonly items = new Map<string, Fine>();

  async findAll(): Promise<Fine[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Fine | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Fine): Promise<Fine> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Fine): Promise<Fine> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
