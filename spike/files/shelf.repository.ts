import { Injectable } from "@nestjs/common";
import { Shelf } from "./shelf.entity";

export interface ShelfQuery {
  aisle: string;
}

@Injectable()
export class ShelfRepository {
  private readonly items = new Map<string, Shelf>();

  async findById(id: string): Promise<Shelf | undefined> {
    return this.items.get(id);
  }

  async findAll(): Promise<Shelf[]> {
    return Array.from(this.items.values());
  }

  async update(entity: Shelf): Promise<Shelf> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async insert(entity: Shelf): Promise<Shelf> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
