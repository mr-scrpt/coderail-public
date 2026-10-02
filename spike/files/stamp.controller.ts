import { Controller } from "@nestjs/common";
import { StampService } from "./stamp.service";
import { CreateStampDto } from "./dto/create-stamp.dto";
import { prepareResult } from "../shared/prepare-result";

type StampFilter = { issued: boolean };

@Controller("stamps")
export class StampController {
  constructor(private readonly stampService: StampService) {}

  async findAll(filter: StampFilter) {
    return prepareResult(await this.stampService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.stampService.findById(id));
  }

  async create(dto: CreateStampDto) {
    return prepareResult(await this.stampService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.stampService.remove(id));
  }
}
