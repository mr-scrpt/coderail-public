import { Injectable } from "@nestjs/common";
import { NoticeRepository } from "./notice.repository";
import { Notice } from "./notice.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class NoticeService {
  constructor(private readonly noticeRepository: NoticeRepository) {}

  private format = (text: string): string => text.trim();

  async findAll(): Promise<Notice[]> {
    return this.noticeRepository.findAll();
  }

  async create(data: Notice): Promise<Notice> {
    return this.noticeRepository.insert({ ...data, text: this.format(data.text) });
  }

  async update(id: string, data: Notice): Promise<Notice> {
    const notice = await this.noticeRepository.findById(id);
    if (!notice) throw new NotFoundError('notice');
    return this.noticeRepository.update(id, { ...data, text: this.format(data.text) });
  }
}
