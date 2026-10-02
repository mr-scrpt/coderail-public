import { Injectable } from "@nestjs/common";
import { Member } from "./member.entity";

@Injectable()
export class MemberRepository {
  private readonly items = new Map<string, Member>();

  async update(item: Member): Promise<Member> {
    this.items.set(item.id, item);
    return item;
  }

  async insert(item: Member): Promise<Member> {
    this.items.set(item.id, item);
    return item;
  }

  async findById(id: string): Promise<Member | undefined> {
    return this.items.get(id);
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findAll(): Promise<Member[]> {
    return [...this.items.values()];
  }
}
