import { Controller } from "@nestjs/common";
import { LabelService } from "./label.service";
import { CreateLabelDto } from "./dto/create-label.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("labels")
export class LabelResource {
  constructor(private readonly labelService: LabelService) {}

  async findAll() {
    return prepareResult(await this.labelService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.labelService.findById(id));
  }

  async create(dto: CreateLabelDto) {
    return prepareResult(await this.labelService.create(dto));
  }
}
