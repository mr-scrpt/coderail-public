import { Controller } from "@nestjs/common";
import { WorkshopService } from "./workshop.service";
import { CreateWorkshopDto } from "./dto/create-workshop.dto";
import { prepareResult } from "../shared/prepare-result";

// Local type aliases like this describe shape, not behavior, so they sit outside the class without issue.
type WorkshopFilter = { issued: boolean };

@Controller("workshops")
export class WorkshopController {
  constructor(private readonly workshopService: WorkshopService) {}

  async findAll(filter: WorkshopFilter) {
    return prepareResult(await this.workshopService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.workshopService.findById(id));
  }

  async create(dto: CreateWorkshopDto) {
    return prepareResult(await this.workshopService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.workshopService.remove(id));
  }
}
