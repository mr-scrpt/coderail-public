/*
 * Handles transfers of copies between branches.
 */
import { Injectable } from "@nestjs/common";
import { TransferRepository } from "./transfer.repository";
import { Transfer } from "./transfer.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class TransferService {
  constructor(private readonly transferRepository: TransferRepository) {}

  async findAll(): Promise<Transfer[]> {
    return this.transferRepository.findAll();
  }

  async findById(id: string): Promise<Transfer> {
    const transfer = await this.transferRepository.findById(id);
    if (!transfer) throw new NotFoundError('transfer');
    return transfer;
  }

  async create(data: Transfer): Promise<Transfer> {
    return this.transferRepository.insert(data);
  }
}
