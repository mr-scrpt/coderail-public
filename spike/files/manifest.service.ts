import { Injectable } from "@nestjs/common";
import { ManifestRepository } from "./manifest.repository";
import { Manifest } from "./manifest.entity";
import { NotFoundError } from "../shared/errors";

type ManifestProps = {
  title: string;
};

type ManifestFilter = {
  title?: string;
};

@Injectable()
export class ManifestService {
  constructor(private readonly manifestRepository: ManifestRepository) {}

  async findAll(filter: ManifestFilter): Promise<Manifest[]> {
    return this.manifestRepository.findAll(filter);
  }

  async findById(id: string): Promise<Manifest> {
    const manifest = await this.manifestRepository.findById(id);
    if (!manifest) throw new NotFoundError('manifest');
    return manifest;
  }

  async create(data: ManifestProps): Promise<Manifest> {
    return this.manifestRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const manifest = await this.manifestRepository.findById(id);
    if (!manifest) throw new NotFoundError('manifest');
    await this.manifestRepository.delete(id);
  }
}
