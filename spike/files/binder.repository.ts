import { Injectable } from "@nestjs/common";
import { Binder } from "./binder.entity";

@Injectable()
export class BinderRepository {
  private readonly items = new Map<string, Binder>();

  async findAll(): Promise<Binder[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Binder | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Binder): Promise<Binder> {
    const activeKeys = [...this.items.values()].filter((binder) => binder.active).map((binder) => binder.id);
    if (activeKeys.length >= 5) {
      this.items.delete(activeKeys[0]);
    }
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Binder): Promise<Binder> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
