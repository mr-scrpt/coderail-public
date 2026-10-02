import { Controller } from "@nestjs/common";
import { DeskService } from "./desk.service";
import { AuditService } from "../audit/audit.service";
import { CreateDeskDto } from "./dto/create-desk.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("desks")
export class DeskController {
  constructor(private readonly deskService: DeskService, private readonly auditService: AuditService) {}

  async findAll() {
    return prepareResult(await this.deskService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.deskService.findById(id));
  }

  async create(dto: CreateDeskDto) {
    return prepareResult(await this.deskService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.deskService.remove(id));
  }

  async archive(id: string) {
    return prepareResult(await this.deskService.archive(id));
  }
}
