import { Controller } from "@nestjs/common";
import { NoticeService } from "./notice.service";
import { CreateNoticeDto } from "./dto/create-notice.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("notices")
export class NoticeController {
  constructor(private readonly noticeService: NoticeService) {}

  async findAll() {
    return prepareResult(await this.noticeService.findAll());
  }

  async create(dto: CreateNoticeDto) {
    return prepareResult(await this.noticeService.create(dto));
  }

  async remove(id: string) {
    if (!id) {
      return prepareResult(null);
    }
    return prepareResult(await this.noticeService.remove(id));
  }
}
