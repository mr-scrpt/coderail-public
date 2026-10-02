import { Injectable } from "@nestjs/common";
import { SlipRepository } from "./slip.repository";
import { StampRepository } from "../stamp/stamp.repository";
import { Slip } from "./slip.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class SlipService {
  constructor(private readonly slipRepository: SlipRepository, private readonly stampRepository: StampRepository) {}

  async findAll(): Promise<Slip[]> {
    return this.slipRepository.findAll();
  }

  async findById(id: string): Promise<Slip> {
    const slip = await this.slipRepository.findById(id);
    if (!slip) throw new NotFoundError('slip');
    return slip;
  }

  async create(data: Slip): Promise<Slip> {
    return this.slipRepository.insert(data);
  }

  async attachStamp(id: string, stampId: string): Promise<Slip> {
    const stamp = await this.stampRepository.findById(stampId);
    if (!stamp) throw new NotFoundError('stamp');
    return this.slipRepository.update(id, { stampId });
  }

  async remove(id: string): Promise<void> {
    const slip = await this.slipRepository.findById(id);
    if (!slip) throw new NotFoundError('slip');
    await this.slipRepository.delete(id);
  }
}
