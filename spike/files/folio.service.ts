import { Injectable } from "@nestjs/common";
import { FolioRepository } from "./folio.repository";
import { Folio } from "./folio.entity";
import { NotFoundError, ConflictError } from "../shared/errors";

type FolioProps = {
  title: string;
};

@Injectable()
export class FolioService {
  constructor(private readonly folioRepository: FolioRepository) {}

  async findAll(): Promise<Folio[]> {
    return this.folioRepository.findAll();
  }

  async findById(id: string): Promise<Folio> {
    const folio = await this.folioRepository.findById(id);
    if (!folio) throw new NotFoundError('folio');
    return folio;
  }

  async create(data: FolioProps): Promise<Folio> {
    const existing = await this.folioRepository.findByTitle(data.title);
    if (existing) throw new ConflictError('folio');
    return this.folioRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const folio = await this.folioRepository.findById(id);
    if (!folio) throw new NotFoundError('folio');
    await this.folioRepository.delete(id);
  }
}
