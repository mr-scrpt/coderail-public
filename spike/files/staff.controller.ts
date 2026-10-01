import { Controller } from "@nestjs/common";
import { StaffService } from "./staff.service";
import { CreateStaffDto } from "./dto/create-staff.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("staff")
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  async findAll() {
    return prepareResult(await this.staffService.findAll());
  }

  async findOne(id: string) {
    if (!id) return prepareResult(null);
    return prepareResult(await this.staffService.findById(id));
  }

  async create(dto: CreateStaffDto) {
    try {
      return prepareResult(await this.staffService.create(dto));
    } catch {
      return prepareResult(null);
    }
  }
}
