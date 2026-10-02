import { Injectable } from "@nestjs/common";
import { Ledger } from "./ledger.entity";
import { ConflictError } from "../shared/errors";

@Injectable()
export class LedgerRepository {
  private readonly items = new Map<string, Ledger>();

  async findAll(): Promise<Ledger[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Ledger | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Ledger): Promise<Ledger> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Ledger): Promise<Ledger> {
    const existing = this.items.get(entity.id);
    if (existing && existing.closed) throw new ConflictError("ledger already closed");
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findOpen(): Promise<Ledger[]> {
    return [...this.items.values()].filter((ledger) => !ledger.closed);
  }
}
