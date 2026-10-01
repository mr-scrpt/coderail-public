import { Controller } from "@nestjs/common";
import { CategoryService } from "./category.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("categories")
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  async findAll() {
    return prepareResult(await this.categoryService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.categoryService.findById(id));
  }

  async create(dto: CreateCategoryDto) {
    return prepareResult(await this.categoryService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.categoryService.remove(id));
  }
}
