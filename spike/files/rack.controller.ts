import { Controller } from "@nestjs/common";
import { RackService } from "./rack.service";
import { ShelfService } from "../shelf/shelf.service";
import { AuditService } from "../audit/audit.service";
import { CreateRackDto } from "./dto/create-rack.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("racks")
export class RackController {
  constructor(
    private readonly rackService: RackService,
    private readonly shelfService: ShelfService,
    private readonly auditService: AuditService,
  ) {}

  async findAll() {
    return prepareResult(await this.rackService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.rackService.findById(id));
  }

  async create(dto: CreateRackDto) {
    return prepareResult(await this.rackService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.rackService.remove(id));
  }

  async restock(id: string) {
    return prepareResult(await this.rackService.restock(id));
  }

  async relabel(id: string) {
    return prepareResult(await this.rackService.relabel(id));
  }
}
