import { Injectable } from "@nestjs/common";
import { Aisle } from "./aisle.entity";
import { NotFoundError, ConflictError } from "../shared/errors";

@Injectable()
export class AisleRepository {
  private readonly items = new Map<string, Aisle>();

  async findAll(): Promise<Aisle[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Aisle | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Aisle): Promise<Aisle> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Aisle): Promise<Aisle> {
    if (!this.items.has(entity.id)) throw new NotFoundError("aisle");
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findRecent(): Promise<Aisle[]> {
    return [...this.items.values()].slice(-5);
  }
}
