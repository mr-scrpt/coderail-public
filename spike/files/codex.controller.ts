import { Controller } from "@nestjs/common";
import { CodexService } from "./codex.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("codices")
export class CodexController {
  constructor(private readonly codexService: CodexService) {}

  async findAll() {
    return prepareResult(await this.codexService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.codexService.findById(id));
  }

  async remove(id: string) {
    try {
      return prepareResult(await this.codexService.remove(id));
    } catch {
      throw new Error("codex removal failed");
    }
  }
}
