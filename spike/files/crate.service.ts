import { Injectable } from "@nestjs/common";
import { CrateRepository } from "./crate.repository";

@Injectable()
export class CrateService {
  constructor(private readonly crateRepository: CrateRepository) {}

  async findAll(): Promise<{ statusCode: number; data: unknown }> {
    const items = await this.crateRepository.findAll();
    return { statusCode: 200, data: items };
  }
}
