import { Injectable } from "@nestjs/common";
import { Stamp } from "./stamp.entity";

@Injectable()
export class StampRepository {
  private readonly items = new Map<string, Stamp>();

  findAll(): Stamp[] {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Stamp | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Stamp): Promise<Stamp> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Stamp): Promise<Stamp> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
