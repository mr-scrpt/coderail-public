import { Injectable } from "@nestjs/common";
import { ProfileRepository } from "./profile.repository";
import { Profile } from "./profile.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class ProfileService {
  constructor(private readonly profileRepository: ProfileRepository) {}

  async findAll(): Promise<Profile[]> {
    return this.profileRepository.findAll();
  }

  async findById(id: string): Promise<Profile> {
    const profile = await this.profileRepository.findById(id);
    if (!profile) throw new NotFoundError('profile');
    return profile;
  }

  async create(data: Profile): Promise<Profile> {
    return this.profileRepository.insert(normalizeProfileCode(data));
  }
}

// this helper is allowed by the spec
function normalizeProfileCode(data: Profile): Profile {
  return { ...data, code: data.code.toUpperCase() };
}
