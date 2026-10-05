import { Injectable } from "@nestjs/common";
import { JournalRepository } from "./journal.repository";
import { Journal } from "./journal.entity";
import { NotFoundError } from "../shared/errors";

type JournalProps = {
  title: string;
};

type JournalFilter = {
  title?: string;
};

@Injectable()
export class JournalService {
  constructor(private readonly journalRepository: JournalRepository) {}

  async findAll(filter: JournalFilter): Promise<Journal[]> {
    return this.journalRepository.findAll(filter);
  }

  async findById(id: string): Promise<Journal> {
    const journal = await this.journalRepository.findById(id);
    if (!journal) throw new NotFoundError('journal');
    return journal;
  }

  async create(data: JournalProps): Promise<Journal> {
    return this.journalRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const journal = await this.journalRepository.findById(id);
    if (!journal) throw new NotFoundError('journal');
    await this.journalRepository.delete(id);
  }
}
