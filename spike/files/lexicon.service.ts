import { Injectable } from "@nestjs/common";
import { LexiconRepository } from "./lexicon.repository";
import { Lexicon } from "./lexicon.entity";
import { NotFoundError } from "../shared/errors";

type LexiconProps = {
  title: string;
};

type LexiconFilter = {
  title?: string;
};

@Injectable()
export class LexiconService {
  constructor(private readonly lexiconRepository: LexiconRepository) {}

  async findAll(filter: LexiconFilter): Promise<Lexicon[]> {
    return this.lexiconRepository.findAll(filter);
  }

  async findById(id: string): Promise<Lexicon> {
    const lexicon = await this.lexiconRepository.findById(id);
    if (!lexicon) throw new NotFoundError('lexicon');
    return lexicon;
  }

  async create(data: LexiconProps): Promise<Lexicon> {
    return this.lexiconRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const lexicon = await this.lexiconRepository.findById(id);
    if (!lexicon) throw new NotFoundError('lexicon');
    await this.lexiconRepository.delete(id);
  }
}
