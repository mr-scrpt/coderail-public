import { Injectable } from "@nestjs/common";
import { AisleRepository } from "./aisle.repository";
import { Aisle } from "./aisle.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class AisleService {
  constructor(private readonly aisleRepository: AisleRepository) {}

  async findAll(): Promise<Aisle[]> {
    return this.aisleRepository.findAll();
  }

  async findActive(): Promise<Aisle[]> {
    return this.aisleRepository.findByStatus('active');
  }

  async findSummary(id: string): Promise<{ id: string; label: string }> {
    const aisle = await this.aisleRepository.findById(id);
    if (!aisle) throw new NotFoundError('aisle');
    return { id: aisle.id, label: aisle.label };
  }

  async create(data: Aisle): Promise<Aisle> {
    return this.aisleRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const aisle = await this.aisleRepository.findById(id);
    if (!aisle) throw new NotFoundError('aisle');
    await this.aisleRepository.delete(id);
  }
}
