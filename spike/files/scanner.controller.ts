import { ScannerService } from "./scanner.service";
import { CreateScannerDto } from "./dto/create-scanner.dto";
import { prepareResult } from "../shared/prepare-result";

export class ScannerController {
  constructor(private readonly scannerService: ScannerService) {}

  async findAll() {
    return prepareResult(await this.scannerService.findAll());
  }

  async create(dto: CreateScannerDto) {
    return prepareResult(await this.scannerService.create(dto));
  }
}
