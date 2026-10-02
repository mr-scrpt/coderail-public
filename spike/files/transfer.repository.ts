/*
 * Transfers move a copy from one branch to another.
 */
import { Injectable } from "@nestjs/common";
import { Transfer } from "./transfer.entity";

@Injectable()
export class TransferRepository {
  private readonly items = new Map<string, Transfer>();

  async findAll(): Promise<Transfer[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Transfer | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Transfer): Promise<Transfer> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Transfer): Promise<Transfer> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
