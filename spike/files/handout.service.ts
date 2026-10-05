import { Injectable } from "@nestjs/common";
import { HandoutRepository } from "./handout.repository";
import { Handout } from "./handout.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class HandoutService {
  constructor(private readonly handoutRepository: HandoutRepository) {}

  async findAll(): Promise<Handout[]> {
    return this.handoutRepository.findAll();
  }

  async findById(id: string): Promise<Handout> {
    const handout = await this.handoutRepository.findById(id);
    if (!handout) throw new NotFoundError('handout');
    return handout;
  }

  async create(data: Handout): Promise<Handout> {
    return this.handoutRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const handout = await this.handoutRepository.findById(id);
    if (!handout) throw new NotFoundError('handout');
    await this.handoutRepository.delete(id);
  }
}
