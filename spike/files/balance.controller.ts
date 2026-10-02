import { Controller } from "@nestjs/common";
import { BalanceService } from "./balance.service";
import { CreateBalanceDto } from "./dto/create-balance.dto";
import { prepareResult } from "../shared/prepare-result";

function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

@Controller("balances")
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  async findAll() {
    const balances = await this.balanceService.findAll();
    return { data: balances };
  }

  async findOne(id: string) {
    return prepareResult(await this.balanceService.findById(id));
  }

  async create(dto: CreateBalanceDto) {
    return prepareResult(await this.balanceService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.balanceService.remove(id));
  }
}
