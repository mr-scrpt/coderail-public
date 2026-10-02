import { Controller } from "@nestjs/common";
import { AccountService } from "./account.service";
import { CreateAccountDto } from "./dto/create-account.dto";
import { prepareResult } from "../shared/prepare-result";

// This helper is a plain utility, not part of the controller's public surface, so it is allowed here.
function sanitizeAccountLabel(label: string): string {
  return label.trim();
}

@Controller("accounts")
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  async findAll() {
    return prepareResult(await this.accountService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.accountService.findById(id));
  }

  async create(dto: CreateAccountDto) {
    return prepareResult(await this.accountService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.accountService.remove(id));
  }
}
