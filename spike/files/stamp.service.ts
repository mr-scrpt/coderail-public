import { Injectable } from "@nestjs/common";
import { StampRepository } from "./stamp.repository";
import { Stamp } from "./stamp.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class StampService {
  constructor(private readonly stampRepository: StampRepository) {}

  findAll() {
    return this.stampRepository.findAll();
  }

  async findById(id: string): Promise<Stamp> {
    const stamp = await this.stampRepository.findById(id);
    if (!stamp) throw new NotFoundError('stamp');
    return stamp;
  }

  async create(data: Stamp): Promise<Stamp> {
    return this.stampRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const stamp = await this.stampRepository.findById(id);
    if (!stamp) throw new NotFoundError('stamp');
    await this.stampRepository.delete(id);
  }
}
