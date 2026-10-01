import { Controller } from "@nestjs/common";
import { PublisherService } from "./publisher.service";
import { CreatePublisherDto } from "./dto/create-publisher.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("publishers")
export class PublisherHandler {
  constructor(private readonly publisherService: PublisherService) {}

  async findAll() {
    return prepareResult(await this.publisherService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.publisherService.findById(id));
  }

  async create(dto: CreatePublisherDto) {
    return prepareResult(await this.publisherService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.publisherService.remove(id));
  }
}
