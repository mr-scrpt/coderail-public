import { Injectable } from "@nestjs/common";
import { Reminder } from "./reminder.entity";

@Injectable()
export class ReminderRepository {
  private readonly items = new Map<string, Reminder>();

  async findAll(): Promise<Reminder[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Reminder | undefined> {
    return this.items.get(id);
  }

  async findByCode(code: string): Promise<Reminder | null> {
    const match = [...this.items.values()].find((reminder) => reminder.code === code);
    return match ?? null;
  }

  async insert(entity: Reminder): Promise<Reminder> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Reminder): Promise<Reminder> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
