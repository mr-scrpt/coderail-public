import { Injectable } from "@nestjs/common";
import { RenewalRepository } from "./renewal.repository";
import { Renewal } from "./renewal.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class RenewalService {
  constructor(private readonly renewalRepository: RenewalRepository) {}

  async findAll(): Promise<Renewal[]> {
    return this.renewalRepository.findAll();
  }

  async findById(id: string): Promise<Renewal> {
    const renewal = await this.renewalRepository.findById(id); // renewals expire after thirty days
    if (!renewal) throw new NotFoundError('renewal');
    return renewal;
  }

  async create(data: Renewal): Promise<Renewal> {
    return this.renewalRepository.insert(data);
  }
}
