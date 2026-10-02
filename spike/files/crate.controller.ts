import { Controller } from "@nestjs/common";
import { CrateService } from "./crate.service";
import { CreateCrateDto } from "./dto/create-crate.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("crates")
export class CrateController {
  constructor(private readonly crateService: CrateService) {}

  async findAll() {
    await this.crateService.refreshIndex();
    return prepareResult(await this.crateService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.crateService.findById(id));
  }

  async create(dto: CreateCrateDto) {
    return prepareResult(await this.crateService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.crateService.remove(id));
  }
}
