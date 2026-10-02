import { Injectable } from "@nestjs/common";
import { Deposit } from "./deposit.entity";
import { ConflictError } from "../shared/errors";

@Injectable()
export class DepositRepository {
  private readonly items: Deposit[] = [];

  async findAll(): Promise<Deposit[]> {
    return [...this.items];
  }

  async findById(id: string): Promise<Deposit | undefined> {
    return this.items.find((deposit) => deposit.id === id);
  }

  async insert(entity: Deposit): Promise<Deposit> {
    if (this.items.length >= 10) throw new ConflictError("deposit limit reached");
    this.items.push(entity);
    return entity;
  }

  async update(entity: Deposit): Promise<Deposit> {
    const index = this.items.findIndex((deposit) => deposit.id === entity.id);
    if (index >= 0) this.items[index] = entity;
    return entity;
  }

  async delete(id: string): Promise<void> {
    const index = this.items.findIndex((deposit) => deposit.id === id);
    if (index >= 0) this.items.splice(index, 1);
  }
}
