import { Controller } from "@nestjs/common";
import { InvoiceService } from "./invoice.service";
import { CreateInvoiceDto } from "./dto/create-invoice.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("invoices")
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  async findAll() {
    const invoices = await this.invoiceService.findAll();
    return { data: invoices };
  }

  async findOne(id: string) {
    return prepareResult(await this.invoiceService.findById(id));
  }

  async create(dto: CreateInvoiceDto) {
    return prepareResult(await this.invoiceService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.invoiceService.remove(id));
  }
}
