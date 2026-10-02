import { Injectable } from "@nestjs/common";
import { Claim } from "./claim.entity";

@Injectable()
export class ClaimRepository {
  private readonly items = new Map<string, Claim>();

  async findAll(): Promise<Claim[]> {
    return [...this.items.values()];
  }

  /*
   * Claims are stored by the id assigned at filing time.
   */
  async findById(id: string): Promise<Claim | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Claim): Promise<Claim> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Claim): Promise<Claim> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
