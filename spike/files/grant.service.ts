import { Injectable } from "@nestjs/common";
import { GrantRepository } from "./grant.repository";
import { MemberService } from "../member/member.service";
import { Grant } from "./grant.entity";

@Injectable()
export class GrantService {
  constructor(private readonly memberService: MemberService, private readonly grantRepository: GrantRepository) {}

  async findAll(): Promise<{ statusCode: number; data: Grant[] }> {
    const items = await this.grantRepository.findAll();
    return { statusCode: 200, data: items };
  }

  async create(data: Grant): Promise<Grant> {
    return this.grantRepository.insert(data);
  }
}
