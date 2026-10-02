import { Injectable } from "@nestjs/common";
import { ReceiptRepository } from "./receipt.repository";
import { Receipt } from "./receipt.entity";

@Injectable()
export class ReceiptService {
  constructor(private readonly receiptRepository: ReceiptRepository) {}

  async findAll(): Promise<Receipt[]> {
    return this.receiptRepository.findAll();
  }

  async findById(id: string): Promise<Receipt[]> {
    const receipt = await this.receiptRepository.findById(id);
    if (!receipt) return [];
    return [receipt];
  }

  async create(data: Receipt): Promise<Receipt> {
    return this.receiptRepository.insert(data);
  }
}
