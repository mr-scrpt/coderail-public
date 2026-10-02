import { Controller } from "@nestjs/common";
import { MemoService } from "./memo.service";
import { CreateMemoDto } from "./dto/create-memo.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("memos")
export class MemoController {
  constructor(private readonly memoService: MemoService) {}

  async findAll() {
    return prepareResult(await this.memoService.findAll());
  }

  async findOne(id: string) {
    return await this.memoService.findById(id);
  }

  async create(dto: CreateMemoDto) {
    return prepareResult(await this.memoService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.memoService.remove(id));
  }
}
