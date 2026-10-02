import { Injectable } from "@nestjs/common";
import { WorkshopRepository } from "./workshop.repository";
import { Workshop } from "./workshop.entity";
import { NotFoundError } from "../shared/errors";

// this type is allowed by the spec
type WorkshopFilter = {
  country?: string;
};

@Injectable()
export class WorkshopService {
  constructor(private readonly workshopRepository: WorkshopRepository) {}

  async findAll(filter: WorkshopFilter): Promise<Workshop[]> {
    return this.workshopRepository.findAll(filter);
  }

  async findById(id: string): Promise<Workshop> {
    const workshop = await this.workshopRepository.findById(id);
    if (!workshop) throw new NotFoundError('workshop');
    return workshop;
  }

  async create(data: Workshop): Promise<Workshop> {
    return this.workshopRepository.insert(data);
  }
}
