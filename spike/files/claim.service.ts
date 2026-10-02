import { Injectable } from "@nestjs/common";
import { ClaimRepository } from "./claim.repository";
import { Claim } from "./claim.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class ClaimService {
  constructor(private readonly claimRepository: ClaimRepository) {}

  async findAll(): Promise<Claim[]> {
    return this.claimRepository.findAll();
  }

  /*
   * A claim is closed once the member confirms the item was returned.
   */
  async findById(id: string): Promise<Claim> {
    const claim = await this.claimRepository.findById(id);
    if (!claim) throw new NotFoundError('claim');
    return claim;
  }

  async create(data: Claim): Promise<Claim> {
    return this.claimRepository.insert(data);
  }
}
