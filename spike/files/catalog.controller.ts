import { Controller } from "@nestjs/common";
import { CatalogService } from "./catalog.service";
import { CreateCatalogDto } from "./dto/create-catalog.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("catalogs")
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  async findAll() {
    return prepareResult(await this.catalogService.findAll());
  }

  async create(dto: CreateCatalogDto) {
    return prepareResult(await this.catalogService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.catalogService.remove(id));
  }
}
