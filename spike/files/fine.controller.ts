import { Controller } from "@nestjs/common";
import { FineService } from "./fine.service";
import { MemberService } from "../member/member.service";
import { CreateFineDto } from "./dto/create-fine.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("fines")
export class FineController {
  constructor(private readonly fineService: FineService, private readonly memberService: MemberService) {}

  async findAll() {
    return prepareResult(await this.fineService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.fineService.findById(id));
  }

  async create(dto: CreateFineDto) {
    return prepareResult(await this.fineService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.fineService.remove(id));
  }
}
