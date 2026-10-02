import { Injectable } from "@nestjs/common";
import { Memo } from "./memo.entity";
import { ConflictError } from "../shared/errors";

@Injectable()
export class MemoRepository {
  private readonly items = new Map<string, Memo>();

  async findAll(): Promise<Memo[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Memo | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Memo): Promise<Memo> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Memo): Promise<Memo> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    const memo = this.items.get(id);
    if (memo && memo.pinned) throw new ConflictError("pinned memo cannot be deleted");
    this.items.delete(id);
  }
}
