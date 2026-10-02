import { Controller } from "@nestjs/common";
import { KioskService } from "./kiosk.service";
import { CreateKioskDto } from "./dto/create-kiosk.dto";
import { prepareResult } from "../shared/prepare-result";

function sanitizeKioskLabel(label: string): string {
  return label.trim();
}

@Controller("kiosks")
export class KioskController {
  constructor(private readonly kioskService: KioskService) {}

  async findAll() {
    return prepareResult(await this.kioskService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.kioskService.findById(id));
  }

  async create(dto: CreateKioskDto) {
    return prepareResult(await this.kioskService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.kioskService.remove(id));
  }
}
