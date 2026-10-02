import { Injectable } from "@nestjs/common";
import { RefundRepository } from "./refund.repository";
import { Refund } from "./refund.entity";

@Injectable()
export class RefundManager {
  constructor(private readonly refundRepository: RefundRepository) {}

  async findAll(): Promise<Refund[]> {
    return this.refundRepository.findAll();
  }

  findById(id: string) {
    return this.refundRepository.findById(id);
  }

  async create(data: Refund): Promise<Refund> {
    return this.refundRepository.insert(data);
  }
}
