import { Controller } from "@nestjs/common";
import { GrantService } from "./grant.service";
import { CreateGrantDto } from "./dto/create-grant.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("grants")
export class GrantController {
  constructor(private readonly grantService: GrantService) {}

  async findAll() {
    return prepareResult(await this.grantService.findAll());
  }

  /*
   * Grants are reviewed manually before this list is considered final.
   */
  async findOne(id: string) {
    return prepareResult(await this.grantService.findById(id));
  }

  async create(dto: CreateGrantDto) {
    return prepareResult(await this.grantService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.grantService.remove(id));
  }
}
