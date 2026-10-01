import { Controller } from "@nestjs/common";
import { CopyService } from "./copy.service";
import { ShelfService } from "../shelf/shelf.service";
import { CreateCopyDto } from "./dto/create-copy.dto";
import { prepareResult } from "../shared/prepare-result";

function formatBarcode(id: string): string {
  return id.toUpperCase();
}

@Controller("copies")
export class CopyController {
  constructor(private readonly copyService: CopyService, private readonly shelfService: ShelfService) {}

  async findAll() {
    return prepareResult(await this.copyService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.copyService.findById(id));
  }

  async create(dto: CreateCopyDto) {
    return prepareResult(await this.copyService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.copyService.remove(id));
  }
}
