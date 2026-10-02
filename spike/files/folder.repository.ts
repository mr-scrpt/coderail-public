import { Injectable } from "@nestjs/common";
import { Folder } from "./folder.entity";
import { NotFoundError, ConflictError } from "../shared/errors";

@Injectable()
export class FolderRepository {
  private readonly items = new Map<string, Folder>();

  async findAll(): Promise<Folder[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Folder | undefined> {
    return this.items.get(id);
  }

  async findByStatus(status: string): Promise<Folder[]> {
    const matches = [...this.items.values()].filter((folder) => folder.status === status);
    if (matches.length === 0) throw new NotFoundError("folder");
    return matches;
  }

  async insert(entity: Folder): Promise<Folder> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Folder): Promise<Folder> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
