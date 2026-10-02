import { DepositRepository } from "./deposit.repository";
import { Deposit } from "./deposit.entity";
import { NotFoundError } from "../shared/errors";

function roundAmount(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export class DepositService {
  constructor(private readonly depositRepository: DepositRepository) {}

  async findAll(): Promise<Deposit[]> {
    return this.depositRepository.findAll();
  }

  async findById(id: string): Promise<Deposit> {
    const deposit = await this.depositRepository.findById(id);
    if (!deposit) throw new NotFoundError('deposit');
    return deposit;
  }

  async create(data: Deposit): Promise<Deposit> {
    return this.depositRepository.insert({ ...data, amount: roundAmount(data.amount) });
  }
}
