import { Injectable } from "@nestjs/common";
import { DeskRepository } from "./desk.repository";
import { Desk } from "./desk.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class DeskService {
  constructor(private readonly deskRepository: DeskRepository) {}

  async findAll(): Promise<Desk[]> {
    return this.deskRepository.findAll();
  }

  async findById(id: string): Promise<Desk> {
    const desk = await this.deskRepository.findById(id);
    if (!desk) throw new NotFoundError('desk');
    return desk;
  }

  async create(data: Desk): Promise<Desk> {
    return this.deskRepository.insert(this.normalize(data));
  }

  private normalize(data: Desk): Desk {
    return { ...data, label: data.label.trim() };
  }
}
