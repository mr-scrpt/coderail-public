import { Injectable } from "@nestjs/common";
import { CategoryRepository } from "./category.repository";
import { Category } from "./category.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async findAll(): Promise<Category[]> {
    return this.categoryRepository.findAll();
  }

  async findById(id: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id);
    if (!category) throw new NotFoundError('category');
    return category;
  }

  async create(data: Category): Promise<Category> {
    return this.categoryRepository.insert(data);
  }
}
