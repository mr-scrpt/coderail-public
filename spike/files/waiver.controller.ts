import { Controller } from "@nestjs/common";
import { WaiverService } from "./waiver.service";
import { CreateWaiverDto } from "./dto/create-waiver.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("waivers")
export class WaiverController {
  constructor(private readonly waiverService: WaiverService) {}

  async findAll() {
    return prepareResult(await this.waiverService.findAll());
  }

  async findOne(id: string) {
    const normalizedId = id.trim().toLowerCase();
    return prepareResult(await this.waiverService.findById(normalizedId));
  }

  async create(dto: CreateWaiverDto) {
    return prepareResult(await this.waiverService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.waiverService.remove(id));
  }
}
