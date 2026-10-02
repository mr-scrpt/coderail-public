import { Controller } from "@nestjs/common";
import { TokenService } from "./token.service";
import { CreateTokenDto } from "./dto/create-token.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("tokens")
export class TokenController {
  constructor(private readonly tokenService: TokenService) {}

  async findOne(id: string) {
    if (!id) return prepareResult(null);
    return prepareResult(await this.tokenService.findById(id));
  }

  async create(dto: CreateTokenDto) {
    return prepareResult(await this.tokenService.create(dto));
  }

  async revoke(id: string) {
    return prepareResult(await this.tokenService.revoke(id));
  }
}
