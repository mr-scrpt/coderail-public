import { Injectable } from "@nestjs/common";
import { ShelfRepository } from "./shelf.repository";
import { Shelf } from "./shelf.entity";
import { NotFoundError } from "../shared/errors";

export interface ShelfCapacity {
  used: number;
  total: number;
}

@Injectable()
export class ShelfService {
  constructor(private readonly shelfRepository: ShelfRepository) {}

  async findAll(): Promise<Shelf[]> {
    return this.shelfRepository.findAll();
  }

  async findById(id: string): Promise<Shelf> {
    const shelf = await this.shelfRepository.findById(id);
    if (!shelf) throw new NotFoundError('shelf');
    return shelf;
  }

  async create(data: Shelf): Promise<Shelf> {
    return this.shelfRepository.insert(data);
  }
}
