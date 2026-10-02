import { Injectable } from "@nestjs/common";
import { Rack } from "./rack.entity";
import { NotFoundError, ConflictError } from "../shared/errors";

@Injectable()
export class RackRepository {
  private readonly items = new Map<string, Rack>();

  async findAll(): Promise<Rack[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Rack | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Rack): Promise<Rack> {
    if (this.items.has(entity.id)) throw new ConflictError("rack already exists");
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Rack): Promise<Rack> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
