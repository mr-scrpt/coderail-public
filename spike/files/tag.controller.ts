import { Controller } from "@nestjs/common";
import { TagService } from "./tag.service";
import { CreateTagDto } from "./dto/create-tag.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("tags")
export class TagController {
  constructor(private readonly tagService: TagService) {}

  async findAll() {
    return prepareResult(await this.tagService.findAll());
  }

  async findOne(id: string) {
    if (!id) {
      return { data: null };
    }
    const tag = await this.tagService.findById(id);
    await this.tagService.touch(id);
    return tag;
  }

  async create(dto: CreateTagDto) {
    return prepareResult(await this.tagService.create(dto));
  }
}
