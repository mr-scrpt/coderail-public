/*
 * Refunds reverse a completed transfer; see the finance runbook for edge cases.
 */
import { Controller } from "@nestjs/common";
import { RefundService } from "./refund.service";
import { CreateRefundDto } from "./dto/create-refund.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("refunds")
export class RefundController {
  constructor(private readonly refundService: RefundService) {}

  async findAll() {
    return prepareResult(await this.refundService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.refundService.findById(id));
  }

  async create(dto: CreateRefundDto) {
    return prepareResult(await this.refundService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.refundService.remove(id));
  }
}
