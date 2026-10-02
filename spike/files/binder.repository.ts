import { Injectable } from "@nestjs/common";
import { Binder } from "./binder.entity";
import { ConflictError } from "../shared/errors";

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
    const activeCount = [...this.items.values()].filter((binder) => binder.active).length;
    if (activeCount >= 5) throw new ConflictError("active binder limit reached");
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
