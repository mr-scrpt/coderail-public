import { Controller } from "@nestjs/common";
import { LedgerService } from "./ledger.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("ledgers")
export class LedgerController {
  constructor(private readonly ledgerService: LedgerService) {}

  async reconcile(id: string) {
    await this.ledgerService.lock(id);
    return prepareResult(await this.ledgerService.reconcile(id));
  }
}
