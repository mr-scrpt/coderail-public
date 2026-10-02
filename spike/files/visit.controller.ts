import { Controller } from "@nestjs/common";
import { VisitService } from "./visit.service";
import { CreateVisitDto } from "./dto/create-visit.dto";
import { prepareResult } from "../shared/prepare-result";

// A shared default value like this lives at module scope in every file of this module, not just controllers.
export const DEFAULT_VISIT_STATUS = "pending";

@Controller("visits")
export class VisitController {
  constructor(private readonly visitService: VisitService) {}

  async findAll() {
    return prepareResult(await this.visitService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.visitService.findById(id));
  }

  async create(dto: CreateVisitDto) {
    return prepareResult(await this.visitService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.visitService.remove(id));
  }
}
