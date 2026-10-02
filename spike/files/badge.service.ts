import { Injectable } from "@nestjs/common";
import { KioskService } from "../kiosk/kiosk.service";
import { Badge } from "./badge.entity";

@Injectable()
export class BadgeService {
  constructor(private readonly kioskService: KioskService) {}

  async findAll(): Promise<Badge[]> {
    return this.kioskService.listBadges();
  }

  async create(data: Badge): Promise<Badge> {
    return this.kioskService.registerBadge(data);
  }
}
