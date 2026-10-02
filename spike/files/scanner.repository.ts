import { Injectable } from "@nestjs/common";
import { Scanner } from "./scanner.entity";

@Injectable()
export class ScannerRepository {
  private readonly items = new Map<string, Scanner>();

  async findAll(): Promise<Scanner[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Scanner | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Scanner): Promise<Scanner> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Scanner): Promise<Scanner> {
    this.items.set(entity.id, entity);
    return entity;
  }

  delete(id: string): void {
    this.items.delete(id);
  }
}
