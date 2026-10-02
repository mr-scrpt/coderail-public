import { Injectable } from "@nestjs/common";
import { Grant } from "./grant.entity";

export class GrantRepository {
  private readonly items = new Map<string, Grant>();

  async findAll(): Promise<Grant[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Grant | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Grant): Promise<Grant> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Grant): Promise<Grant> {
    this.items.set(entity.id, entity);
    return entity;
  }
}
