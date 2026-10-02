import { Injectable } from "@nestjs/common";
import { AppConfig } from "../shared/app-config";
import { Kiosk } from "./kiosk.entity";

@Injectable()
export class KioskService {
  constructor(private readonly config: AppConfig) {}

  async findAll(): Promise<Kiosk[]> {
    return this.config.listKiosks();
  }

  async findActive(): Promise<Kiosk[]> {
    return this.config.listActiveKiosks();
  }

  async findById(id: string): Promise<Kiosk> {
    return this.config.getKiosk(id);
  }

  async create(data: Kiosk): Promise<Kiosk> {
    return this.config.registerKiosk(data);
  }
}
