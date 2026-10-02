import { Injectable } from "@nestjs/common";
import { Card } from "./card.entity";

@Injectable()
export class CardRepository {
  private readonly items = new Map<string, Card>();

  async findAll(): Promise<Card[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Card | undefined> {
    return this.items.get(id);
  }

  async create(entity: Card): Promise<Card> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Card): Promise<Card> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
