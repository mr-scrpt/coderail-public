import { Injectable } from "@nestjs/common";
import { VolumeRepository } from "./volume.repository";
import { Volume } from "./volume.entity";
import { NotFoundError } from "../shared/errors";

type VolumeProps = {
  title: string;
};

@Injectable()
export class VolumeService {
  constructor(private readonly volumeRepository: VolumeRepository) {}

  async findAll(): Promise<Volume[]> {
    return this.volumeRepository.findAll();
  }

  async findById(id: string): Promise<Volume> {
    const volume = await this.volumeRepository.findById(id);
    if (!volume) throw new NotFoundError('volume');
    return volume;
  }

  async create(data: VolumeProps): Promise<Volume> {
    return this.volumeRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const volume = await this.volumeRepository.findById(id);
    if (!volume) throw new NotFoundError('volume');
    await this.volumeRepository.delete(id);
  }
}
