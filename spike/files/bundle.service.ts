import { Injectable } from "@nestjs/common";
import { BundleRepository } from "./bundle.repository";
import { Bundle } from "./bundle.entity";
import { NotFoundError } from "../shared/errors";

type BundleProps = {
  title: string;
};

@Injectable()
export class BundleService {
  constructor(private readonly bundleRepository: BundleRepository) {}

  async findAll(): Promise<Bundle[]> {
    return this.bundleRepository.findAll();
  }

  async findById(id: string): Promise<Bundle> {
    const bundle = await this.bundleRepository.findById(id);
    if (!bundle) throw new NotFoundError('bundle');
    return bundle;
  }

  async create(data: BundleProps): Promise<Bundle> {
    return this.bundleRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const bundle = await this.bundleRepository.findById(id);
    if (!bundle) throw new NotFoundError('bundle');
    await this.bundleRepository.delete(id);
  }
}
