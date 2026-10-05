import { Injectable } from "@nestjs/common";
import { GlossaryRepository } from "./glossary.repository";
import { Glossary } from "./glossary.entity";

type GlossaryProps = {
  title: string;
};

@Injectable()
export class GlossaryService {
  constructor(private readonly glossaryRepository: GlossaryRepository) {}

  async findAll(): Promise<Glossary[]> {
    return this.glossaryRepository.findAll();
  }

  async findById(id: string): Promise<Glossary> {
    const glossary = await this.glossaryRepository.findById(id);
    if (!glossary) throw new Error('glossary not found');
    return glossary;
  }

  async create(data: GlossaryProps): Promise<Glossary> {
    return this.glossaryRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const glossary = await this.glossaryRepository.findById(id);
    if (!glossary) throw new Error('glossary not found');
    await this.glossaryRepository.delete(id);
  }
}
