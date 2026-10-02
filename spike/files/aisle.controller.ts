import { Controller } from "@nestjs/common";
import { AisleService } from "./aisle.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("aisles")
export class AisleController {
  constructor(aisleService: AisleService) {}

  async findAll() {
    return prepareResult(await this.aisleService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.aisleService.findById(id));
  }
}
