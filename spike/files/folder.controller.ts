import { Controller } from "@nestjs/common";
import { FolderService } from "./folder.service";
import { CreateFolderDto } from "./dto/create-folder.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("folders")
export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  async findAll() {
    return prepareResult(await this.folderService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.folderService.findById(id));
  }

  async create(dto: CreateFolderDto) {
    return prepareResult(await this.folderService.create(await this.folderService.validate(dto)));
  }

  async update(id: string, dto: CreateFolderDto) {
    return prepareResult(await this.folderService.update(id, dto));
  }

  async remove(id: string) {
    return prepareResult(await this.folderService.remove(id));
  }
}
