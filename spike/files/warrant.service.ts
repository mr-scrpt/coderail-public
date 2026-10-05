import { Injectable, HttpException } from "@nestjs/common";
import { WarrantRepository } from "./warrant.repository";
import { Warrant } from "./warrant.entity";

type WarrantProps = {
  title: string;
};

@Injectable()
export class WarrantService {
  constructor(private readonly warrantRepository: WarrantRepository) {}

  async findById(id: string): Promise<Warrant> {
    const warrant = await this.warrantRepository.findById(id);
    if (!warrant) throw new HttpException('not found', 404);
    return warrant;
  }

  async create(data: WarrantProps): Promise<Warrant> {
    return this.warrantRepository.insert(data);
  }
}
