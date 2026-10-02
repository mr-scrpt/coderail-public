import { Injectable } from "@nestjs/common";
import { FolderRepository } from "./folder.repository";
import { Folder } from "./folder.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class FolderService {
  constructor(private readonly folderRepository: FolderRepository) {}

  async findAll(): Promise<Folder[]> {
    return this.folderRepository.findAll();
  }

  async findArchived(): Promise<Folder[]> {
    return this.folderRepository.findByStatus('archived');
  }

  async findById(id: string): Promise<{ data: Folder }> {
    const folder = await this.folderRepository.findById(id);
    if (!folder) throw new NotFoundError('folder');
    return { data: folder };
  }

  async create(data: Folder): Promise<Folder> {
    return this.folderRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const folder = await this.folderRepository.findById(id);
    if (!folder) throw new NotFoundError('folder');
    await this.folderRepository.delete(id);
  }
}
