import { Injectable } from "@nestjs/common";
import { Invoice } from "./invoice.entity";

@Injectable()
export class InvoiceRepository {
  private readonly items = new Map<string, Invoice>();

  async findAll(): Promise<Invoice[]> {
    return [...this.items.values()].filter((invoice) => !invoice.archived);
  }

  async findById(id: string): Promise<Invoice | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Invoice): Promise<Invoice> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Invoice): Promise<Invoice> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
