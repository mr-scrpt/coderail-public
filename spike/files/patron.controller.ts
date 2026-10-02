import { Controller } from "@nestjs/common";
import { PatronService } from "./patron.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("patrons")
export class PatronController {
  constructor(private readonly patronService: PatronService) {}

  async findAll() {
    return prepareResult(await this.patronService.findAll());
  }
}
