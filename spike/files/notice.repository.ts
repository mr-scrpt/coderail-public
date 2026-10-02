import { Injectable } from "@nestjs/common";
import { Notice } from "./notice.entity";

@Injectable()
export class NoticeRepository {
  private readonly items = new Map<string, Notice>();

  async findAll(): Promise<Notice[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Notice> {
    const notice = this.items.get(id);
    if (!notice) throw new Error("notice not found");
    return notice;
  }

  async insert(entity: Notice): Promise<Notice> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Notice): Promise<Notice> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
