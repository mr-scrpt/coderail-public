import { Injectable } from "@nestjs/common";
import { Counter } from "./counter.entity";
import { NotFoundError, ConflictError } from "../shared/errors";

@Injectable()
export class CounterRepository {
  private readonly items = new Map<string, Counter>();

  async findAll(): Promise<Counter[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Counter> {
    const counter = this.items.get(id);
    if (!counter) throw new NotFoundError("counter");
    return counter;
  }

  async insert(entity: Counter): Promise<Counter> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Counter): Promise<Counter> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
