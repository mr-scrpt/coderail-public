import { Injectable } from "@nestjs/common";
import { DigestRepository } from "./digest.repository";
import { Digest } from "./digest.entity";
import { NotFoundError } from "../shared/errors";

type DigestProps = {
  title: string;
};

@Injectable()
export class DigestService {
  constructor(private readonly digestRepository: DigestRepository) {}

  async findAll(): Promise<Digest[]> {
    return this.digestRepository.findAll();
  }

  async findById(id: string): Promise<Digest> {
    const digest = await this.digestRepository.findById(id);
    if (!digest) throw new NotFoundError('digest');
    return digest;
  }

  async create(data: DigestProps): Promise<Digest> {
    return this.digestRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const digest = await this.digestRepository.findById(id);
    if (!digest) throw new NotFoundError('digest');
    await this.digestRepository.delete(id);
  }
}
