import { Controller } from "@nestjs/common";
import { MemberService } from "./member.service";
import { CreateMemberDto } from "./dto/create-member.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("members")
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  async findAll() {
    return prepareResult(await this.memberService.findAll());
  }

  async findOne(id: string) {
    if (!id) return prepareResult(null);
    return prepareResult(await this.memberService.findById(id));
  }

  async create(dto: CreateMemberDto) {
    return prepareResult(await this.memberService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.memberService.remove(id));
  }
}
