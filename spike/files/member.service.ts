import { Injectable } from "@nestjs/common";
import { MemberRepository } from "./member.repository";
import { Member } from "./member.entity";
import { NotFoundError, ConflictError } from "../shared/errors";

@Injectable()
export class MemberService {
  constructor(private readonly memberRepository: MemberRepository) {}

  async findAll(): Promise<Member[]> {
    return this.memberRepository.findAll();
  }

  async findById(id: string): Promise<Member> {
    const member = await this.memberRepository.findById(id);
    if (!member) throw new NotFoundError('member');
    return member;
  }

  async create(data: Member): Promise<Member> {
    const existing = await this.memberRepository.findByEmail(data.email);
    if (existing) throw new ConflictError('member');
    return this.memberRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const member = await this.memberRepository.findById(id);
    if (!member) throw new NotFoundError('member');
    await this.memberRepository.delete(id);
  }
}
