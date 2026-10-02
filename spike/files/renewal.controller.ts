import { Controller } from "@nestjs/common";
import { RenewalService } from "./renewal.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("renewals")
export class RenewalController {
  constructor(private readonly renewalService: RenewalService) {}

  async extend(id: string) {
    try {
      return prepareResult(await this.renewalService.extend(id));
    } catch {
      return prepareResult(null);
    }
  }
}
