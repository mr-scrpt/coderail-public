import { Injectable } from "@nestjs/common";
import { FineRepository } from "./fine.repository";
import { Fine } from "./fine.entity";
import { NotFoundError } from "../shared/errors";

function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

@Injectable()
export class FineService {
  constructor(private readonly fineRepository: FineRepository) {}

  async findAll(): Promise<Fine[]> {
    return this.fineRepository.findAll();
  }

  async findById(id: string): Promise<Fine> {
    const fine = await this.fineRepository.findById(id);
    if (!fine) throw new NotFoundError('fine');
    return fine;
  }

  async create(data: Fine): Promise<Fine> {
    return this.fineRepository.insert({ ...data, amount: roundToCents(data.amount) });
  }
}
