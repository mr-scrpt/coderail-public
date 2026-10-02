import { Injectable } from "@nestjs/common";
import { Waiver } from "./waiver.entity";

@Injectable()
export class WaiverRepository {
  private readonly items = new Map<string, Waiver>();

  async findAll(): Promise<Waiver[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Waiver> {
    const waiver = this.items.get(id);
    return waiver ?? ({ id, label: "unknown" } as Waiver);
  }

  async insert(entity: Waiver): Promise<Waiver> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Waiver): Promise<Waiver> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
