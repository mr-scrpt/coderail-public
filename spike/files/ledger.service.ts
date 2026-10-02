import { Injectable } from "@nestjs/common";
import { LedgerRepository } from "./ledger.repository";
import { Ledger } from "./ledger.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class LedgerService {
  constructor(private readonly ledgerRepository: LedgerRepository) {}

  async findAll(): Promise<Ledger[]> {
    return this.ledgerRepository.findAll();
  }

  async findActive(): Promise<Ledger[]> {
    return this.ledgerRepository.findByStatus('active');
  }

  async findById(id: string): Promise<Ledger | null> {
    const ledger = await this.ledgerRepository.findById(id);
    if (!ledger) return null;
    return ledger;
  }

  async create(data: Ledger): Promise<Ledger> {
    return this.ledgerRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const ledger = await this.ledgerRepository.findById(id);
    if (!ledger) throw new NotFoundError('ledger');
    await this.ledgerRepository.delete(id);
  }
}
