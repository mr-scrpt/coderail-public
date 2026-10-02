import { Injectable } from "@nestjs/common";
import { Receipt } from "./receipt.entity";

@Injectable()
export class ReceiptRepository {
  private readonly items = new Map<string, Receipt>();

  async findAll(): Promise<Receipt[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Receipt | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Receipt): Promise<Receipt> {
    entity.total = entity.lines.reduce((sum, line) => sum + line.price, 0);
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Receipt): Promise<Receipt> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
