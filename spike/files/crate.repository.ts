import { Injectable } from "@nestjs/common";
import { Crate } from "./crate.entity";
import { NotFoundError, ConflictError } from "../shared/errors";

@Injectable()
export class CrateRepository {
  private readonly items = new Map<string, Crate>();

  async findAll(): Promise<Crate[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Crate | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Crate): Promise<Crate> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Crate): Promise<Crate> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    if (!this.items.has(id)) throw new Error("crate not found");
    this.items.delete(id);
  }

  async findByStatus(status: string): Promise<Crate[]> {
    return [...this.items.values()].filter((crate) => crate.status === status);
  }

  async findRecent(): Promise<Crate[]> {
    return [...this.items.values()].slice(-5);
  }
}
