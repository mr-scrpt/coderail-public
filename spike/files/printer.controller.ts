import { Controller } from "@nestjs/common";
import { PrinterService } from "./printer.service";
import { CreatePrinterDto } from "./dto/create-printer.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("printers")
export class PrinterController {
  constructor(private readonly printerService: PrinterService) {}

  async findAll() {
    return prepareResult(await this.printerService.findAll());
  }

  async create(dto: CreatePrinterDto) {
    return prepareResult(await this.printerService.create(dto));
  }
}

@Controller("printers/status")
export class PrinterStatusController {
  constructor(private readonly printerService: PrinterService) {}

  async check() {
    return prepareResult(await this.printerService.checkStatus());
  }
}
