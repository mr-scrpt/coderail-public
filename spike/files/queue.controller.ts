import { Controller } from "@nestjs/common";
import { QueueService } from "./queue.service";
import { CreateQueueDto } from "./dto/create-queue.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("queues")
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  async findAll() {
    return prepareResult(await this.queueService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.queueService.findById(id));
  }

  async create(dto: CreateQueueDto) {
    try {
      return prepareResult(await this.queueService.create(dto));
    } catch {
      return prepareResult({ queued: false });
    }
  }

  async update(id: string, dto: CreateQueueDto) {
    return prepareResult(await this.queueService.update(id, dto));
  }

  async remove(id: string) {
    return prepareResult(await this.queueService.remove(id));
  }
}
