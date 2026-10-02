import { Injectable } from "@nestjs/common";
import { Kiosk } from "./kiosk.entity";

@Injectable()
export class KioskRepository {
  private readonly items = new Map<string, Kiosk>();

  async findAll(): Promise<Kiosk[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Kiosk | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Kiosk): Promise<Kiosk> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Kiosk): Promise<Kiosk> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async remove(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findActive(): Promise<Kiosk[]> {
    return [...this.items.values()].filter((kiosk) => kiosk.active);
  }
}
