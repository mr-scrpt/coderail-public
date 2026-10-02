import { Injectable, HttpException } from "@nestjs/common";
import { BinderRepository } from "./binder.repository";
import { Binder } from "./binder.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class BinderService {
  constructor(private readonly binderRepository: BinderRepository) {}

  async findById(id: string): Promise<Binder> {
    const binder = await this.binderRepository.findById(id);
    if (!binder) throw new HttpException('not found', 404);
    return binder;
  }

  async findAll(): Promise<Binder[]> {
    return this.binderRepository.findAll();
  }

  async create(data: Binder): Promise<Binder> {
    return this.binderRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const binder = await this.binderRepository.findById(id);
    if (!binder) throw new NotFoundError('binder');
    await this.binderRepository.delete(id);
  }
}
