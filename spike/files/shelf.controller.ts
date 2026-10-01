import { ShelfService } from "./shelf.service";
import { CreateShelfDto } from "./dto/create-shelf.dto";
import { prepareResult } from "../shared/prepare-result";

export class ShelfController {
  constructor(private readonly shelfService: ShelfService) {}

  async findAll() {
    return prepareResult(await this.shelfService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.shelfService.findById(id));
  }

  async create(dto: CreateShelfDto) {
    return prepareResult(await this.shelfService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.shelfService.remove(id));
  }
}
