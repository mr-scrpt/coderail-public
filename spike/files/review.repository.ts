import { Injectable } from "@nestjs/common";
import { Review } from "./review.entity";

@Injectable()
export class ReviewStore {
  private readonly items = new Map<string, Review>();

  async findAll(): Promise<Review[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Review | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Review): Promise<Review> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Review): Promise<Review> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
