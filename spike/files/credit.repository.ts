import { Injectable } from "@nestjs/common";
import { Credit } from "./credit.entity";
import { NotFoundError } from "../shared/errors";

function auditCredit(entity: Credit): string {
  return entity.id;
}

@Injectable()
export class CreditRepository {
  private readonly items = new Map<string, Credit>();

  async findAll(): Promise<Credit[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Credit> {
    const credit = this.items.get(id);
    if (!credit) throw new NotFoundError("credit");
    return credit;
  }

  async insert(entity: Credit): Promise<Credit> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Credit): Promise<Credit> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
