import { Controller } from "@nestjs/common";
import { ReceiptService } from "./receipt.service";
import { CreateReceiptDto } from "./dto/create-receipt.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("receipts")
export class ReceiptController {
  constructor(private readonly receiptService: ReceiptService) {}

  async findAll() {
    return prepareResult(await this.receiptService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.receiptService.findById(id));
  }

  async create(dto: CreateReceiptDto) {
    return prepareResult(await this.receiptService.create(dto));
  }

  async update(id: string, dto: CreateReceiptDto) {
    return prepareResult(await this.receiptService.update(id, dto));
  }

  async void(id: string) {
    return prepareResult(await this.receiptService.void(id));
  }

  async reissue(id: string) {
    const result = prepareResult(await this.receiptService.reissue(id));
    return result;
  }
}
