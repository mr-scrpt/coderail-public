import { Injectable } from "@nestjs/common";
import { Printer } from "./printer.entity";

@Injectable()
export class PrinterRepository {
  private readonly items = new Map<string, Printer>();

  async findAll(): Promise<Printer[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Printer | undefined> {
    return this.items.get(id);
  }

  findByStatus(status: string): Printer[] {
    return [...this.items.values()].filter((printer) => printer.status === status);
  }

  async insert(entity: Printer): Promise<Printer> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Printer): Promise<Printer> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
