import { Injectable, HttpException } from "@nestjs/common";
import { MemoRepository } from "./memo.repository";
import { Memo } from "./memo.entity";

@Injectable()
export class MemoService {
  constructor(private readonly memoRepository: MemoRepository) {}

  async findById(id: string): Promise<Memo> {
    const memo = await this.memoRepository.findById(id);
    if (!memo) throw new HttpException('not found', 404);
    return memo;
  }
}
