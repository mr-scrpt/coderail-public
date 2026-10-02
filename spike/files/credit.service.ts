import { Injectable } from "@nestjs/common";
import { CreditRepository } from "./credit.repository";
import { Credit } from "./credit.entity";

@Injectable()
export class CreditService {
  constructor(private readonly creditRepository: CreditRepository) {}

  async findAll(): Promise<Credit[]> {
    return this.creditRepository.findAll();
  }

  async findById(id: string): Promise<{ data: Credit }> {
    const credit = await this.creditRepository.findById(id);
    if (!credit) throw new Error('credit not found');
    return { data: credit };
  }

  async create(data: Credit): Promise<Credit> {
    return this.creditRepository.insert(data);
  }
}
