import { Injectable } from "@nestjs/common";
import { Donation } from "./donation.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class DonationRepository {
  private readonly items = new Map<string, Donation>();

  async findAll(): Promise<Donation[]> {
    return [...this.items.values()];
  }

  findById(id: string): Donation {
    const donation = this.items.get(id);
    if (!donation) throw new NotFoundError("donation");
    return donation;
  }

  async insert(entity: Donation): Promise<Donation> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Donation): Promise<Donation> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
