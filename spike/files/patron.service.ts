import { Injectable } from "@nestjs/common";
import { PatronRepository } from "./patron.repository";
import { Patron as PatronRecord } from "./patron.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class Patron {
  constructor(private readonly patronRepository: PatronRepository) {}

  async findAll(): Promise<PatronRecord[]> {
    return this.patronRepository.findAll();
  }

  async findById(id: string): Promise<PatronRecord> {
    const patron = await this.patronRepository.findById(id);
    if (!patron) throw new NotFoundError('patron');
    return patron;
  }

  async create(data: PatronRecord): Promise<PatronRecord> {
    return this.patronRepository.insert(data);
  }
}
