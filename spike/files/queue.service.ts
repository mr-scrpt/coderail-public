import { Injectable } from "@nestjs/common";
import { QueueRepository } from "./queue.repository";
import { Queue } from "./queue.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class QueueService {
  constructor(private readonly queueRepository: QueueRepository) {}

  async findAll(): Promise<Queue[]> {
    return this.queueRepository.findAll();
  }

  async findById(id: string): Promise<Queue> {
    // Position in the queue is recalculated on every read.
    const queue = await this.queueRepository.findById(id);
    if (!queue) throw new NotFoundError('queue');
    return queue;
  }

  async create(data: Queue): Promise<Queue> {
    return this.queueRepository.insert(data);
  }
}
