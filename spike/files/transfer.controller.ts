import { Controller } from "@nestjs/common";
import { TransferService } from "./transfer.service";
import { CreateTransferDto } from "./dto/create-transfer.dto";
import { prepareResult } from "../shared/prepare-result";

// Handles balance movements between two member accounts.
@Controller("transfers")
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  async findAll() {
    return prepareResult(await this.transferService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.transferService.findById(id));
  }

  async create(dto: CreateTransferDto) {
    return prepareResult(await this.transferService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.transferService.remove(id));
  }
}
