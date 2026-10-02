import { Injectable } from "@nestjs/common";
import { Queue } from "./queue.entity";

@Injectable()
export class QueueRepository {
  private readonly items = new Map<string, Queue>();

  async findAll(): Promise<Queue[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Queue | undefined> {
    // Queues are keyed by their ticket id.
    return this.items.get(id);
  }

  async insert(entity: Queue): Promise<Queue> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Queue): Promise<Queue> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
