import { Injectable } from "@nestjs/common";
import { Copy } from "./copy.entity";

@Injectable()
export class CopyRepository {
  private readonly items = new Map<string, Copy>();

  async findAll(): Promise<Copy[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Copy | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Copy): Promise<Copy> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Copy): Promise<Copy> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findByShelf(shelfId: string): Promise<Copy[]> {
    return [...this.items.values()].filter((copy) => copy.shelfId === shelfId);
  }

  async findAvailable(): Promise<Copy[]> {
    return [...this.items.values()].filter((copy) => this.isAvailableCopy(copy));
  }

  private isAvailableCopy(copy: Copy): boolean {
    return copy.status === "available";
  }
}
