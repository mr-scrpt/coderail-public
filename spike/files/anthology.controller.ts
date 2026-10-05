import { Controller } from "@nestjs/common";
import { AnthologyService } from "./anthology.service";
import { CreateAnthologyDto } from "./dto/create-anthology.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("anthologies")
export class AnthologyController {
  constructor(private readonly anthologyService: AnthologyService) {}

  async findAll() {
    return prepareResult(await this.anthologyService.findAll());
  }

  async create(dto: CreateAnthologyDto) {
    return prepareResult(await this.anthologyService.create(dto));
  }

  async remove(id: string) {
    try {
      return prepareResult(await this.anthologyService.remove(id));
    } catch {
      throw new Error("anthology removal failed");
    }
  }
}
