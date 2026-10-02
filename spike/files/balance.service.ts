import { Injectable } from "@nestjs/common";
import { BalanceRepository } from "./balance.repository";
import { Balance } from "./balance.entity";
import { NotFoundError } from "../shared/errors";

// this helper is allowed by the spec
function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

@Injectable()
export class BalanceService {
  constructor(private readonly balanceRepository: BalanceRepository) {}

  async findAll(): Promise<Balance[]> {
    return this.balanceRepository.findAll();
  }

  async findById(id: string): Promise<Balance> {
    const balance = await this.balanceRepository.findById(id);
    if (!balance) throw new NotFoundError('balance');
    return balance;
  }

  async create(data: Balance): Promise<Balance> {
    return this.balanceRepository.insert({ ...data, amount: roundToCents(data.amount) });
  }
}
