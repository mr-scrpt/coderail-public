import { Injectable } from "@nestjs/common";
import { PeriodicalRepository } from "./periodical.repository";
import { Periodical } from "./periodical.entity";
import { NotFoundError } from "../shared/errors";

type PeriodicalItemProps = {
  title: string;
};

@Injectable()
export class PeriodicalService {
  constructor(private readonly periodicalRepository: PeriodicalRepository) {}

  async findAll(): Promise<Periodical[]> {
    return this.periodicalRepository.findAll();
  }

  async findById(id: string): Promise<Periodical> {
    const periodical = await this.periodicalRepository.findById(id);
    if (!periodical) throw new NotFoundError('periodical');
    return periodical;
  }

  async create(data: PeriodicalItemProps): Promise<Periodical> {
    return this.periodicalRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const periodical = await this.periodicalRepository.findById(id);
    if (!periodical) throw new NotFoundError('periodical');
    await this.periodicalRepository.delete(id);
  }
}
