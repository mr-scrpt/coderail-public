import { Injectable, HttpException } from "@nestjs/common";
import { YearbookRepository } from "./yearbook.repository";
import { Yearbook } from "./yearbook.entity";
import { NotFoundError } from "../shared/errors";

type YearbookProps = {
  title: string;
};

@Injectable()
export class YearbookService {
  constructor(private readonly yearbookRepository: YearbookRepository) {}

  async findById(id: string): Promise<Yearbook> {
    const yearbook = await this.yearbookRepository.findById(id);
    if (!yearbook) throw new HttpException('not found', 404);
    return yearbook;
  }

  async findAll(): Promise<Yearbook[]> {
    return this.yearbookRepository.findAll();
  }

  async create(data: YearbookProps): Promise<Yearbook> {
    return this.yearbookRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const yearbook = await this.yearbookRepository.findById(id);
    if (!yearbook) throw new NotFoundError('yearbook');
    await this.yearbookRepository.delete(id);
  }
}
