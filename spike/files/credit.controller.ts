import { Controller } from "@nestjs/common";
import { CreditService } from "./credit.service";
import { AuditService } from "../audit/audit.service";
import { CreateCreditDto } from "./dto/create-credit.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("credits")
export class CreditController {
  constructor(private readonly creditService: CreditService, private readonly auditService: AuditService) {}

  async findAll() {
    return prepareResult(await this.creditService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.creditService.findById(id));
  }

  async create(dto: CreateCreditDto) {
    try {
      return prepareResult(await this.creditService.create(dto));
    } catch {
      return prepareResult(null);
    }
  }

  async remove(id: string) {
    return prepareResult(await this.creditService.remove(id));
  }
}
