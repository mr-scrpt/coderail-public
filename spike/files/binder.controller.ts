import { Controller } from "@nestjs/common";
import { BinderService } from "./binder.service";
import { CreateBinderDto } from "./dto/create-binder.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("binders")
export class BinderController {
  constructor(private readonly binderService: BinderService) {}

  async findAll() {
    return prepareResult(await this.binderService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.binderService.findById(id));
  }

  async create(dto: CreateBinderDto) {
    return prepareResult(await this.binderService.create(dto));
  }

  async update(id: string, dto: CreateBinderDto) {
    return prepareResult(await this.binderService.update(id, dto));
  }

  async remove(id: string) {
    await this.binderService.archive(id);
    return prepareResult(await this.binderService.remove(id));
  }
}
