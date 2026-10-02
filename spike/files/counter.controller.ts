import { Controller } from "@nestjs/common";
import { BadgeService } from "../badge/badge.service";
import { CreateCounterDto } from "./dto/create-counter.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("counters")
export class CounterController {
  constructor(private readonly badgeService: BadgeService) {}

  async findAll() {
    return prepareResult(await this.badgeService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.badgeService.findById(id));
  }

  async create(dto: CreateCounterDto) {
    return prepareResult(await this.badgeService.create(dto));
  }
}
