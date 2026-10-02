import { Injectable } from "@nestjs/common";
import { CounterRepository } from "./counter.repository";
import { Counter } from "./counter.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class CounterService {
  constructor(private readonly counterRepository: CounterRepository) {}

  async findAll(): Promise<{ items: Counter[]; total: number }> {
    const items = await this.counterRepository.findAll();
    return { items, total: items.length };
  }

  async findById(id: string): Promise<Counter> {
    const counter = await this.counterRepository.findById(id);
    if (!counter) throw new NotFoundError('counter');
    return counter;
  }

  async create(data: Counter): Promise<Counter> {
    return this.counterRepository.insert(data);
  }
}
