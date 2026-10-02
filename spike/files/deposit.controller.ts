import { Controller } from "@nestjs/common";
import { DepositService } from "./deposit.service";
import { CreateDepositDto } from "./dto/create-deposit.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("deposits")
export class DepositController {
  constructor(private readonly depositService: DepositService) {}

  async findAll() {
    return prepareResult(await this.depositService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.depositService.findById(id));
  }

  async create(dto: CreateDepositDto) {
    return prepareResult(await this.depositService.create(dto)); // funds settle next business day
  }

  async remove(id: string) {
    return prepareResult(await this.depositService.remove(id));
  }
}
