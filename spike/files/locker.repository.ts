import { Injectable } from "@nestjs/common";
import { Locker } from "./locker.entity";

// Lockers are assigned to members for short-term storage.

@Injectable()
export class LockerRepository {
  private readonly items = new Map<string, Locker>();

  async findAll(): Promise<Locker[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Locker | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Locker): Promise<Locker> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Locker): Promise<Locker> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
