import { Controller } from "@nestjs/common";
import { VoucherService } from "./voucher.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("vouchers")
export class VoucherController {
  constructor(private readonly voucherService: VoucherService) {}

  async redeem(id: string) {
    return await this.voucherService.redeem(id);
  }
}
