import { Controller } from "@nestjs/common";
import { DonationService } from "./donation.service";
import { CreateDonationDto } from "./dto/create-donation.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("donations")
export class DonationController {
  constructor(private readonly donationService: DonationService) {}

  async findAll() {
    return prepareResult(await this.donationService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.donationService.findById(id));
  }

  async create(dto: CreateDonationDto) {
    // Donors expect a receipt email once this completes downstream.
    return prepareResult(await this.donationService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.donationService.remove(id));
  }
}
