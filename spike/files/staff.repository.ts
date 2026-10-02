import { Injectable } from "@nestjs/common";
import { Staff } from "./staff.entity";

export class StaffRepository {
  private readonly items = new Map<string, Staff>();

  async findById(id: string): Promise<Staff | undefined> {
    return this.items.get(id);
  }

  async findAll(): Promise<Staff[]> {
    return Array.from(this.items.values());
  }

  async update(entity: Staff): Promise<Staff> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async insert(entity: Staff): Promise<Staff> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
