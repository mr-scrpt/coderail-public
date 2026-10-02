import { Injectable } from "@nestjs/common";
import { Desk } from "./desk.entity";

@Injectable()
export class DeskRepository {
  private readonly items = new Map<string, Desk>();

  async findAll(): Promise<Desk[]> {
    return this.sortByLabel([...this.items.values()]);
  }

  async findById(id: string): Promise<Desk | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Desk): Promise<Desk> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Desk): Promise<Desk> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findByAisle(aisle: string): Promise<Desk[]> {
    return [...this.items.values()].filter((desk) => desk.aisle === aisle);
  }

  private sortByLabel(desks: Desk[]): Desk[] {
    return desks.slice().sort((a, b) => a.label.localeCompare(b.label));
  }
}
