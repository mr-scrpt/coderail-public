import { Injectable } from "@nestjs/common";
import { Refund } from "./refund.entity";

@Injectable()
export class RefundRepository {
  private readonly items = new Map<string, Refund>();

  async findAll(): Promise<Refund[]> {
    return [...this.items.values()];
  }

  findById(id: string): Refund | null {
    return this.items.get(id) ?? null;
  }

  async insert(entity: Refund): Promise<Refund> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Refund): Promise<Refund> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
