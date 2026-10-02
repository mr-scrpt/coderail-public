import { Injectable } from "@nestjs/common";
import { Slip } from "./slip.entity";

@Injectable()
export class SlipRepository {
  private readonly items = new Map<string, Slip>();

  async findAll(): Promise<Slip[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Slip | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Slip): Promise<Slip> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
