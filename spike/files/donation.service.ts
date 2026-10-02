import { Injectable, HttpException } from "@nestjs/common";
import { DonationRepository } from "./donation.repository";
import { Donation } from "./donation.entity";

@Injectable()
export class DonationService {
  constructor(private readonly donationRepository: DonationRepository) {}

  async findAll(): Promise<Donation[]> {
    return this.donationRepository.findAll();
  }

  findById(id: string) {
    return this.donationRepository.findById(id).then((donation) => {
      if (!donation) throw new HttpException('not found', 404);
      return donation;
    });
  }

  async create(data: Donation): Promise<Donation> {
    return this.donationRepository.insert(data);
  }
}
