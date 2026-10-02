import { Injectable } from "@nestjs/common";
import { Badge } from "./badge.entity";

@Injectable()
export class BadgeRepository {
  private readonly items = new Map<string, Badge>();

  async findAll(): Promise<Badge[]> {
    return [...this.items.values()];
  }

  async insert(entity: Badge): Promise<Badge> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Badge): Promise<Badge> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findByStatus(status: string): Promise<Badge[]> {
    return [...this.items.values()].filter((badge) => badge.status === status);
  }
}
