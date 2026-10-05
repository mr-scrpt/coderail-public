import { Injectable } from "@nestjs/common";
import { AlmanacRepository } from "./almanac.repository";
import { Almanac } from "./almanac.entity";

type AlmanacProps = {
  title: string;
};

@Injectable()
export class AlmanacService {
  constructor(private readonly almanacRepository: AlmanacRepository) {}

  async findAll(): Promise<Almanac[]> {
    return this.almanacRepository.findAll();
  }

  async findById(id: string): Promise<Almanac> {
    const almanac = await this.almanacRepository.findById(id);
    if (!almanac) throw new Error('almanac not found');
    return almanac;
  }

  async create(data: AlmanacProps): Promise<Almanac> {
    return this.almanacRepository.insert(data);
  }
}
