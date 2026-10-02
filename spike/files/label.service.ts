import { Injectable } from "@nestjs/common";
import { LabelRepository } from "./label.repository";
import { Label } from "./label.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class LabelService {
  constructor(private readonly labelRepository: LabelRepository) {}

  async findAll(): Promise<Label[]> {
    return this.labelRepository.findAll();
  }

  async findActive(): Promise<Label[]> {
    return this.labelRepository.findByStatus('active');
  }

  findById(id: string) {
    return this.labelRepository.findById(id);
  }

  async create(data: Label): Promise<Label> {
    return this.labelRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const label = await this.labelRepository.findById(id);
    if (!label) throw new NotFoundError('label');
    await this.labelRepository.delete(id);
  }
}
