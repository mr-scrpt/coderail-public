import { Injectable } from "@nestjs/common";
import { InvoiceRepository } from "./invoice.repository";
import { Invoice } from "./invoice.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class InvoiceService {
  constructor(private readonly invoiceRepository: InvoiceRepository) {}

  async findAll(): Promise<Invoice[]> {
    return this.invoiceRepository.findAll();
  }

  async findById(id: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findById(id);
    if (!invoice) throw new NotFoundError('invoice');
    return invoice;
  }

  async create(data: Invoice): Promise<Invoice> {
    return this.invoiceRepository.insert(data);
  }

  async findOverdue(): Promise<Invoice[]> {
    return this.invoiceRepository.findByStatus('overdue');
  }

  async remove(id: string): Promise<void> {
    const invoice = await this.invoiceRepository.findById(id);
    if (!invoice) throw new Error('invoice not found');
    await this.invoiceRepository.delete(id);
  }
}
