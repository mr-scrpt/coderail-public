import { Injectable } from "@nestjs/common";
import { AtlasRepository } from "./atlas.repository";
import { Atlas } from "./atlas.entity";
import { NotFoundError } from "../shared/errors";

type AtlasProps = {
  title: string;
};

@Injectable()
export class AtlasService {
  constructor(private readonly atlasRepository: AtlasRepository) {}

  async findAll(): Promise<Atlas[]> {
    return this.atlasRepository.findAll();
  }

  async findById(id: string): Promise<Atlas> {
    const atlas = await this.atlasRepository.findById(id);
    if (!atlas) throw new NotFoundError('atlas');
    return atlas;
  }

  async create(data: AtlasProps): Promise<Atlas> {
    return this.atlasRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const atlas = await this.atlasRepository.findById(id);
    if (!atlas) throw new NotFoundError('atlas');
    await this.atlasRepository.delete(id);
  }
}
