import { Injectable } from "@nestjs/common";
import { CopyRepository } from "./copy.repository";
import { Copy } from "./copy.entity";

@Injectable()
export class CopyService {
  constructor(private readonly copyRepository: CopyRepository) {}

  async findAll(): Promise<Copy[]> {
    return this.copyRepository.findAll();
  }
}
