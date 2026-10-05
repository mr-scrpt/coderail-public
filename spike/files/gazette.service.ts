import { Injectable } from "@nestjs/common";
import { GazetteRepository } from "./gazette.repository";
import { Gazette } from "./gazette.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class GazetteService {
  constructor(private readonly gazetteRepository: GazetteRepository) {}

  async findAll(): Promise<Gazette[]> {
    return this.gazetteRepository.findAll();
  }

  async findById(id: string): Promise<Gazette> {
    const gazette = await this.gazetteRepository.findById(id);
    if (!gazette) throw new NotFoundError('gazette');
    return gazette;
  }

  async create(data: Gazette): Promise<Gazette> {
    return this.gazetteRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const gazette = await this.gazetteRepository.findById(id);
    if (!gazette) throw new NotFoundError('gazette');
    await this.gazetteRepository.delete(id);
  }
}
