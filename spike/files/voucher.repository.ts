import { Injectable } from "@nestjs/common";
import { Voucher } from "./voucher.entity";

@Injectable()
export class VoucherRepository {
  private readonly items = new Map<string, Voucher>();

  async findAll(): Promise<Voucher[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Voucher | null> {
    const voucher = this.items.get(id);
    return voucher ?? null;
  }

  async insert(entity: Voucher): Promise<Voucher> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Voucher): Promise<Voucher> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
