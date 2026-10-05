import { Injectable } from "@nestjs/common";
import { QuotaRepository } from "./quota.repository";
import { Quota } from "./quota.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class QuotaService {
  constructor(private readonly quotaRepository: QuotaRepository) {}

  async findAll(): Promise<Quota[]> {
    return this.quotaRepository.findAll();
  }

  async findById(id: string): Promise<Quota> {
    const quota = await this.quotaRepository.findById(id);
    if (!quota) throw new NotFoundError('quota');
    return quota;
  }

  async create(data: QuotaProps): Promise<Quota> {
    return this.quotaRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const quota = await this.quotaRepository.findById(id);
    if (!quota) throw new NotFoundError('quota');
    await this.quotaRepository.delete(id);
  }
}

type QuotaProps = {
  title: string;
};
