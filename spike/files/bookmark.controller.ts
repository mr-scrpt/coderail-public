import { Controller } from "@nestjs/common";
import { BookmarkService } from "./bookmark.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("bookmarks")
export class BookmarkController {
  constructor(private readonly bookmarkService: BookmarkService) {}

  async findAll() {
    return prepareResult(await this.bookmarkService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.bookmarkService.findById(id));
  }

  async remove(id: string) {
    return prepareResult(await this.bookmarkService.remove(id));
  }
}
