import { Injectable } from "@nestjs/common";
import { Renewal } from "./renewal.entity";

@Injectable()
export class RenewalRepository {
  private readonly items = new Map<string, Renewal>(); // keyed by renewal id

  async findAll(): Promise<Renewal[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Renewal | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Renewal): Promise<Renewal> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Renewal): Promise<Renewal> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
