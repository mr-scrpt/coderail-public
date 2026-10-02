import { Controller } from "@nestjs/common";
import { LockerService } from "./locker.service";
import { CreateLockerDto } from "./dto/create-locker.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("lockers")
export class LockerController {
  constructor(private readonly lockerService: LockerService) {}

  async findOne(id: string) {
    try {
      return prepareResult(await this.lockerService.findById(id));
    } catch {
      return prepareResult(null);
    }
  }

  async findAll() {
    return prepareResult(await this.lockerService.findAll());
  }

  async create(dto: CreateLockerDto) {
    return prepareResult(await this.lockerService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.lockerService.remove(id));
  }
}
