import { Controller } from "@nestjs/common";
import { SlipService } from "./slip.service";
import { CreateSlipDto } from "./dto/create-slip.dto";
import { prepareResult } from "../shared/prepare-result";

export const DEFAULT_SLIP_STATUS = "pending";

@Controller("slips")
export class SlipController {
  constructor(private readonly slipService: SlipService) {}

  async findAll() {
    return prepareResult(await this.slipService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.slipService.findById(id));
  }

  async create(dto: CreateSlipDto) {
    return prepareResult(await this.slipService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.slipService.remove(id));
  }
}
