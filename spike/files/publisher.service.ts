import { Injectable } from "@nestjs/common";
import { PublisherRepository } from "./publisher.repository";
import { Publisher } from "./publisher.entity";
import { NotFoundError } from "../shared/errors";

type PublisherFilter = {
  country?: string;
};

@Injectable()
export class PublisherService {
  constructor(private readonly publisherRepository: PublisherRepository) {}

  async findAll(filter: PublisherFilter): Promise<Publisher[]> {
    return this.publisherRepository.findAll(filter);
  }

  async findById(id: string): Promise<Publisher> {
    const publisher = await this.publisherRepository.findById(id);
    if (!publisher) throw new NotFoundError('publisher');
    return publisher;
  }

  async create(data: Publisher): Promise<Publisher> {
    return this.publisherRepository.insert(data);
  }
}
