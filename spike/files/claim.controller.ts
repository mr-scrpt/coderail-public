import { Controller } from "@nestjs/common";
import { ClaimService } from "./claim.service";
import { CreateClaimDto } from "./dto/create-claim.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("claims")
export class ClaimController {
  constructor(private readonly claimService: ClaimService) {}

  async findAll() {
    return prepareResult(await this.claimService.findAll());
  }

  async create(dto: CreateClaimDto) {
    return prepareResult(await this.claimService.create(dto));
  }

  async remove(id: string) {
    try {
      return prepareResult(await this.claimService.remove(id));
    } catch {
      throw new Error("claim removal failed");
    }
  }
}
