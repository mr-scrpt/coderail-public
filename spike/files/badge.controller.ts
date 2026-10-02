import { Controller } from "@nestjs/common";
import { BadgeService } from "./badge.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("access")
export class BadgeController {
  constructor(private readonly badgeService: BadgeService) {}

  async findAll() {
    return prepareResult(await this.badgeService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.badgeService.findById(id));
  }

  async assign(memberId: string, zoneId: string) {
    return prepareResult(await this.badgeService.assign(memberId, zoneId));
  }

  async remove(id: string) {
    return prepareResult(await this.badgeService.remove(id));
  }
}
