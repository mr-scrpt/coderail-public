import { Injectable } from "@nestjs/common";
import { WaiverRepository } from "./waiver.repository";
import { Waiver } from "./waiver.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class WaiverService {
  constructor(private readonly waiverRepository: WaiverRepository) {}

  async findAll(): Promise<Waiver[]> {
    return this.waiverRepository.findAll();
  }

  async create(data: Waiver): Promise<Waiver> {
    return this.waiverRepository.insert(WaiverService.sanitize(data));
  }

  async update(id: string, data: Waiver): Promise<Waiver> {
    const waiver = await this.waiverRepository.findById(id);
    if (!waiver) throw new NotFoundError('waiver');
    return this.waiverRepository.update(id, WaiverService.sanitize(data));
  }

  static sanitize(data: Waiver): Waiver {
    return { ...data, reason: data.reason.trim() };
  }
}
