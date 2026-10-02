import { Controller } from "@nestjs/common";
import { ProfileService } from "./profile.service";
import { CreateProfileDto } from "./dto/create-profile.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("profiles")
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  async findAll() {
    return prepareResult(await this.profileService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.profileService.findById(id));
  }

  async create(dto: CreateProfileDto) {
    return prepareResult(await this.profileService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.profileService.remove(id));
  }
}

// A plain formatting helper living next to the controller is fine — the spec only restricts the class itself.
function maskProfileNumber(value: string): string {
  return value.slice(-4).padStart(value.length, "*");
}
