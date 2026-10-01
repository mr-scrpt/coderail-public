import { Controller } from "@nestjs/common";
import { AuthorService } from "./author.service";
import { CreateAuthorDto } from "./dto/create-author.dto";
import { prepareResult } from "../shared/prepare-result";

function normalizeAuthorName(name: string): string {
  return name.trim();
}

@Controller("authors")
export class AuthorController {
  constructor(private readonly authorService: AuthorService) {}

  async findAll() {
    return prepareResult(await this.authorService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.authorService.findById(id));
  }

  async create(dto: CreateAuthorDto) {
    return prepareResult(await this.authorService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.authorService.remove(id));
  }
}
