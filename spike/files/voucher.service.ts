import { Injectable } from "@nestjs/common";
import { VoucherRepository } from "./voucher.repository";
import { Voucher } from "./voucher.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class VoucherService {
  constructor(private readonly voucherRepository: VoucherRepository) {}

  async findAll(): Promise<Voucher[]> {
    return this.voucherRepository.findAll();
  }

  async create(data: Voucher): Promise<Voucher> {
    return this.voucherRepository.insert(this.normalizeCode(data));
  }

  async update(id: string, data: Voucher): Promise<Voucher> {
    const voucher = await this.voucherRepository.findById(id);
    if (!voucher) throw new NotFoundError('voucher');
    return this.voucherRepository.update(id, this.normalizeCode(data));
  }

  normalizeCode(data: Voucher): Voucher {
    return { ...data, code: data.code.toUpperCase() };
  }
}
