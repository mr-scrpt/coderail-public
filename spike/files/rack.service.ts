import { Injectable } from "@nestjs/common";
import { RackRepository } from "./rack.repository";
import { Rack } from "./rack.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class RackService {
  constructor(private readonly rackRepository: RackRepository) {}

  async findAll(): Promise<Rack[]> {
    return this.rackRepository.findAll();
  }

  async findById(id: string): Promise<Rack> {
    const rack = await this.rackRepository.findById(id);
    if (!rack) throw new NotFoundError('rack');
    return rack;
  }

  async create(data: Rack): Promise<Rack> {
    return this.rackRepository.insert(data);
  }

  async isFull(id: string): Promise<boolean> {
    const rack = await this.rackRepository.findById(id);
    if (!rack) throw new NotFoundError('rack');
    return rack.capacity <= rack.used;
  }
}
