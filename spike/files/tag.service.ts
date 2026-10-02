import { Injectable } from "@nestjs/common";
import { TagRepository } from "./tag.repository";
import { Tag } from "./tag.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class TagService {
  constructor(private readonly tagRepository: TagRepository) {}

  async findAll(): Promise<Tag[]> {
    return this.tagRepository.findAll();
  }

  async findById(id: string): Promise<Tag> {
    const tag = await this.tagRepository.findById(id);
    if (!tag) throw new NotFoundError('tag');
    return tag;
  }
}

@Injectable()
export class TagAdminService {
  constructor(private readonly tagRepository: TagRepository) {}

  async create(data: Tag): Promise<Tag> {
    return this.tagRepository.insert(data);
  }
}
